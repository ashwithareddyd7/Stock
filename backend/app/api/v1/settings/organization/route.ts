import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { requireOrganization, requireRoles, requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";

const ORGANIZATION_EDIT_ROLES = ["owner", "admin"] as const;

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const organization = await prisma.organization.findFirst({
      where: { id: organizationId },
      select: { name: true, gstin: true, currency: true },
    });

    if (!organization) {
      throw new ApiError(404, "Organization not found.", "NOT_FOUND");
    }

    return apiSuccessResponse(request, organization);
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    requireRoles(session, ORGANIZATION_EDIT_ROLES);

    const body = await readJsonObject(request);
    if (!body) {
      throw new ApiError(400, "Request body must be a valid JSON object.", "INVALID_JSON");
    }

    const data: { name?: string; gstin?: string; currency?: string } = {};
    if ("name" in body) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        throw new ApiError(400, "name must be a non-empty string.", "VALIDATION_ERROR");
      }
      data.name = body.name.trim();
    }
    if ("gstin" in body) {
      if (typeof body.gstin !== "string") {
        throw new ApiError(400, "gstin must be a string.", "VALIDATION_ERROR");
      }
      data.gstin = body.gstin.trim();
    }
    if ("currency" in body) {
      if (typeof body.currency !== "string" || !body.currency.trim()) {
        throw new ApiError(400, "currency must be a non-empty string.", "VALIDATION_ERROR");
      }
      data.currency = body.currency.trim().toUpperCase();
    }
    if (Object.keys(data).length === 0) {
      throw new ApiError(400, "At least one supported setting is required.", "VALIDATION_ERROR");
    }

    const organization = await prisma.organization.update({
      where: { id: organizationId },
      data,
      select: { name: true, gstin: true, currency: true },
    });

    return apiSuccessResponse(request, organization);
  } catch (error) {
    return handleApiError(request, error);
  }
}
