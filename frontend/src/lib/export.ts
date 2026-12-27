function escapeCsvValue(value: unknown): string {
  const stringValue = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

export function formatCsv(
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): string {
  const csvLines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ];
  return csvLines.join("\r\n");
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): void {
  const csvContent = formatCsv(headers, rows);
  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export interface ParsedProductRow {
  rowNumber: number;
  sku: string;
  barcode?: string;
  name: string;
  category: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  gstRate: number;
  hsnCode?: string;
  reorderLevel: number;
}

export interface CsvImportParseResult {
  validRows: ParsedProductRow[];
  errors: Array<{ rowNumber: number; message: string }>;
}

export function parseProductsCsv(csvText: string): CsvImportParseResult {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    return {
      validRows: [],
      errors: [{ rowNumber: 1, message: "CSV must include a header row and at least one data row." }],
    };
  }

  const headers = parseCsvLine(lines[0] ?? "").map((h) => h.toLowerCase().replace(/\s+/g, ""));
  const colIndex = (candidates: string[]) =>
    headers.findIndex((h) => candidates.includes(h));

  const skuIdx = colIndex(["sku"]);
  const nameIdx = colIndex(["name", "productname", "product"]);
  const barcodeIdx = colIndex(["barcode", "upc", "ean"]);
  const categoryIdx = colIndex(["category", "categoryname", "categoryid"]);
  const unitIdx = colIndex(["unit", "uom"]);
  const costIdx = colIndex(["costprice", "cost", "purchaseprice"]);
  const sellIdx = colIndex(["sellingprice", "price", "saleprice"]);
  const gstIdx = colIndex(["gstrate", "gst", "tax", "taxrate"]);
  const hsnIdx = colIndex(["hsncode", "hsn"]);
  const reorderIdx = colIndex(["reorderlevel", "reorder"]);

  if (skuIdx === -1 || nameIdx === -1 || sellIdx === -1 || costIdx === -1) {
    return {
      validRows: [],
      errors: [
        {
          rowNumber: 1,
          message:
            "Missing required columns. Expected headers: sku, name, costPrice, sellingPrice (optional: barcode, category, unit, gstRate, hsnCode, reorderLevel).",
        },
      ],
    };
  }

  const validRows: ParsedProductRow[] = [];
  const errors: Array<{ rowNumber: number; message: string }> = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNumber = i + 1;
    const cols = parseCsvLine(lines[i] ?? "");
    const sku = cols[skuIdx] ?? "";
    const name = cols[nameIdx] ?? "";
    const costRaw = cols[costIdx] ?? "";
    const sellRaw = cols[sellIdx] ?? "";
    const gstRaw = gstIdx >= 0 ? cols[gstIdx] ?? "18" : "18";
    const reorderRaw = reorderIdx >= 0 ? cols[reorderIdx] ?? "0" : "0";

    const rowErrors: string[] = [];
    if (sku.length < 2) rowErrors.push("SKU is required (min 2 chars)");
    if (name.length < 2) rowErrors.push("Name is required (min 2 chars)");

    const costPrice = Number(costRaw);
    if (!Number.isFinite(costPrice) || costPrice < 0) {
      rowErrors.push("costPrice must be a non-negative number");
    }

    const sellingPrice = Number(sellRaw);
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      rowErrors.push("sellingPrice must be greater than 0");
    }

    const gstRate = Number(gstRaw);
    if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 28) {
      rowErrors.push("gstRate must be between 0 and 28");
    }

    const reorderLevel = Number(reorderRaw);
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      rowErrors.push("reorderLevel must be a non-negative integer");
    }

    if (rowErrors.length > 0) {
      errors.push({ rowNumber, message: rowErrors.join("; ") });
      continue;
    }

    validRows.push({
      rowNumber,
      sku,
      barcode: barcodeIdx >= 0 ? cols[barcodeIdx] || undefined : undefined,
      name,
      category: categoryIdx >= 0 ? cols[categoryIdx] || "" : "",
      unit: unitIdx >= 0 ? cols[unitIdx] || "pcs" : "pcs",
      costPrice: Math.round(costPrice * 100) / 100,
      sellingPrice: Math.round(sellingPrice * 100) / 100,
      gstRate,
      hsnCode: hsnIdx >= 0 ? cols[hsnIdx] || undefined : undefined,
      reorderLevel,
    });
  }

  return { validRows, errors };
}
