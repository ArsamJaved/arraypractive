import Link from "next/link";
import { getArrayAccountEnrollScriptUrl } from "@/lib/array/config";
import { SignupClient } from "./signup-client";

export default function SignupPage() {
  const enrollScriptUrl = getArrayAccountEnrollScriptUrl();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-zinc-900">Sign up</h1>
        <Link href="/" className="text-sm font-medium text-zinc-700 underline">
          Home
        </Link>
      </div>
      <SignupClient enrollScriptUrl={enrollScriptUrl} />
    </div>
  );
}
