import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { parseBody, readListQuery, withTenant } from "@/src/lib/phase2-api";

const supplierSchema = z.object({
  name: z.string().trim().min(1).max(160),
  contact: z.string().trim().max(120),
  email: z.string().trim().email().max(254),
  gstin: z.string().trim().max(30),
  leadTime: z.string().trim().max(80),
  status: z.enum(["active", "review", "inactive"]),
});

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

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const query = readListQuery(request, {
      statuses: ["active", "review", "inactive"],
      sortFields: ["name", "email", "leadTime", "status"],
    });
    const where: Record<string, unknown> = { organizationId };
    if (query.status && query.status !== "all") where.status = query.status;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { contact: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
        { gstin: { contains: query.search, mode: "insensitive" } },
      ];
    }
    const records = await prisma.supplier.findMany({
      where,
      orderBy: { [query.sortBy ?? "name"]: query.sortOrder },
      ...(query.page || query.pageSize
        ? { skip: ((query.page ?? 1) - 1) * (query.pageSize ?? 100), take: query.pageSize ?? 100 }
        : {}),
    });
    return apiSuccessResponse(request, records.map(mapSupplier));
  });
}

export async function POST(request: NextRequest) {
  try {
    const organizationId = requireOrganization(await requireSession(request));
    const body = await parseBody(request, supplierSchema);
    const supplier = await prisma.supplier.create({ data: { ...body, organizationId } });
    return apiSuccessResponse(request, mapSupplier(supplier), 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
