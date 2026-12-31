import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { requireOrganization, requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const notifications = await prisma.notification.findMany({
      where: {
        organizationId,
        OR: [{ userId: null }, { userId: session.user.id }],
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        title: true,
        description: true,
        href: true,
        type: true,
        read: true,
      },
    });

    return apiSuccessResponse(request, notifications);
  } catch (error) {
    return handleApiError(request, error);
  }
}
