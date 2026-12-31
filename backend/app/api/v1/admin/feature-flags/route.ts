import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { requirePlatformAdmin } from "@/src/lib/phase4-admin";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    await requirePlatformAdmin(request);
    const flags = await prisma.adminFeatureFlag.findMany({
      orderBy: { key: "asc" },
    });

    return apiSuccessResponse(
      request,
      flags.map(({ key, description, rollout, enabled }) => ({
        key,
        description,
        rollout,
        enabled,
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requirePlatformAdmin(request);
    const body = await readJsonObject(request);
    if (
      !body ||
      typeof body.key !== "string" ||
      !body.key.trim() ||
      typeof body.enabled !== "boolean"
    ) {
      throw new ApiError(
        400,
        "A feature flag key and boolean enabled value are required.",
        "VALIDATION_ERROR"
      );
    }

    const updated = await prisma.adminFeatureFlag.update({
      where: { key: body.key.trim() },
      data: { enabled: body.enabled },
    });

    return apiSuccessResponse(request, {
      key: updated.key,
      description: updated.description,
      rollout: updated.rollout,
      enabled: updated.enabled,
    });
  } catch (error) {
    return handleApiError(request, error);
  }
}
