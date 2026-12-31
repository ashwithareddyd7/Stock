import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { withTenant } from "@/src/lib/phase2-api";
import { mapProduct } from "../route";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const code = request.nextUrl.searchParams.get("code")?.trim();
    if (!code || code.length > 200) {
      throw new ApiError(400, "A valid product code is required.", "VALIDATION_ERROR", { code: ["Required"] });
    }
    const product = await prisma.product.findFirst({
      where: {
        organizationId,
        status: { not: "archived" },
        OR: [
          { sku: { equals: code, mode: "insensitive" } },
          { barcode: { equals: code, mode: "insensitive" } },
        ],
      },
      include: { category: true, supplier: true },
    });
    return apiSuccessResponse(request, product ? mapProduct(product) : null);
  });
}
