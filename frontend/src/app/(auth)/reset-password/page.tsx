"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Lock } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { getUserFacingErrorMessage, requireResponseMessage } from "@/services/api-client";
import { authService } from "@/services/auth.service";

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your new password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetFormValues = z.infer<typeof resetSchema>;

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [message, setMessage] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (values: ResetFormValues) => {
    setServerError(null);
    setMessage(null);
    if (!token) {
      setServerError("This reset link is missing its token. Request a new reset link to continue.");
      return;
    }

    try {
      const response = await authService.resetPassword({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setMessage(requireResponseMessage(response.data?.message));
    } catch (error) {
      setServerError(
        getUserFacingErrorMessage(
          error,
          "Unable to reset your password. Please request a new link and try again."
        )
      );
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      description="Use at least 8 characters including letters and numbers."
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      }
    >
      {!token ? (
        <div className="flex items-start gap-2 rounded-md border border-[#D97706]/30 bg-[#FFFBEB] px-3 py-2.5 text-xs text-[#B45309]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <span>
            This reset link is missing its token. Request a new reset link before choosing a password.
          </span>
        </div>
      ) : null}

      {message ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md border border-[#16A34A]/30 bg-[#F0FDF4] p-3.5 text-sm text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
            <span>{message}</span>
          </div>
          <Button asChild className="w-full h-10">
            <Link href="/login">Go to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-[#DC2626] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          ) : null}
          <FormField label="New password" htmlFor="password" required error={errors.password?.message}>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="password"
                type="password"
                placeholder="Enter new password"
                autoComplete="new-password"
                className="pl-9 h-10"
                error={errors.password?.message}
                {...register("password")}
              />
            </div>
          </FormField>
          <FormField
            label="Confirm password"
            htmlFor="confirmPassword"
            required
            error={errors.confirmPassword?.message}
          >
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className="pl-9 h-10"
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>
          </FormField>
          <Button type="submit" className="w-full h-10" disabled={isSubmitting || !token} aria-busy={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? "Updating password..." : !token ? "Reset link required" : "Update password"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
          Loading reset form...
        </div>
      }
    >
      <ResetPasswordForm />
    </React.Suspense>
  );
}
