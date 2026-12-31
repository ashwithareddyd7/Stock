import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distRoot = process.env.TEST_DIST_ROOT || path.resolve(__dirname, "../.test-dist");
const toUrl = (rel) => pathToFileURL(path.join(distRoot, rel)).href;

process.env.NEXT_PUBLIC_USE_MOCK_DATA = "true";

const { formatCsv, parseProductsCsv } = await import(toUrl("lib/export.js"));
const {
  MAX_PAGE_SIZE,
  DEFAULT_PAGE_SIZE,
  normalizePagination,
  productsService,
  resetMockProductStore,
} = await import(toUrl("services/products.service.js"));
const { ApiClientError } = await import(toUrl("services/api-client.js"));

describe("normalizePagination", () => {
  it("defaults invalid/negative/non-finite inputs safely", () => {
    assert.deepEqual(normalizePagination(undefined, undefined), {
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
    });
    assert.deepEqual(normalizePagination(-5, 0), {
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
    });
    assert.deepEqual(normalizePagination(Number.NaN, -10), {
      page: 1,
      pageSize: DEFAULT_PAGE_SIZE,
    });
  });

  it("floors decimals and caps pageSize at MAX_PAGE_SIZE", () => {
    assert.deepEqual(normalizePagination(2.9, 500), {
      page: 2,
      pageSize: MAX_PAGE_SIZE,
    });
  });
});

describe("productsService (mock mode)", () => {
  beforeEach(() => {
    resetMockProductStore();
  });

  it("rejects invalid product IDs with 404 (never returns first mock product)", async () => {
    await assert.rejects(
      () => productsService.getById("does-not-exist-999"),
      (err) => err instanceof ApiClientError && err.status === 404 && err.code === "PRODUCT_NOT_FOUND"
    );
  });

  it("rejects empty product ID with 400", async () => {
    await assert.rejects(
      () => productsService.getById("   "),
      (err) => err instanceof ApiClientError && err.status === 400
    );
  });

  it("handles empty/whitespace barcode lookups safely", async () => {
    const emptyRes = await productsService.lookupByCode("");
    assert.equal(emptyRes.data, null);

    const spaceRes = await productsService.lookupByCode("   ");
    assert.equal(spaceRes.data, null);

    const foundBySku = await productsService.lookupByCode("el-thm-401");
    assert.equal(foundBySku.data?.sku, "EL-THM-401");
  });

  it("supports creating a product without barcode and keeps costPrice separate from sellingPrice", async () => {
    const created = await productsService.create({
      sku: "TEST-NO-BC-1",
      name: "Test Barcode-less Item",
      categoryId: "cat-1",
      unit: "pcs",
      costPrice: 120.555,
      sellingPrice: 250.99,
      gstRate: 18,
      reorderLevel: 5,
    });

    assert.equal(created.data.barcode, null);
    assert.equal(created.data.costPrice, 120.56);
    assert.equal(created.data.sellingPrice, 250.99);

    // Case-insensitive search must not crash when a product has null barcode
    const searchRes = await productsService.list({ search: "barcode-less" });
    assert.equal(searchRes.data.items.length, 1);
    assert.equal(searchRes.data.items[0].sku, "TEST-NO-BC-1");
  });

  it("rejects duplicate SKU (409) and inactive category (400)", async () => {
    await assert.rejects(
      () =>
        productsService.create({
          sku: "el-thm-401",
          name: "Duplicate",
          categoryId: "cat-1",
          unit: "pcs",
          costPrice: 100,
          sellingPrice: 200,
          gstRate: 18,
          reorderLevel: 5,
        }),
      (err) => err instanceof ApiClientError && err.status === 409 && err.code === "DUPLICATE_SKU"
    );

    const inactive = await productsService.createCategory({
      name: "Legacy Group",
      code: "LEGC",
      description: "Inactive test category",
      status: "inactive",
    });

    await assert.rejects(
      () =>
        productsService.create({
          sku: "NEW-INACT-CAT",
          name: "Should Fail",
          categoryId: inactive.data.id,
          unit: "pcs",
          costPrice: 50,
          sellingPrice: 100,
          gstRate: 12,
          reorderLevel: 2,
        }),
      (err) => err instanceof ApiClientError && err.status === 400 && err.code === "INACTIVE_CATEGORY"
    );
  });

  it("blocks deleting products with stock (409) and allows deleting zero-stock products", async () => {
    await assert.rejects(
      () => productsService.remove("prd-1"),
      (err) => err instanceof ApiClientError && err.status === 409 && err.code === "PRODUCT_HAS_STOCK"
    );

    await productsService.remove("prd-6"); // out_of_stock with 0 onHand and 0 reserved
    await assert.rejects(
      () => productsService.getById("prd-6"),
      (err) => err instanceof ApiClientError && err.status === 404
    );
  });

  it("blocks deleting categories that are in use (409)", async () => {
    await assert.rejects(
      () => productsService.removeCategory("cat-1"),
      (err) => err instanceof ApiClientError && err.status === 409 && err.code === "CATEGORY_IN_USE"
    );

    const unused = await productsService.createCategory({
      name: "Temp Empty",
      code: "TEMP",
      description: "Unused",
      status: "active",
    });
    await productsService.removeCategory(unused.data.id);
  });

  it("computes full-catalog summary independent of pageSize", async () => {
    const summary = await productsService.getSummary();
    assert.ok(summary.total >= 8);
    assert.equal(summary.active + summary.lowStock + summary.outOfStock + summary.archived, summary.total);
  });
});

describe("CSV utilities", () => {
  it("parses valid rows and reports row-level validation errors", () => {
    const csv = [
      "sku,name,costPrice,sellingPrice,gstRate,reorderLevel,barcode",
      'AB-01,"Box, Heavy Duty",100.5,199.99,18,10,890001',
      "X,Bad Price,-10,0,40,1.5,",
    ].join("\n");

    const parsed = parseProductsCsv(csv);
    assert.equal(parsed.validRows.length, 1);
    assert.equal(parsed.validRows[0].name, "Box, Heavy Duty");
    assert.equal(parsed.errors.length, 1);
    assert.equal(parsed.errors[0].rowNumber, 3);
  });

  it("formats and escapes CSV output safely", () => {
    const out = formatCsv(["SKU", "Name"], [["A1", 'Scanner "Pro", 2D']]);
    assert.equal(out, 'SKU,Name\r\nA1,"Scanner ""Pro"", 2D"');
  });
});
