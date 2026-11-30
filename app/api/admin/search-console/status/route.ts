import { isAdmin } from "@/lib/adminAuth";

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  return Response.json({
    ok: true,
    credentialsConfigured: Boolean(
      process.env.GOOGLE_SEARCH_CONSOLE_REFRESH_TOKEN?.trim(),
    ),
  });
}
