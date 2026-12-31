import { PageHeader } from "@/components/layout/page-header";
import { BarcodeScannerPanel } from "@/components/barcode/barcode-scanner-panel";

export default function BarcodeScannerPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Barcode Scanner"
        description="Rapidly look up products by SKU or barcode using a handheld USB scanner, manual input, or camera adapter."
        breadcrumbs={[{ label: "Sales" }, { label: "Barcode Scanner" }]}
      />
      <BarcodeScannerPanel />
    </div>
  );
}
