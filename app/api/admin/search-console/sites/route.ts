import { isAdmin } from "@/lib/adminAuth";
import { listSearchConsoleSites } from "@/lib/searchConsole";

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const sites = await listSearchConsoleSites();
    return Response.json({ ok: true, sites });
  } catch (error) {
    console.error("Search Console property verification error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Search Console property access could not be verified.",
      },
      { status: 500 },
    );
  }
}
