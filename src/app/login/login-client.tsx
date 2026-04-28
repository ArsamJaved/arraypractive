"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MissingArrayScriptHelp } from "@/components/array/MissingArrayScriptHelp";
import { getArrayAppKey, getArrayLoginApiUrl } from "@/lib/array/config";
import { attachArrayEventListeners } from "@/lib/array/events";
import { loadArrayScript } from "@/lib/array/load-array-script";
import { loadArraySession } from "@/lib/array/session";

type Props = {
  loginScriptUrl: string;
};

export function LoginClient({ loginScriptUrl }: Props) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<{ userToken: string; userId: string } | null>(
    null
  );

  const appKey = getArrayAppKey();
  const apiUrl = getArrayLoginApiUrl();

  useEffect(() => {
    setSession(loadArraySession());
    setHydrated(true);
  }, []);

  useEffect(() => {
    const detach = attachArrayEventListeners({
      onLoginComplete: () => {
        router.push("/dashboard");
      },
    });
    return detach;
  }, [router]);

  useEffect(() => {
    if (!loginScriptUrl.trim()) return;
    if (!session?.userToken) return;

    let cancelled = false;
    setReady(false);
    setError(null);
    (async () => {
      try {
        await loadArrayScript(loginScriptUrl);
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
  }, [loginScriptUrl, session?.userToken]);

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

  if (!loginScriptUrl.trim()) {
    return <MissingArrayScriptHelp />;
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-zinc-200 bg-zinc-50 p-8 text-center text-zinc-600">
        Loading…
      </div>
    );
  }

  if (!session?.userToken) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-zinc-200 bg-white p-6 text-zinc-800">
        <p className="font-medium">Complete signup first</p>
        <p className="mt-2 text-sm text-zinc-600">
          After enrollment, Array provides a <code className="rounded bg-zinc-100 px-1">userToken</code>{" "}
          for login. Finish signup, then return here.
        </p>
        <Link
          href="/signup"
          className="mt-4 inline-block text-sm font-medium text-zinc-900 underline"
        >
          Go to signup
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 p-6 text-red-950">
        <p className="font-medium">Script error</p>
        <p className="mt-2 text-sm">{error}</p>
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
    <div className="mx-auto w-full max-w-lg">
      <array-account-login
        key={session.userToken}
        appKey={appKey}
        userToken={session.userToken}
        apiUrl={apiUrl}
        sandbox="true"
        signUpHref="/signup"
      />
    </div>
  );
}
