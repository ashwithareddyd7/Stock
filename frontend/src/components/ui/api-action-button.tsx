"use client";

import * as React from "react";
import { Info, Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export interface PendingApiActionButtonProps {
  label: string;
  dialogTitle: string;
  description: string;
  endpointContract: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  icon?: React.ReactNode;
}

/**
 * Reusable trigger button for mutations whose backend API endpoints are not yet implemented.
 * Clearly communicates backend integration status instead of failing silently or faking persistence.
 */
export function PendingApiActionButton({
  label,
  dialogTitle,
  description,
  endpointContract,
  variant = "default",
  size = "default",
  icon,
}: PendingApiActionButtonProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size}>
          {icon ?? <Plus className="h-4 w-4" aria-hidden="true" />}
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="warning">Pending Backend API</Badge>
          </div>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-medium text-slate-900">Required API contract</p>
            <code className="block rounded bg-white px-2 py-1 font-mono text-[11px] text-slate-800 border border-blue-100">
              {endpointContract}
            </code>
            <p className="text-slate-600">
              See <span className="font-mono">frontend/API_CONTRACT.md</span> for request/response payload details.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => setOpen(false)}>
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
