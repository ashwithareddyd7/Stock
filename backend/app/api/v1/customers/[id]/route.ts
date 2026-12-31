import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { noContentResponse, parseBody, requirePathId, toNumber, withTenant } from "@/src/lib/phase2-api";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  name: z.string().trim().min(1).max(160).optional(),
  city: z.string().trim().max(120).optional(),
  gstin: z.string().trim().max(30).optional(),
  creditLimit: z.number().finite().min(0).optional(),
  status: z.enum(["active", "hold", "inactive"]).optional(),
}).refine((value) => Object.keys(value).length > 0);

function mapCustomer(customer: { id: string; name: string; city: string; gstin: string; creditLimit: { toNumber(): number }; status: string }) {
  return { id: customer.id, name: customer.name, city: customer.city, gstin: customer.gstin, creditLimit: toNumber(customer.creditLimit), status: customer.status };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const body = await parseBody(request, updateSchema);
    const exists = await prisma.customer.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Customer not found.", "NOT_FOUND");
    return apiSuccessResponse(request, mapCustomer(await prisma.customer.update({ where: { id }, data: body })));
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return withTenant(request, async (organizationId) => {
    const id = requirePathId((await context.params).id);
    const exists = await prisma.customer.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Customer not found.", "NOT_FOUND");
    await prisma.customer.delete({ where: { id } });
    return noContentResponse(request);
  });
}
