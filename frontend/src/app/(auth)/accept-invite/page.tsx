"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { authService } from "@/services/auth.service";

const inviteSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type InviteFormValues = z.infer<typeof inviteSchema>;

export default function AcceptInvitePage() {
  const [message, setMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
  });

  const onSubmit = async (values: InviteFormValues) => {
    const response = await authService.acceptInvite({
      token: "pending-invite-token",
      fullName: values.fullName,
      password: values.password,
    });
    setMessage(response.data.message);
  };

  return (
    <Card>
      <CardHeader className="space-y-1.5">
        <CardTitle className="text-xl">Accept team invitation</CardTitle>
        <CardDescription>
          Complete your profile to join your organization&apos;s inventory workspace.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
            <Button asChild className="w-full">
              <Link href="/dashboard">Open dashboard</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Full name" htmlFor="fullName" required error={errors.fullName?.message}>
              <Input
                id="fullName"
                placeholder="Your full name"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
            </FormField>
            <FormField
              label="Set password"
              htmlFor="password"
              required
              hint="Minimum 8 characters"
              error={errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                placeholder="Create a password"
                error={errors.password?.message}
                {...register("password")}
              />
            </FormField>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Accept invitation &amp; join
            </Button>
          </form>
        )}
      </CardContent>
      <CardFooter className="justify-center border-t border-slate-100 pt-4">
        <Link href="/login" className="text-xs font-medium text-[#1e3a5f] hover:underline">
          Already activated? Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
