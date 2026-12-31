import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { mapProduct } from "../route";
import { noContentResponse, parseBody, requirePathId, withTenant } from "@/src/lib/phase2-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  sku: z.string().trim().min(1).max(100).optional(),
  barcode: z.string().trim().max(200).nullable().optional(),
  name: z.string().trim().min(1).max(200).optional(),
  categoryId: z.string().trim().min(1).max(200).nullable().optional(),
  unit: z.string().trim().min(1).max(50).optional(),
  costPrice: z.number().finite().min(0).optional(),
  sellingPrice: z.number().finite().min(0).optional(),
  gstRate: z.number().finite().min(0).max(100).optional(),
  hsnCode: z.string().trim().max(50).nullable().optional(),
  reorderLevel: z.number().int().min(0).optional(),
  imageUrl: z.string().trim().max(2048).nullable().optional(),
  status: z.enum(["active", "low_stock", "out_of_stock", "archived"]).optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const product = await prisma.product.findFirst({
      where: { id, organizationId },
      include: { category: true, supplier: true },
    });
    if (!product) throw new ApiError(404, "Product not found.", "NOT_FOUND");
    return apiSuccessResponse(request, mapProduct(product));
  });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const body = await parseBody(request, updateSchema);
    const current = await prisma.product.findFirst({
      where: { id, organizationId },
      select: { id: true, categoryId: true },
    });
    if (!current) throw new ApiError(404, "Product not found.", "NOT_FOUND");
    if (body.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: body.categoryId, organizationId },
        select: { id: true, status: true },
      });
      if (!category) throw new ApiError(400, "Selected category does not exist.", "INVALID_CATEGORY", { categoryId: ["Invalid category"] });
      if (category.status !== "active" && category.id !== current.categoryId) {
        throw new ApiError(400, "Cannot assign a product to an inactive category.", "INACTIVE_CATEGORY", { categoryId: ["Category is inactive"] });
      }
    }
    if (body.barcode) {
      const duplicate = await prisma.product.findFirst({
        where: { organizationId, barcode: body.barcode, id: { not: id } },
        select: { id: true },
      });
      if (duplicate) throw new ApiError(409, "Barcode already exists.", "DUPLICATE_BARCODE", { barcode: ["Already exists"] });
    }
    const { categoryId, ...fields } = body;
    const updated = await prisma.product.update({
      where: { id },
      data: { ...fields, ...(categoryId !== undefined ? { categoryId } : {}) },
      include: { category: true, supplier: true },
    });
    return apiSuccessResponse(request, mapProduct(updated));
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const product = await prisma.product.findFirst({
      where: { id, organizationId },
      include: {
        _count: {
          select: {
            inventoryItems: true,
            stockLedgerEntries: true,
            stockTransferItems: true,
            stockAdjustments: true,
            salesOrderItems: true,
            purchaseOrderItems: true,
            goodsReceiptItems: true,
            returnItems: true,
          },
        },
      },
    });
    if (!product) throw new ApiError(404, "Product not found.", "NOT_FOUND");
    const usageCount = Object.values(product._count).reduce((total, count) => total + count, 0);
    if (product.onHand > 0 || product.reserved > 0 || usageCount > 0) {
      throw new ApiError(409, "Cannot delete a product with stock or transaction history. Archive it instead.", "PRODUCT_IN_USE");
    }
    await prisma.product.delete({ where: { id } });
    return noContentResponse(request);
  });
}
