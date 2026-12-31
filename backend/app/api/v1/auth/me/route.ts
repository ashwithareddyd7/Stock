import { NextRequest } from "next/server";
import { requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import prisma from "@/src/lib/prisma";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const { user } = session;
    const organization = session.organizationId
      ? await prisma.organization.findUnique({
          where: { id: session.organizationId },
          select: { name: true },
        })
      : null;

    return apiSuccessResponse(request, {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: session.role,
      organizationId: session.organizationId,
      organizationName: organization?.name ?? null,
    });
  } catch (error) {
    return handleApiError(request, error);
  }
}