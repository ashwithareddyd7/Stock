import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[#F1F5F9] text-[#334155]",
        success: "bg-[#F0FDF4] text-[#15803D]",
        warning: "bg-[#FFFBEB] text-[#B45309]",
        danger: "bg-[#FEF2F2] text-[#B91C1C]",
        info: "bg-[#EEF2FF] text-[#3730A3]",
        neutral: "border border-[#E2E8F0] bg-white text-[#475569]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
