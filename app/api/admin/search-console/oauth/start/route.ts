import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import {
  createSearchConsoleAuthorizationUrl,
  SEARCH_CONSOLE_OAUTH_STATE_COOKIE,
} from "@/lib/searchConsoleAuth";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const state = randomBytes(32).toString("hex");
    const cookieStore = await cookies();
    cookieStore.set(SEARCH_CONSOLE_OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/admin/search-console/oauth",
      maxAge: 10 * 60,
    });

    return NextResponse.redirect(createSearchConsoleAuthorizationUrl(state));
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Search Console authorization could not be started.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
