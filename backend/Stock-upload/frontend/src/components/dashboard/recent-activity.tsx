import {
  AlertTriangle,
  ArrowLeftRight,
  FileText,
  PackageCheck,
  ShoppingCart,
  SlidersHorizontal,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/formatters";
import type { ActivityItem } from "@/types/common";
import { cn } from "@/lib/utils";

const ACTIVITY_STYLE: Record<
  ActivityItem["type"],
  { icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  purchase: { icon: PackageCheck, className: "bg-emerald-50 text-emerald-700" },
  sale: { icon: ShoppingCart, className: "bg-[#EEF2FF] text-[#3730A3]" },
  transfer: { icon: ArrowLeftRight, className: "bg-indigo-50 text-indigo-700" },
  adjustment: { icon: SlidersHorizontal, className: "bg-slate-100 text-slate-700" },
  alert: { icon: AlertTriangle, className: "bg-amber-50 text-amber-700" },
  invoice: { icon: FileText, className: "bg-teal-50 text-teal-700" },
};

export function RecentActivity({ items }: { items: ActivityItem[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest warehouse and billing events</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-slate-100">
          {items.map((item) => {
            const config = ACTIVITY_STYLE[item.type];
            const Icon = config.icon;
            return (
              <li key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    config.className
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {item.actor} · {formatDateTime(item.timestamp)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
