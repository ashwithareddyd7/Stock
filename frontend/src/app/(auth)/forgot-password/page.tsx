"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { getUserFacingErrorMessage, requireResponseMessage } from "@/services/api-client";
import { authService } from "@/services/auth.service";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const [message, setMessage] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setServerError(null);
    setMessage(null);
    try {
      const response = await authService.forgotPassword(values);
      setMessage(requireResponseMessage(response.data?.message));
    } catch (error) {
      setServerError(
        getUserFacingErrorMessage(
          error,
          "Unable to send the reset link. Please try again."
        )
      );
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      description="We'll send a secure reset link to your registered work email address."
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4F46E5] hover:text-[#3730A3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to sign in
        </Link>
      }
    >
      {message ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md border border-[#16A34A]/30 bg-[#F0FDF4] p-3.5 text-sm text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
            <span>{message}</span>
          </div>
          <Button asChild variant="outline" className="w-full h-10">
            <Link href="/login">Back to sign in</Link>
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

          <FormField label="Work email" htmlFor="email" required error={errors.email?.message}>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                autoComplete="email"
                className="pl-9 h-10"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>
          </FormField>

          <Button type="submit" className="w-full h-10" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? "Sending reset link..." : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
