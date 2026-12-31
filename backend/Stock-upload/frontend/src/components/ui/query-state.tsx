"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

export function QueryLoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div
      className="space-y-2.5 p-4"
      aria-busy="true"
      aria-label="Loading records"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <Skeleton key={idx} className="h-10 w-full rounded-md" />
      ))}
    </div>
  );
}

export function QueryErrorState({
  title = "Unable to load data",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="p-6">
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-red-600" aria-hidden="true" />}
        title={title}
        description={message}
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
        }
      />
    </div>
  );
}

export function QueryEmptyState({
  title = "No records found",
  description = "Records will appear here once created.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="p-6">
      <EmptyState title={title} description={description} />
    </div>
  );
}
