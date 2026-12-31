import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { noContentResponse, parseBody, requirePathId, withTenant } from "@/src/lib/phase2-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  contact: z.string().trim().max(120).optional(),
  email: z.string().trim().email().max(254).optional(),
  gstin: z.string().trim().max(30).optional(),
  leadTime: z.string().trim().max(80).optional(),
  status: z.enum(["active", "review", "inactive"]).optional(),
}).refine((value) => Object.keys(value).length > 0);

function mapSupplier(supplier: { id: string; name: string; contact: string; email: string; gstin: string; leadTime: string; status: string }) {
  return {
    id: supplier.id,
    name: supplier.name,
    contact: supplier.contact,
    email: supplier.email,
    gstin: supplier.gstin,
    leadTime: supplier.leadTime,
    status: supplier.status,
  };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const body = await parseBody(request, updateSchema);
    const exists = await prisma.supplier.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Supplier not found.", "NOT_FOUND");
    return apiSuccessResponse(request, mapSupplier(await prisma.supplier.update({ where: { id }, data: body })));
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const exists = await prisma.supplier.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Supplier not found.", "NOT_FOUND");
    await prisma.supplier.delete({ where: { id } });
    return noContentResponse(request);
  });
}
