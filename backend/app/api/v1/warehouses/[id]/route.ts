import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { noContentResponse, parseBody, requirePathId, withTenant } from "@/src/lib/phase2-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  code: z.string().trim().min(1).max(40).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  city: z.string().trim().max(120).optional(),
  state: z.string().trim().max(120).optional(),
  manager: z.string().trim().max(120).optional(),
  status: z.enum(["active", "maintenance", "inactive"]).optional(),
}).refine((value) => Object.keys(value).length > 0);

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const body = await parseBody(request, updateSchema);
    const exists = await prisma.warehouse.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Warehouse not found.", "NOT_FOUND");
    const warehouse = await prisma.warehouse.update({ where: { id }, data: body });
    return apiSuccessResponse(request, {
      id: warehouse.id,
      code: warehouse.code,
      name: warehouse.name,
      city: warehouse.city,
      state: warehouse.state,
      manager: warehouse.manager,
      totalSkus: warehouse.totalSkus,
      utilizationPercent: warehouse.utilizationPercent,
      status: warehouse.status,
    });
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const exists = await prisma.warehouse.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Warehouse not found.", "NOT_FOUND");
    await prisma.warehouse.delete({ where: { id } });
    return noContentResponse(request);
  });
}
