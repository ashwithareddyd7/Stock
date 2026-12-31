import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requirePlatformAdmin } from "@/src/lib/phase4-admin";
import { handleApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    await requirePlatformAdmin(request);
    const organizations = await prisma.organization.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { users: true, warehouses: true } } },
    });

    return apiSuccessResponse(
      request,
      organizations.map(({ id, name, plan, status, _count }) => ({
        id,
        name,
        plan,
        seats: _count.users,
        warehouses: _count.warehouses,
        status,
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}
