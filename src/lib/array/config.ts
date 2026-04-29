const DEFAULT_EMBED_CMS_BASE = "https://embed.array.io/cms";
const DEFAULT_MOCK_API = "https://mock.array.io";

export function getArrayAppKey(): string {
  return process.env.NEXT_PUBLIC_ARRAY_APP_KEY?.trim() ?? "";
}

export function getArrayEnrollApiUrl(): string {
  return process.env.NEXT_PUBLIC_ARRAY_ENROLL_API_URL?.trim() ?? DEFAULT_MOCK_API;
}

/**
 * When true, enroll shows email/password and POST /user/v2 includes `password`.
 * Array's component navigator demo uses false for sandbox identities; that path
 * often works when the password path returns 500 for the same appKey.
 */
export function getArrayEnrollShowEmailPasswordFields(): boolean {
  const v =
    process.env.NEXT_PUBLIC_ARRAY_ENROLL_SHOW_EMAIL_PASSWORD_FIELDS?.trim().toLowerCase();
  return v === "true" || v === "1" || v === "yes";
}

export function getArrayLoginApiUrl(): string {
  return process.env.NEXT_PUBLIC_ARRAY_LOGIN_API_URL?.trim() ?? DEFAULT_MOCK_API;
}

/** Server-only sandbox API token (never NEXT_PUBLIC_). */
export function getArrayApiToken(): string {
  return process.env.ARRAY_API_TOKEN?.trim() ?? "";
}

/** Base folder for per-component scripts (`array-account-enroll.js`, etc.). */
export function getArrayEmbedCmsBase(): string {
  return process.env.NEXT_PUBLIC_ARRAY_EMBED_CMS_BASE?.trim() || DEFAULT_EMBED_CMS_BASE;
}

export function buildArrayCmsScriptUrl(filename: string, appKey: string): string {
  const base = getArrayEmbedCmsBase().replace(/\/$/, "");
  const file = filename.replace(/^\/+/, "");
  return `${base}/${file}?appKey=${encodeURIComponent(appKey)}`;
}

/**
 * Full URL for the enroll widget script. Optional env overrides a custom src
 * (`NEXT_PUBLIC_ARRAY_ENROLL_SCRIPT_URL`, `ARRAY_ENROLL_SCRIPT_URL`, or legacy
 * `NEXT_PUBLIC_ARRAY_SCRIPT_URL` / `ARRAY_SCRIPT_URL`).
 */
export function getArrayAccountEnrollScriptUrl(): string {
  const legacy =
    process.env.NEXT_PUBLIC_ARRAY_ENROLL_SCRIPT_URL?.trim() ||
    process.env.ARRAY_ENROLL_SCRIPT_URL?.trim() ||
    process.env.NEXT_PUBLIC_ARRAY_SCRIPT_URL?.trim() ||
    process.env.ARRAY_SCRIPT_URL?.trim();
  if (legacy) return legacy;

  const key = getArrayAppKey();
  if (!key) return "";
  return buildArrayCmsScriptUrl("array-account-enroll.js", key);
}

/** Login widget script; optional `NEXT_PUBLIC_ARRAY_LOGIN_SCRIPT_URL` / `ARRAY_LOGIN_SCRIPT_URL`. */
export function getArrayAccountLoginScriptUrl(): string {
  const override =
    process.env.NEXT_PUBLIC_ARRAY_LOGIN_SCRIPT_URL?.trim() ||
    process.env.ARRAY_LOGIN_SCRIPT_URL?.trim();
  if (override) return override;

  const key = getArrayAppKey();
  if (!key) return "";
  return buildArrayCmsScriptUrl("array-account-login.js", key);
}

/** KBA script (enroll flow may load this component). */
export function getArrayAuthenticationKbaScriptUrl(): string {
  const key = getArrayAppKey();
  if (!key) return "";
  return buildArrayCmsScriptUrl("array-authentication-kba.js", key);
}

/** @deprecated Use getArrayAccountEnrollScriptUrl or getArrayAccountLoginScriptUrl */
export function getArrayScriptUrl(): string {
  return process.env.NEXT_PUBLIC_ARRAY_SCRIPT_URL?.trim() ?? "";
}

/** @deprecated Use getArrayAccountEnrollScriptUrl or getArrayAccountLoginScriptUrl */
export function getArrayScriptUrlForEmbed(): string {
  return (
    process.env.NEXT_PUBLIC_ARRAY_SCRIPT_URL?.trim() ||
    process.env.ARRAY_SCRIPT_URL?.trim() ||
    ""
  );
}
