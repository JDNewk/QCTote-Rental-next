import { OAuth2Client } from "google-auth-library";

export const SEARCH_CONSOLE_READONLY_SCOPE =
  "https://www.googleapis.com/auth/webmasters.readonly";

export const SEARCH_CONSOLE_OAUTH_STATE_COOKIE =
  "qc_search_console_oauth_state";

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Search Console OAuth is not configured: missing ${name}.`);
  }
  return value;
}

export function searchConsoleRedirectUri(): string {
  return (
    process.env.GOOGLE_SEARCH_CONSOLE_REDIRECT_URI?.trim() ||
    "http://localhost:8888/api/admin/search-console/oauth/callback"
  );
}

export function createSearchConsoleOAuthClient() {
  return new OAuth2Client({
    clientId: requiredEnvironmentVariable("GOOGLE_SEARCH_CONSOLE_CLIENT_ID"),
    clientSecret: requiredEnvironmentVariable(
      "GOOGLE_SEARCH_CONSOLE_CLIENT_SECRET",
    ),
    redirectUri: searchConsoleRedirectUri(),
  });
}

export function createSearchConsoleAuthorizationUrl(state: string): string {
  return createSearchConsoleOAuthClient().generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: true,
    scope: [SEARCH_CONSOLE_READONLY_SCOPE],
    state,
  });
}
