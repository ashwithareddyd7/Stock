import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
} from "@/src/lib/http/api-response";
import { requireOrganization, requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const notification = await prisma.notification.findFirst({
      where: {
        id,
        organizationId,
        OR: [{ userId: null }, { userId: session.user.id }],
      },
      select: { id: true },
    });
    if (!notification) {
      throw new ApiError(404, "Notification not found.", "NOT_FOUND");
    }

    const updated = await prisma.notification.update({
      where: { id: notification.id },
      data: { read: true },
      select: {
        id: true,
        title: true,
        description: true,
        href: true,
        type: true,
        read: true,
      },
    });

    return apiSuccessResponse(request, updated);
  } catch (error) {
    return handleApiError(request, error);
  }
}
