"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Boxes, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { APP_NAME } from "@/lib/constants";
import { getUserFacingErrorMessage, getUserFacingMessage } from "@/services/api-client";
import { authService } from "@/services/auth.service";

const loginSchema = z.object({
  email: z.string().email("Enter a valid work email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await authService.login(values);
      toast({
        title: "Signed in",
        description: getUserFacingMessage(response.message, "Redirecting to your dashboard."),
        variant: "success",
      });
      router.push("/dashboard");
    } catch (error) {
      setServerError(
        getUserFacingErrorMessage(
          error,
          "Unable to sign in. Check your credentials and try again."
        )
      );
    }
  };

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
              Welcome back
            </h1>
            <p className="text-[14px] text-[#64748B]">
              Sign in to your organization workspace to manage inventory, orders, and warehouses.
            </p>
          </div>

          {serverError ? (
            <div
              role="alert"
              className="p-3 rounded-md border border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C] flex items-start gap-2.5 text-[13px]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-[#0F172A]">
                Work email
              </label>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="pl-9 h-10 border-[#E2E8F0] focus:border-[#4F46E5]"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
              {errors.email?.message ? (
                <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-medium text-[#0F172A]">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#4F46E5] hover:text-[#3730A3]"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center">
                <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="pl-9 pr-10 h-10 border-[#E2E8F0] focus:border-[#4F46E5]"
                  error={errors.password?.message}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 p-1 rounded text-[#64748B] hover:text-[#0F172A]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password?.message ? (
                <p className="text-xs text-[#DC2626]">{errors.password.message}</p>
              ) : null}
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-[#4F46E5]"
                />
                <span className="text-[13px] text-[#0F172A]">
                  Remember this device for 30 days
                </span>
              </label>
            </div>

            <Button type="submit" className="w-full h-10" disabled={isSubmitting} aria-busy={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isSubmitting ? "Signing in..." : "Sign in to workspace"}
            </Button>
          </form>

          <p className="text-[13px] text-[#64748B] text-center">
            New to {APP_NAME}?{" "}
            <Link
              href="/register"
              className="font-medium text-[#4F46E5] hover:text-[#3730A3]"
            >
              Create an organization account
            </Link>
          </p>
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
              Unified control across every warehouse, PO, and ledger entry.
            </h2>
            <p className="text-[14px] text-[#475569]">
              Built for distributors, wholesalers, and finance teams that need real-time stock valuation and audit-ready order workflows.
            </p>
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
