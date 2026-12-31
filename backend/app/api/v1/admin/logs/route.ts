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
    const logs = await prisma.adminLogEntry.findMany({
      orderBy: { timestamp: "desc" },
    });

    return apiSuccessResponse(
      request,
      logs.map(({ id, event, actor, target, severity, timestamp }) => ({
        id,
        event,
        actor,
        target,
        severity,
        timestamp: timestamp.toISOString(),
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}
