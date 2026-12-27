import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo.svg" alt="" className="h-8 w-8" />
          <span className="text-sm font-bold tracking-tight text-slate-900">
            {APP_NAME}
          </span>
        </Link>
        <Link
          href="/dashboard"
          className="text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          Back to Dashboard
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="flex items-center justify-center gap-2 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-slate-400" />
        <span>Frontend auth UI — ready for backend API integration</span>
      </footer>
    </div>
  );
}
