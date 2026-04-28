"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearArraySession, loadArraySession } from "@/lib/array/session";

export function DashboardClient() {
  const [session, setSession] = useState<{ userToken: string; userId: string } | null>(
    null
  );

  useEffect(() => {
    setSession(loadArraySession());
  }, []);

  function logout() {
    clearArraySession();
    window.location.href = "/login";
  }

  if (!session) {
    return (
      <p className="text-zinc-600">
        No session found.{" "}
        <Link href="/login" className="font-medium text-zinc-900 underline">
          Log in
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600">
        Array user id (from last signup or login event):
      </p>
      <p className="rounded-md border border-zinc-200 bg-zinc-50 p-3 font-mono text-sm break-all">
        {session.userId}
      </p>
      <p className="text-xs text-zinc-500">
        <code className="rounded bg-zinc-100 px-1">userToken</code> is stored for the login
        component; it is not shown here.
      </p>
      <button
        type="button"
        onClick={logout}
        className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
      >
        Clear session
      </button>
    </div>
  );
}
