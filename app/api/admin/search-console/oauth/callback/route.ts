import { cookies } from "next/headers";
import {
  createSearchConsoleOAuthClient,
  SEARCH_CONSOLE_OAUTH_STATE_COOKIE,
  SEARCH_CONSOLE_READONLY_SCOPE,
} from "@/lib/searchConsoleAuth";

function htmlPage(title: string, message: string, status = 200) {
  const safeTitle = title.replace(/[<>\"]/g, "");
  const safeMessage = message.replace(/[<>\"]/g, "");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title></head><body style="font-family:system-ui,sans-serif;max-width:760px;margin:48px auto;padding:0 20px;line-height:1.55"><h1>${safeTitle}</h1><p>${safeMessage}</p><p><a href="/admin">Return to the QC Tote Rental Admin</a></p></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const oauthError = url.searchParams.get("error");
  const code = url.searchParams.get("code")?.trim() ?? "";
  const returnedState = url.searchParams.get("state")?.trim() ?? "";
  const cookieStore = await cookies();
  const expectedState =
    cookieStore.get(SEARCH_CONSOLE_OAUTH_STATE_COOKIE)?.value ?? "";
  cookieStore.delete(SEARCH_CONSOLE_OAUTH_STATE_COOKIE);

  if (!returnedState || !expectedState || returnedState !== expectedState) {
    return htmlPage(
      "Search Console authorization could not be verified",
      "The OAuth state check failed. Return to the Admin and start the connection again.",
      400,
    );
  }

  if (oauthError) {
    return htmlPage(
      "Search Console authorization was not completed",
      `Google returned: ${oauthError}`,
      400,
    );
  }

  if (!code) {
    return htmlPage(
      "Search Console authorization failed",
      "Google did not return an authorization code. Return to the Admin and start the connection again.",
      400,
    );
  }

  try {
    const client = createSearchConsoleOAuthClient();
    const { tokens } = await client.getToken(code);
    const grantedScopes = new Set(
      (tokens.scope ?? "").split(/\s+/).filter(Boolean),
    );

    if (!grantedScopes.has(SEARCH_CONSOLE_READONLY_SCOPE)) {
      return htmlPage(
        "Search Console permission was not granted",
        "The authorization did not include the required read-only Search Console scope.",
        400,
      );
    }

    if (!tokens.refresh_token) {
      return htmlPage(
        "No refresh token was returned",
        "Google authorized the request but did not return a refresh token. Production Search Console credentials must be provisioned through protected server-side environment configuration.",
        400,
      );
    }

    return htmlPage(
      "Search Console authorization succeeded",
      "Authorization succeeded with read-only Search Console access. For security, refresh tokens are never displayed or written to application logs. Production credentials must be stored in protected server-side environment configuration.",
    );
  } catch (error) {
    console.error("Search Console OAuth callback error:", error);
    return htmlPage(
      "Search Console authorization failed",
      "The authorization code could not be exchanged. Return to the Admin and try again.",
      500,
    );
  }
}
