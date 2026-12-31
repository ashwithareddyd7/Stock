import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";
import { ApiError, apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import {
  parseBody,
  readListQuery,
  toNumber,
  withTenant,
} from "@/src/lib/phase2-api";

const createProductSchema = z.object({
  sku: z.string().trim().min(1).max(100),
  barcode: z.string().trim().max(200).optional(),
  name: z.string().trim().min(1).max(200),
  categoryId: z.string().trim().min(1).max(200),
  unit: z.string().trim().min(1).max(50),
  costPrice: z.number().finite().min(0),
  sellingPrice: z.number().finite().min(0),
  gstRate: z.number().finite().min(0).max(100),
  hsnCode: z.string().trim().max(50).optional(),
  reorderLevel: z.number().int().min(0),
  imageUrl: z.string().trim().max(2048).optional(),
});
export function mapProduct(product: {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  categoryId: string | null;
  unit: string;
  costPrice: { toNumber(): number };
  sellingPrice: { toNumber(): number };
  gstRate: { toNumber(): number };
  hsnCode: string | null;
  imageUrl: string | null;
  onHand: number;
  reserved: number;
  available: number;
  reorderLevel: number;
  warehouseName: string;
  supplierId: string | null;
  status: string;
  updatedAt: Date;
  category: { name: string } | null;
  supplier: { name: string } | null;
}) {
  return {
    id: product.id,
    sku: product.sku,
    barcode: product.barcode,
    name: product.name,
    category: product.category?.name ?? "",
    categoryId: product.categoryId ?? undefined,
    unit: product.unit,
    costPrice: toNumber(product.costPrice),
    sellingPrice: toNumber(product.sellingPrice),
    gstRate: toNumber(product.gstRate),
    hsnCode: product.hsnCode,
    imageUrl: product.imageUrl,
    onHand: product.onHand,
    reserved: product.reserved,
    available: product.available,
    reorderLevel: product.reorderLevel,
    warehouseName: product.warehouseName,
    supplierName: product.supplier?.name ?? "",
    supplierId: product.supplierId ?? undefined,
    status: product.status,
    updatedAt: product.updatedAt.toISOString(),
  };
}

const productRelations = { category: true, supplier: true } as const;

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const query = readListQuery(request, {
      statuses: ["active", "low_stock", "out_of_stock", "archived"],
      sortFields: ["name", "sku", "costPrice", "sellingPrice", "updatedAt", "onHand", "available"],
    });
    const where: Record<string, unknown> = { organizationId };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { sku: { contains: query.search, mode: "insensitive" } },
        { barcode: { contains: query.search, mode: "insensitive" } },
      ];
    }
    if (query.status && query.status !== "all") where.status = query.status;
    else where.status = { not: "archived" };

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const [totalItems, records] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: productRelations,
        orderBy: { [query.sortBy ?? "updatedAt"]: query.sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return apiSuccessResponse(request, {
      items: records.map(mapProduct),
      meta: {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
      },
    });
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const body = await parseBody(request, createProductSchema);
    const category = await prisma.category.findFirst({
      where: { id: body.categoryId, organizationId },
      select: { id: true, status: true },
    });
    if (!category) throw new ApiError(400, "Selected category does not exist.", "INVALID_CATEGORY", { categoryId: ["Invalid category"] });
    if (category.status !== "active") throw new ApiError(400, "Cannot assign a product to an inactive category.", "INACTIVE_CATEGORY", { categoryId: ["Category is inactive"] });

    if (body.barcode) {
      const duplicate = await prisma.product.findFirst({
        where: { organizationId, barcode: body.barcode },
        select: { id: true },
      });
      if (duplicate) throw new ApiError(409, "Barcode already exists.", "DUPLICATE_BARCODE", { barcode: ["Already exists"] });
    }
    const product = await prisma.product.create({
      data: {
        organizationId,
        sku: body.sku,
        barcode: body.barcode || null,
        name: body.name,
        categoryId: category.id,
        unit: body.unit,
        costPrice: body.costPrice,
        sellingPrice: body.sellingPrice,
        gstRate: body.gstRate,
        hsnCode: body.hsnCode || null,
        reorderLevel: body.reorderLevel,
        imageUrl: body.imageUrl || null,
        onHand: 0,
        reserved: 0,
        available: 0,
        status: "out_of_stock",
      },
      include: productRelations,
    });
    return apiSuccessResponse(request, mapProduct(product), 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
