"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Loader2, Lock, User } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { getUserFacingErrorMessage, requireResponseMessage } from "@/services/api-client";
import { authService } from "@/services/auth.service";

const inviteSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type InviteFormValues = z.infer<typeof inviteSchema>;

function AcceptInviteForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [message, setMessage] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
  });

  const onSubmit = async (values: InviteFormValues) => {
    setServerError(null);
    setMessage(null);
    if (!token) {
      setServerError("This invitation link is missing its token. Ask the inviter to send a new invitation.");
      return;
    }

    try {
      const response = await authService.acceptInvite({
        token,
        fullName: values.fullName,
        password: values.password,
      });
      setMessage(requireResponseMessage(response.data?.message));
    } catch (error) {
      setServerError(
        getUserFacingErrorMessage(
          error,
          "Unable to accept the invitation. Please verify the link and try again."
        )
      );
    }
  };

  return (
    <AuthShell
      title="Accept team invitation"
      description="Complete your profile to join your organization's inventory workspace."
      heroTitle="Collaborate across operations, finance, and fulfillment."
      heroDescription="Role-based permissions keep warehouse managers, buyers, and accountants aligned on one real-time ledger."
      footer={
        <p className="text-[13px] text-[#64748B]">
          Already activated?{" "}
          <Link href="/login" className="font-medium text-[#4F46E5] hover:text-[#3730A3]">
            Sign in
          </Link>
        </p>
      }
    >
      {!token ? (
        <div className="flex items-start gap-2 rounded-md border border-[#D97706]/30 bg-[#FFFBEB] px-3 py-2.5 text-xs text-[#B45309]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
          <span>
            This invitation link is missing its token. Ask the inviter to send a new invitation.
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
            <Link href="/dashboard">Open dashboard</Link>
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
                placeholder="Your full name"
                className="pl-9 h-10"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
            </div>
          </FormField>
          <FormField
            label="Set password"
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
                placeholder="Create a password"
                autoComplete="new-password"
                className="pl-9 h-10"
                error={errors.password?.message}
                {...register("password")}
              />
            </div>
          </FormField>
          <Button type="submit" className="w-full h-10" disabled={isSubmitting || !token} aria-busy={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isSubmitting ? "Accepting invitation..." : !token ? "Invitation token required" : "Accept invitation &amp; join"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}

export default function AcceptInvitePage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-[#64748B]">
          Loading invitation form...
        </div>
      }
    >
      <AcceptInviteForm />
    </React.Suspense>
  );
}
