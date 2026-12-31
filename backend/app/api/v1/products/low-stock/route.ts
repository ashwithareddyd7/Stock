import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { withTenant } from "@/src/lib/phase2-api";
import { mapProduct } from "../route";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const products = await prisma.product.findMany({
      where: {
        organizationId,
        status: { not: "archived" },
        OR: [
          { status: "low_stock" },
          { status: "out_of_stock" },
          { reorderLevel: { gt: 0 } },
        ],
      },
      include: { category: true, supplier: true },
      orderBy: [{ status: "asc" }, { name: "asc" }],
    });
    return apiSuccessResponse(
      request,
      products
        .filter(
          (product) =>
            product.status === "low_stock" ||
            product.status === "out_of_stock" ||
            (product.reorderLevel > 0 && product.available <= product.reorderLevel)
        )
        .map(mapProduct)
    );
  });
}
