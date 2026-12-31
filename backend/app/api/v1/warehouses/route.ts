import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { parseBody, withTenant } from "@/src/lib/phase2-api";

const warehouseSchema = z.object({
  code: z.string().trim().min(1).max(40),
  name: z.string().trim().min(1).max(120),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  manager: z.string().trim().min(1).max(120),
  status: z.enum(["active", "maintenance", "inactive"]),
});

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const records = await prisma.warehouse.findMany({
      where: { organizationId },
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true, city: true, state: true, manager: true, totalSkus: true, utilizationPercent: true, status: true },
    });
    return apiSuccessResponse(request, records);
  });
}

export async function POST(request: NextRequest) {
  try {
    const organizationId = requireOrganization(await requireSession(request));
    const body = await parseBody(request, warehouseSchema);
    const warehouse = await prisma.warehouse.create({ data: { ...body, organizationId } });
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
    }, 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
