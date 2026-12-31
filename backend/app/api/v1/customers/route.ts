import { z } from "zod";
import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requireSession, requireOrganization } from "@/src/lib/auth/session";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import { parseBody, readListQuery, toNumber, withTenant } from "@/src/lib/phase2-api";

const customerSchema = z.object({
  name: z.string().trim().min(1).max(160),
  city: z.string().trim().max(120),
  gstin: z.string().trim().max(30),
  creditLimit: z.number().finite().min(0),
  status: z.enum(["active", "hold", "inactive"]),
});

function mapCustomer(customer: { id: string; name: string; city: string; gstin: string; creditLimit: { toNumber(): number }; status: string }) {
  return { id: customer.id, name: customer.name, city: customer.city, gstin: customer.gstin, creditLimit: toNumber(customer.creditLimit), status: customer.status };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return withTenant(request, async (organizationId) => {
    const query = readListQuery(request, {
      statuses: ["active", "hold", "inactive"],
      sortFields: ["name", "city", "creditLimit", "status"],
    });
    const where: Record<string, unknown> = { organizationId };
    if (query.status && query.status !== "all") where.status = query.status;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { city: { contains: query.search, mode: "insensitive" } },
        { gstin: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
      ];
    }
    const records = await prisma.customer.findMany({
      where,
      orderBy: { [query.sortBy ?? "name"]: query.sortOrder },
      ...(query.page || query.pageSize
        ? { skip: ((query.page ?? 1) - 1) * (query.pageSize ?? 100), take: query.pageSize ?? 100 }
        : {}),
    });
    return apiSuccessResponse(request, records.map(mapCustomer));
  });
}

export async function POST(request: NextRequest) {
  try {
    const organizationId = requireOrganization(await requireSession(request));
    const body = await parseBody(request, customerSchema);
    const customer = await prisma.customer.create({ data: { ...body, organizationId } });
    return apiSuccessResponse(request, mapCustomer(customer), 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
