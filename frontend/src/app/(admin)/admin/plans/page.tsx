import { Check } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PLANS = [
  { name: "Starter", price: "₹1,999/mo", desc: "For small single-store teams", features: ["Up to 2 warehouses", "1,000 SKUs", "Basic GST invoicing"] },
  { name: "Growth", price: "₹5,999/mo", desc: "For scaling distributors", features: ["Up to 10 warehouses", "25,000 SKUs", "Barcode scanner & ledger"], popular: true },
  { name: "Enterprise", price: "Custom", desc: "For multi-region operations", features: ["Unlimited warehouses", "Custom API limits", "Dedicated onboarding"] },
];

export default function AdminPlansPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Plans"
        description="Configure SaaS subscription tiers displayed to customers."
        breadcrumbs={[{ label: "Admin" }, { label: "Plans" }]}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <Card key={plan.name}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle className="text-base">{plan.name}</CardTitle>
                <CardDescription>{plan.desc}</CardDescription>
              </div>
              {plan.popular ? <Badge variant="info">Popular</Badge> : null}
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-2xl font-bold text-slate-900">{plan.price}</p>
              <ul className="space-y-2 text-sm text-slate-600">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-600" />
                    {feat}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
