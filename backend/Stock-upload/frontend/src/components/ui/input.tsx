import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-1 text-sm text-[#0F172A] transition-colors placeholder:text-[#64748B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4F46E5] focus-visible:border-[#4F46E5] disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:opacity-60",
          error && "border-[#DC2626] focus-visible:ring-[#DC2626] focus-visible:border-[#DC2626]",
          className
        )}
        aria-invalid={error ? true : undefined}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
