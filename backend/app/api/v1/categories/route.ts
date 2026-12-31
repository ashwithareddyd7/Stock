import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { parseBody, withTenant } from "@/src/lib/phase2-api";

const categorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(1).max(40),
  description: z.string().trim().max(500),
  status: z.enum(["active", "inactive"]),
});
function mapCategory(category: { id: string; name: string; code: string; description: string; status: string; _count: { products: number } }) {
  return { id: category.id, name: category.name, code: category.code, description: category.description, productCount: category._count.products, status: category.status };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const categories = await prisma.category.findMany({
      where: { organizationId },
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
    return apiSuccessResponse(request, categories.map(mapCategory));
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const body = await parseBody(request, categorySchema);
    const category = await prisma.category.create({
      data: { ...body, code: body.code.toUpperCase(), organizationId },
      include: { _count: { select: { products: true } } },
    });
    return apiSuccessResponse(request, mapCategory(category), 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
