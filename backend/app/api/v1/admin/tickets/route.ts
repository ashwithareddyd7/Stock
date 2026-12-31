import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requirePlatformAdmin } from "@/src/lib/phase4-admin";
import { handleApiError, apiSuccessResponse } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    await requirePlatformAdmin(request);
    const tickets = await prisma.adminTicket.findMany({
      orderBy: { createdAt: "desc" },
      include: { organization: { select: { name: true } } },
    });

    return apiSuccessResponse(
      request,
      tickets.map(({ id, ticketNo, organization, subject, priority, status }) => ({
        id,
        ticketNo,
        org: organization?.name ?? "Platform",
        subject,
        priority,
        status,
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}
