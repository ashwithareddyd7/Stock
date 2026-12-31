import { z } from "zod";
import type { NextRequest } from "next/server";
import { requireOrganization, requireSession } from "@/src/lib/auth/session";
import {
  ApiError,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { corsHeaders } from "@/src/lib/http/cors";

export async function withTenant(
  request: NextRequest,
  handler: (organizationId: string) => Promise<Response>
) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    return await handler(organizationId);
  } catch (error) {
    return handleApiError(request, error);
  }
}

export function badRequest(
  message: string,
  details?: Record<string, string[]>
): never {
  throw new ApiError(400, message, "VALIDATION_ERROR", details);
}

export async function parseBody<T extends z.ZodType>(
  request: NextRequest,
  schema: T
): Promise<z.infer<T>> {
  const body = await readJsonObject(request);
  if (!body) {
    throw new ApiError(400, "Request body must be a valid JSON object.", "INVALID_JSON");
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const field = issue.path.length ? issue.path.join(".") : "body";
      (details[field] ??= []).push(issue.message);
    }
    throw new ApiError(400, "Validation failed.", "VALIDATION_ERROR", details);
  }
  return result.data;
}

export interface ListQuery {
  page?: number;
  pageSize?: number;
  search: string;
  status?: string;
  sortBy?: string;
  sortOrder: "asc" | "desc";
}

export function readListQuery(
  request: NextRequest,
  options: { statuses?: readonly string[]; sortFields?: readonly string[] } = {}
): ListQuery {
  const params = request.nextUrl.searchParams;
  const query: ListQuery = {
    search: params.get("search")?.trim() ?? "",
    sortOrder: "asc",
  };

  for (const key of ["page", "pageSize"] as const) {
    const raw = params.get(key);
    if (raw === null) continue;
    if (!/^\d+$/.test(raw)) badRequest(`${key} must be a positive integer.`, { [key]: ["Invalid value"] });
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value < 1 || (key === "pageSize" && value > 100)) {
      badRequest(`${key} is outside the allowed range.`, { [key]: ["Invalid value"] });
    }
    query[key] = value;
  }

  const status = params.get("status")?.trim();
  if (status) {
    if (options.statuses && status !== "all" && !options.statuses.includes(status)) {
      badRequest("status is not supported.", { status: ["Invalid value"] });
    }
    query.status = status;
  }

  const sortBy = params.get("sortBy")?.trim();
  if (sortBy) {
    if (options.sortFields && !options.sortFields.includes(sortBy)) {
      badRequest("sortBy is not supported.", { sortBy: ["Invalid value"] });
    }
    query.sortBy = sortBy;
  }

  const sortOrder = params.get("sortOrder")?.trim();
  if (sortOrder) {
    if (sortOrder !== "asc" && sortOrder !== "desc") {
      badRequest("sortOrder must be asc or desc.", { sortOrder: ["Invalid value"] });
    }
    query.sortOrder = sortOrder;
  }
  if (query.search.length > 200) {
    badRequest("search must be at most 200 characters.", { search: ["Too long"] });
  }
  return query;
}

export function requirePathId(id: string): string {
  const value = id.trim();
  if (!value || value.length > 200) {
    badRequest("A valid record ID is required.", { id: ["Invalid ID"] });
  }
  return value;
}

export function noContentResponse(request: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(request.headers.get("origin")),
  });
}

export function csvResponse(request: NextRequest, filename: string, rows: unknown[][]) {
  const csvEscape = (value: unknown) => {
    const text = value instanceof Date ? value.toISOString() : String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };
  const content = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
  const headers = corsHeaders(request.headers.get("origin"));
  headers.set("Content-Type", "text/csv; charset=utf-8");
  headers.set("Content-Disposition", `attachment; filename="${filename}"`);
  headers.set("Cache-Control", "no-store");
  return new Response(`\uFEFF${content}`, { headers });
}

export function toNumber(value: { toNumber(): number } | number | null | undefined): number {
  if (value == null) return 0;
  return typeof value === "number" ? value : value.toNumber();
}

export function isoDate(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}
