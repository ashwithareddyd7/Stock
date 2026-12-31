"use client";

import { Download } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { downloadCsv } from "@/lib/export";

export interface ExportCsvButtonProps {
  label?: string;
  filename: string;
  headers: string[];
  rows: Array<Array<string | number | boolean | null | undefined>>;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  disabled?: boolean;
}

export function ExportCsvButton({
  label = "Export CSV",
  filename,
  headers,
  rows,
  variant = "outline",
  size = "default",
  disabled = false,
}: ExportCsvButtonProps) {
  const { toast } = useToast();

  const handleExport = () => {
    if (rows.length === 0) {
      toast({
        title: "Nothing to export",
        description: "There are no rows available for this export.",
        variant: "info",
      });
      return;
    }

    downloadCsv(filename, headers, rows);
    toast({
      title: "CSV exported (preview data)",
      description: `Downloaded ${rows.length} row${rows.length === 1 ? "" : "s"} to ${filename}.`,
      variant: "success",
    });
  };

  return (
    <Button type="button" variant={variant} size={size} onClick={handleExport} disabled={disabled}>
      <Download className="h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  );
}
