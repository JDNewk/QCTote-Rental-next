# QC Tote Rental source snapshot creator
# Compatible with Windows PowerShell 5.1 and PowerShell 7+

$ErrorActionPreference = "Stop"

$ProjectRoot = (Get-Location).Path.TrimEnd('\', '/')
$SnapshotOutputDirectory = "C:\Users\jodyn\OneDrive\QCToteRental\workflow\QC_Tote_Rental_Project_Core"
$OutputFile = Join-Path $SnapshotOutputDirectory "QCToteRental_CODE_SNAPSHOT.md"
$PartFilePrefix = "QCToteRental_CODE_SNAPSHOT_PART_"
$TargetPartSizeBytes = 1MB

$ExcludedDirectories = @(
    "node_modules",
    ".next",
    ".git",
    ".netlify",
    "generated",
    "coverage",
    "dist",
    "build"
)

$ExcludedFileNames = @(
    "QCToteRental_CODE_SNAPSHOT.md",
    "package-lock.json",
    "build-error.txt"
)

$AllowedExtensions = @(
    ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
    ".json", ".css", ".scss", ".md", ".prisma", ".sql",
    ".yml", ".yaml", ".toml", ".txt", ".ps1"
)

function Get-RelativeProjectPath {
    param([string]$FullName)

    $relative = $FullName.Substring($ProjectRoot.Length).TrimStart('\', '/')
    return $relative.Replace('\', '/')
}

function Test-IsExcludedPath {
    param([string]$RelativePath)

    $segments = $RelativePath -split '/'
    foreach ($segment in $segments) {
        if ($ExcludedDirectories -contains $segment) {
            return $true
        }
    }
    return $false
}

function Test-IsSensitiveFile {
    param([System.IO.FileInfo]$File)

    $name = $File.Name.ToLowerInvariant()
    $extension = $File.Extension.ToLowerInvariant()

    if ($name -eq ".env" -or $name.StartsWith(".env.")) { return $true }
    if ($name -match '(^|[._-])(secret|secrets|credentials|credential)([._-]|$)') { return $true }
    if ($name -match '(^|[._-])(private[-_]?key|id_rsa|id_ed25519)([._-]|$)') { return $true }
    if ($extension -in @(".pem", ".p12", ".pfx", ".key", ".crt", ".cer")) { return $true }

    return $false
}

function Test-IsGeneratedSnapshotFile {
    param([System.IO.FileInfo]$File)

    if ($File.Name -eq "QCToteRental_CODE_SNAPSHOT.md") { return $true }
    if ($File.Name -like "$PartFilePrefix*.md") { return $true }

    return $false
}

function Get-CodeFenceLanguage {
    param([string]$Extension)

    switch ($Extension.ToLowerInvariant().TrimStart('.')) {
        "ts" { return "typescript" }
        "tsx" { return "tsx" }
        "js" { return "javascript" }
        "jsx" { return "jsx" }
        "mjs" { return "javascript" }
        "cjs" { return "javascript" }
        "json" { return "json" }
        "css" { return "css" }
        "scss" { return "scss" }
        "md" { return "markdown" }
        "prisma" { return "prisma" }
        "sql" { return "sql" }
        "yml" { return "yaml" }
        "yaml" { return "yaml" }
        "toml" { return "toml" }
        "ps1" { return "powershell" }
        default { return "text" }
    }
}

function New-SnapshotFileSection {
    param($Entry)

    $language = Get-CodeFenceLanguage -Extension $Entry.File.Extension
    $content = [System.IO.File]::ReadAllText($Entry.File.FullName)
    $sectionBuilder = New-Object System.Text.StringBuilder

    [void]$sectionBuilder.AppendLine("## $($Entry.RelativePath)")
    [void]$sectionBuilder.AppendLine()
    [void]$sectionBuilder.AppendLine("~~~$language")
    [void]$sectionBuilder.Append($content)
    if (-not $content.EndsWith("`n")) {
        [void]$sectionBuilder.AppendLine()
    }
    [void]$sectionBuilder.AppendLine("~~~")
    [void]$sectionBuilder.AppendLine()

    return $sectionBuilder.ToString()
}

$Files = @(
    Get-ChildItem -Path $ProjectRoot -Recurse -File -Force | ForEach-Object {
        $relativePath = Get-RelativeProjectPath -FullName $_.FullName

        if (Test-IsExcludedPath -RelativePath $relativePath) { return }
        if ($ExcludedFileNames -contains $_.Name) { return }
        if (Test-IsGeneratedSnapshotFile -File $_) { return }
        if (Test-IsSensitiveFile -File $_) { return }
        if ($AllowedExtensions -notcontains $_.Extension.ToLowerInvariant()) { return }

        [PSCustomObject]@{
            File = $_
            RelativePath = $relativePath
        }
    } | Sort-Object RelativePath
)

$GeneratedAt = Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz'

if (-not (Test-Path -LiteralPath $SnapshotOutputDirectory -PathType Container)) {
    New-Item -ItemType Directory -Path $SnapshotOutputDirectory -Force | Out-Null
}
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# Remove stale part files from the snapshot output directory so only the current set remains.
Get-ChildItem -Path $SnapshotOutputDirectory -File -Filter "$PartFilePrefix*.md" -ErrorAction SilentlyContinue |
    Remove-Item -Force

$Parts = New-Object System.Collections.ArrayList
$CurrentEntries = New-Object System.Collections.ArrayList
$CurrentSections = New-Object System.Collections.ArrayList
$CurrentSizeBytes = 0

foreach ($entry in $Files) {
    $section = New-SnapshotFileSection -Entry $entry
    $sectionSizeBytes = $Utf8NoBom.GetByteCount($section)

    if ($CurrentEntries.Count -gt 0 -and ($CurrentSizeBytes + $sectionSizeBytes) -gt $TargetPartSizeBytes) {
        [void]$Parts.Add([PSCustomObject]@{
            Entries = @($CurrentEntries)
            Sections = @($CurrentSections)
            ContentSizeBytes = $CurrentSizeBytes
        })

        $CurrentEntries = New-Object System.Collections.ArrayList
        $CurrentSections = New-Object System.Collections.ArrayList
        $CurrentSizeBytes = 0
    }

    [void]$CurrentEntries.Add($entry)
    [void]$CurrentSections.Add($section)
    $CurrentSizeBytes += $sectionSizeBytes
}

if ($CurrentEntries.Count -gt 0) {
    [void]$Parts.Add([PSCustomObject]@{
        Entries = @($CurrentEntries)
        Sections = @($CurrentSections)
        ContentSizeBytes = $CurrentSizeBytes
    })
}

$PartMetadata = New-Object System.Collections.ArrayList

for ($partIndex = 0; $partIndex -lt $Parts.Count; $partIndex++) {
    $partNumber = $partIndex + 1
    $partNumberText = $partNumber.ToString("000")
    $partFileName = "$PartFilePrefix$partNumberText.md"
    $partPath = Join-Path $SnapshotOutputDirectory $partFileName
    $part = $Parts[$partIndex]

    $partBuilder = New-Object System.Text.StringBuilder
    [void]$partBuilder.AppendLine("# QC Tote Rental Code Snapshot - Part $partNumber of $($Parts.Count)")
    [void]$partBuilder.AppendLine()
    [void]$partBuilder.AppendLine("Generated: $GeneratedAt")
    [void]$partBuilder.AppendLine()
    [void]$partBuilder.AppendLine("Snapshot index: QCToteRental_CODE_SNAPSHOT.md")
    [void]$partBuilder.AppendLine()
    [void]$partBuilder.AppendLine("> Security note: environment files, common secret files, dependencies, build output, Git data, and generated Prisma client files are excluded. Review this snapshot before sharing.")
    [void]$partBuilder.AppendLine()
    [void]$partBuilder.AppendLine("## Files in this part")
    [void]$partBuilder.AppendLine()

    foreach ($entry in $part.Entries) {
        [void]$partBuilder.AppendLine("- $($entry.RelativePath)")
    }

    [void]$partBuilder.AppendLine()
    [void]$partBuilder.AppendLine("---")
    [void]$partBuilder.AppendLine()

    foreach ($section in $part.Sections) {
        [void]$partBuilder.Append($section)
    }

    [System.IO.File]::WriteAllText($partPath, $partBuilder.ToString(), $Utf8NoBom)
    $partInfo = Get-Item $partPath

    [void]$PartMetadata.Add([PSCustomObject]@{
        Number = $partNumber
        FileName = $partFileName
        FileCount = $part.Entries.Count
        FirstFile = $part.Entries[0].RelativePath
        LastFile = $part.Entries[$part.Entries.Count - 1].RelativePath
        SizeBytes = $partInfo.Length
    })
}

$IndexBuilder = New-Object System.Text.StringBuilder
[void]$IndexBuilder.AppendLine("# QC Tote Rental Code Snapshot Index")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("Generated: $GeneratedAt")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("This is the authoritative index for the current generated code snapshot. Exact implementation content is stored in the snapshot part files listed below. All part files with this same generated timestamp belong to this snapshot set.")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("> Security note: environment files, common secret files, dependencies, build output, Git data, and generated Prisma client files are excluded. Review every snapshot file before sharing.")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("## Snapshot Summary")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("- Files included: $($Files.Count)")
[void]$IndexBuilder.AppendLine("- Snapshot parts: $($PartMetadata.Count)")
[void]$IndexBuilder.AppendLine("- Target maximum content per part: $([Math]::Round($TargetPartSizeBytes / 1MB, 2)) MB")
[void]$IndexBuilder.AppendLine("- Split rule: source files remain intact; parts are split only at file boundaries")
[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("## Snapshot Parts")
[void]$IndexBuilder.AppendLine()

foreach ($part in $PartMetadata) {
    $sizeMb = [Math]::Round($part.SizeBytes / 1MB, 2)
    $firstFile = $part.FirstFile
    $lastFile = $part.LastFile
    [void]$IndexBuilder.AppendLine(("- {0} - {1} files, {2} MB, from {3} through {4}" -f $part.FileName, $part.FileCount, $sizeMb, $firstFile, $lastFile))
}

[void]$IndexBuilder.AppendLine()
[void]$IndexBuilder.AppendLine("## Complete File Index")
[void]$IndexBuilder.AppendLine()

$partLookup = @{}
foreach ($part in $PartMetadata) {
    $partObject = $Parts[$part.Number - 1]
    foreach ($entry in $partObject.Entries) {
        $partLookup[$entry.RelativePath] = $part.FileName
    }
}

foreach ($entry in $Files) {
    [void]$IndexBuilder.AppendLine("- $($entry.RelativePath) - $($partLookup[$entry.RelativePath])")
}

[System.IO.File]::WriteAllText($OutputFile, $IndexBuilder.ToString(), $Utf8NoBom)

$OutputInfo = Get-Item $OutputFile
$IndexSizeMb = [Math]::Round($OutputInfo.Length / 1MB, 2)
$TotalPartBytes = ($PartMetadata | Measure-Object -Property SizeBytes -Sum).Sum
$TotalPartSizeMb = [Math]::Round($TotalPartBytes / 1MB, 2)

Write-Host ""
Write-Host "Snapshot created successfully." -ForegroundColor Green
Write-Host "Files included: $($Files.Count)"
Write-Host "Snapshot parts: $($PartMetadata.Count)"
Write-Host "Index: $OutputFile"
Write-Host "Index size: $IndexSizeMb MB"
Write-Host "Combined part size: $TotalPartSizeMb MB"
Write-Host ""
Write-Host "Generated part files:"
foreach ($part in $PartMetadata) {
    $sizeMb = [Math]::Round($part.SizeBytes / 1MB, 2)
    Write-Host "  $($part.FileName) - $($part.FileCount) files - $sizeMb MB"
}
Write-Host ""
Write-Host "Before sharing, review the index and every part for passwords, secrets, API keys, tokens, private keys, and database URLs." -ForegroundColor Yellow
