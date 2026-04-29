"use client";

/**
 * Shown when `NEXT_PUBLIC_ARRAY_APP_KEY` is missing, so enroll/login script URLs cannot be built.
 */
export function MissingArrayScriptHelp() {
  return (
    <div className="mx-auto max-w-lg rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-950">
      <p className="font-medium">Array app key is missing</p>
      <p className="mt-3 text-sm leading-relaxed">
        This app builds script URLs like{" "}
        <code className="rounded bg-amber-100 px-1 text-xs">
          https://embed.array.io/cms/array-account-enroll.js?appKey=…
        </code>{" "}
        from <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_APP_KEY</code>.
      </p>
      <p className="mt-3 text-sm leading-relaxed">
        Add your sandbox app key to <code className="rounded bg-amber-100 px-1">.env.local</code>, then restart{" "}
        <code className="rounded bg-amber-100 px-1">npm run dev</code>.
      </p>
      <p className="mt-3 text-xs text-amber-900/80">
        Optional overrides: <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_EMBED_CMS_BASE</code>,{" "}
        <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_ENROLL_SCRIPT_URL</code>,{" "}
        <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_LOGIN_SCRIPT_URL</code>,{" "}
        <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_ENROLL_SHOW_EMAIL_PASSWORD_FIELDS</code>{" "}
        (<code className="rounded bg-amber-100 px-1">true</code> only if you need the email/password step).
      </p>
    </div>
  );
}
