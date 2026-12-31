"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Building2, CheckCircle2, Loader2, Lock, Mail, User } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { getUserFacingErrorMessage, requireResponseMessage } from "@/services/api-client";
import { authService } from "@/services/auth.service";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  organizationName: z.string().min(2, "Organization name is required"),
  email: z.string().email("Enter a valid work email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const response = await authService.register(values);
      setSuccessMessage(requireResponseMessage(response.data?.message));
    } catch (error) {
      setServerError(
        getUserFacingErrorMessage(error, "Could not complete registration. Please try again.")
      );
    }
  };

  return (
    <AuthShell
      title="Create your account"
      description="Set up your organization workspace for multi-warehouse inventory."
      heroTitle="Launch your multi-warehouse workspace in minutes."
      heroDescription="Track products, automate purchase orders, reconcile stock counts, and issue GST invoices from one connected platform."
      footer={
        <p className="text-[13px] text-[#64748B]">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#4F46E5] hover:text-[#3730A3]">
            Sign in
          </Link>
        </p>
      }
    >
      {successMessage ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-md border border-[#16A34A]/30 bg-[#F0FDF4] p-3.5 text-sm text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
            <span>{successMessage}</span>
          </div>
          <Button asChild className="w-full h-10">
            <Link href="/login">Proceed to sign in</Link>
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

          <FormField label="Full name" htmlFor="fullName" required error={errors.fullName?.message}>
            <div className="relative flex items-center">
              <User className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="fullName"
                placeholder="Aarav Sharma"
                className="pl-9 h-10"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
            </div>
          </FormField>

          <FormField
            label="Organization name"
            htmlFor="organizationName"
            required
            error={errors.organizationName?.message}
          >
            <div className="relative flex items-center">
              <Building2 className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="organizationName"
                placeholder="Meridian Supply Co."
                className="pl-9 h-10"
                error={errors.organizationName?.message}
                {...register("organizationName")}
              />
            </div>
          </FormField>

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

          <FormField
            label="Password"
            htmlFor="password"
            required
            hint="Minimum 8 characters"
            error={errors.password?.message}
          >
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]" />
              <Input
                id="password"
                type="password"
                placeholder="Create a strong password"
                autoComplete="new-password"
                className="pl-9 h-10"
                error={errors.password?.message}
                {...register("password")}
              />
            </div>
          </FormField>

          <Button type="submit" className="w-full h-10" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? "Creating account..." : "Create organization account"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
