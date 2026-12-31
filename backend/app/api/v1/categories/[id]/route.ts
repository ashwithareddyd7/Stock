import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { noContentResponse, parseBody, requirePathId } from "@/src/lib/phase2-api";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";

type RouteContext = { params: Promise<{ id: string }> };
const updateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  code: z.string().trim().min(1).max(40).optional(),
  description: z.string().trim().max(500).optional(),
  status: z.enum(["active", "inactive"]).optional(),
}).refine((value) => Object.keys(value).length > 0);

function mapCategory(category: { id: string; name: string; code: string; description: string; status: string; _count: { products: number } }) {
  return { id: category.id, name: category.name, code: category.code, description: category.description, productCount: category._count.products, status: category.status };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const id = requirePathId((await context.params).id);
    const body = await parseBody(request, updateSchema);
    const exists = await prisma.category.findFirst({ where: { id, organizationId }, select: { id: true } });
    if (!exists) throw new ApiError(404, "Category not found.", "NOT_FOUND");
    const updated = await prisma.category.update({
      where: { id },
      data: { ...body, ...(body.code ? { code: body.code.toUpperCase() } : {}) },
      include: { _count: { select: { products: true } } },
    });
    return apiSuccessResponse(request, mapCategory(updated));
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const id = requirePathId((await context.params).id);
    const category = await prisma.category.findFirst({
      where: { id, organizationId },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new ApiError(404, "Category not found.", "NOT_FOUND");
    if (category._count.products > 0) {
      throw new ApiError(409, "Cannot delete a category assigned to products.", "CATEGORY_IN_USE");
    }
    await prisma.category.delete({ where: { id } });
    return noContentResponse(request);
  } catch (error) {
    return handleApiError(request, error);
  }
}
