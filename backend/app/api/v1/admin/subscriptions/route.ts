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
    const subscriptions = await prisma.adminSubscription.findMany({
      orderBy: { renewsAt: "asc" },
      include: { organization: { select: { name: true } } },
    });

    return apiSuccessResponse(
      request,
      subscriptions.map(({ id, organization, plan, amount, renewsAt, status }) => ({
        id,
        org: organization.name,
        plan,
        amount: amount.toNumber(),
        renewsAt: renewsAt.toISOString(),
        status,
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}
