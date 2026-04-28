import Link from "next/link";
import { DashboardClient } from "./dashboard-client";

export default function DashboardPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
        <Link href="/" className="text-sm font-medium text-zinc-700 underline">
          Home
        </Link>
      </div>
      <div className="mx-auto w-full max-w-lg rounded-lg border border-zinc-200 bg-white p-6">
        <DashboardClient />
      </div>
    </div>
  );
}
