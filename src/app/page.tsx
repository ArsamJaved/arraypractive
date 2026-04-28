import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16">
      <main className="w-full max-w-md space-y-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Array practice
        </h1>
        <p className="text-zinc-600">
          Sign up with Array&apos;s enroll component, then log in with the session returned from
          the <code className="rounded bg-zinc-200 px-1 text-sm">signup</code> event.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            Log in
          </Link>
        </div>
        <p className="text-left text-xs text-zinc-500">
          Set <code className="rounded bg-zinc-200 px-1">NEXT_PUBLIC_ARRAY_APP_KEY</code> in{" "}
          <code className="rounded bg-zinc-200 px-1">.env.local</code>. Script tags default to{" "}
          <code className="rounded bg-zinc-200 px-1">https://embed.array.io/cms/</code> per Array&apos;s
          embed samples; restart <code className="rounded bg-zinc-200 px-1">npm run dev</code> after
          changing env.
        </p>
      </main>
    </div>
  );
}
