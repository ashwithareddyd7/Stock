import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import {
  apiSuccessResponse,
  ApiError,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import {
  createOrganizationSessionToken,
  requireSession,
  setSessionCookie,
} from "@/src/lib/auth/session";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const body = await readJsonObject(request);
    if (!body) {
      throw new ApiError(400, "Request body must be a valid JSON object.", "INVALID_JSON");
    }

    const organizationId =
      typeof body.organizationId === "string" ? body.organizationId.trim() : "";
    if (!organizationId) {
      throw new ApiError(400, "organizationId is required.", "VALIDATION_ERROR");
    }

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: session.user.id,
        },
      },
      select: { organizationId: true },
    });
    if (
      !membership &&
      session.user.organizationId !== organizationId
    ) {
      throw new ApiError(
        403,
        "You are not a member of this organization.",
        "ORGANIZATION_FORBIDDEN"
      );
    }

    const organization = await prisma.organization.findFirst({
      where: { id: organizationId },
      select: { id: true },
    });
    if (!organization) {
      throw new ApiError(404, "Organization not found.", "NOT_FOUND");
    }

    const { token, maxAge } = await createOrganizationSessionToken(
      session,
      organizationId
    );
    const response = apiSuccessResponse(request, {
      activeOrganizationId: organizationId,
    });
    setSessionCookie(response, token, maxAge);
    return response;
  } catch (error) {
    return handleApiError(request, error);
  }
}
