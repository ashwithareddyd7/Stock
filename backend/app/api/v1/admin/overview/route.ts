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
    const [activeOrganizations, totalUsers, subscriptions, openTickets] =
      await Promise.all([
        prisma.organization.count({ where: { status: "active" } }),
        prisma.user.count(),
        prisma.adminSubscription.aggregate({
          where: { status: "active" },
          _sum: { amount: true },
        }),
        prisma.adminTicket.count({ where: { status: { not: "resolved" } } }),
      ]);

    return apiSuccessResponse(request, {
      activeOrganizations,
      totalUsers,
      mrr: subscriptions._sum.amount?.toNumber() ?? 0,
      openTickets,
    });
  } catch (error) {
    return handleApiError(request, error);
  }
}
