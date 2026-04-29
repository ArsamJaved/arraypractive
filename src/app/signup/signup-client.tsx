"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrayAccountEnrollHost } from "@/components/array/ArrayAccountEnrollHost";
import { MissingArrayScriptHelp } from "@/components/array/MissingArrayScriptHelp";
import {
  getArrayAppKey,
  getArrayAuthenticationKbaScriptUrl,
  getArrayEnrollApiUrl,
  getArrayEnrollShowEmailPasswordFields,
} from "@/lib/array/config";
import { installArrayAuthNetworkInterceptor } from "@/lib/array/auth-network-interceptor";
import { attachArrayEventListeners } from "@/lib/array/events";
import { loadArrayScriptsSequentially } from "@/lib/array/load-array-script";

type Props = {
  enrollScriptUrl: string;
};

export function SignupClient({ enrollScriptUrl }: Props) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const didRedirectAfterAuthRef = useRef(false);

  const appKey = getArrayAppKey();
  const apiUrl = getArrayEnrollApiUrl();

  useEffect(() => {
    if (!appKey) return;
    const restoreNetwork = installArrayAuthNetworkInterceptor({
      onCaptured: () => {
        if (didRedirectAfterAuthRef.current) return;
        didRedirectAfterAuthRef.current = true;
        queueMicrotask(() => {
          router.push("/login");
        });
      },
    });
    return restoreNetwork;
  }, [appKey, router]);

  useEffect(() => {
    const detach = attachArrayEventListeners({
      onSignupComplete: () => {
        if (didRedirectAfterAuthRef.current) return;
        didRedirectAfterAuthRef.current = true;
        queueMicrotask(() => {
          router.push("/login");
        });
      },
    });
    return detach;
  }, [router]);

  useEffect(() => {
    const kbaUrl = getArrayAuthenticationKbaScriptUrl();
    const urls = [enrollScriptUrl, kbaUrl].filter((u) => u.trim().length > 0);
    if (urls.length === 0) return;

    let cancelled = false;
    (async () => {
      try {
        await loadArrayScriptsSequentially(urls);
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load Array script");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enrollScriptUrl]);

  if (!appKey) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <p className="font-medium">Missing app key</p>
        <p className="mt-2 text-sm">
          Set <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_ARRAY_APP_KEY</code> in{" "}
          <code className="rounded bg-amber-100 px-1">.env.local</code>.
        </p>
      </div>
    );
  }

  if (!enrollScriptUrl.trim()) {
    return <MissingArrayScriptHelp />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 p-6 text-red-950">
        <p className="font-medium">Script error</p>
        <p className="mt-2 text-sm">{error}</p>
        <p className="mt-3 text-xs text-red-800">
          Check that the URL is exactly what Array provided and that your browser can reach it (no VPN
          / ad-block issues).
        </p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-zinc-200 bg-zinc-50 p-8 text-center text-zinc-600">
        Loading Array…
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-lg space-y-4">
      <ArrayAccountEnrollHost
        appKey={appKey}
        apiUrl={apiUrl}
        loginHref="/login"
        showEmailPasswordFields={getArrayEnrollShowEmailPasswordFields()}
      />
      <p className="text-center text-sm text-zinc-500">
        After enrollment completes, use{" "}
        <Link className="font-medium text-zinc-800 underline" href="/login">
          Log in
        </Link>{" "}
        if you are not redirected automatically.
      </p>
    </div>
  );
}
