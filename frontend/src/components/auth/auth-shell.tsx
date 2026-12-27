import Link from "next/link";
import { Boxes } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

interface AuthShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  heroTitle?: string;
  heroDescription?: string;
}

export function AuthShell({
  title,
  description,
  children,
  footer,
  heroTitle = "Unified control across every warehouse, PO, and ledger entry.",
  heroDescription = "Built for distributors, wholesalers, and finance teams that need real-time stock valuation and audit-ready order workflows.",
}: AuthShellProps) {
  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Form Column */}
      <section className="bg-white flex flex-col justify-between p-6 sm:p-10 lg:p-14 border-r border-[#E2E8F0]">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-[#4F46E5] text-white flex items-center justify-center">
              <Boxes className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#0F172A]">
              {APP_NAME}
            </span>
          </Link>
          <span className="px-2 py-0.5 rounded-sm bg-[#F1F5F9] text-[#475569] text-xs font-semibold">
            Enterprise SaaS
          </span>
        </div>

        <div className="w-full max-w-md mx-auto my-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[28px] lg:text-[30px] font-bold tracking-tight text-[#0F172A]">
              {title}
            </h1>
            <p className="text-[14px] text-[#64748B]">{description}</p>
          </div>

          {children}

          {footer ? <div className="pt-2 text-center">{footer}</div> : null}
        </div>

        <div className="flex items-center justify-between text-[13px] text-[#64748B] border-t border-[#E2E8F0] pt-4">
          <span>© 2026 {APP_NAME} Inc.</span>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-[#0F172A]">
              Dashboard
            </Link>
            <Link href="/admin/dashboard" className="hover:text-[#0F172A]">
              Admin
            </Link>
          </div>
        </div>
      </section>

      {/* Right Visual Column */}
      <section className="hidden lg:flex flex-col justify-center bg-[#F1F5F9] p-12">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="rounded-lg overflow-hidden border border-[#E2E8F0] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/stitch/login_img_1.jpg"
              alt="Modern multi-warehouse inventory and logistics architecture"
              className="w-full h-72 object-cover"
            />
          </div>
          <div className="space-y-2">
            <h2 className="text-[18px] font-semibold tracking-tight text-[#0F172A]">
              {heroTitle}
            </h2>
            <p className="text-[14px] text-[#475569]">{heroDescription}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E8F0]">
            <div>
              <p className="text-[15px] font-semibold text-[#0F172A] tabular-nums">99.98%</p>
              <p className="text-xs font-medium text-[#475569]">Platform Uptime</p>
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#0F172A]">SOC 2 Type II</p>
              <p className="text-xs font-medium text-[#475569]">Audit Compliant</p>
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#0F172A] tabular-nums">40+ ms</p>
              <p className="text-xs font-medium text-[#475569]">Barcode Sync</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
