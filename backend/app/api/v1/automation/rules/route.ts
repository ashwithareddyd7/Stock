import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";
import {
  requireOrganization,
  requireRoles,
  requireSession,
} from "@/src/lib/auth/session";

const ruleStatuses = ["enabled", "paused"] as const;

function requiredText(body: Record<string, unknown>, key: string) {
  const value = body[key];
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, `${key} must be a non-empty string.`, "VALIDATION_ERROR");
  }
  return value.trim();
}

function ruleDto(rule: {
  id: string;
  name: string;
  trigger: string;
  action: string;
  status: string;
}) {
  return {
    id: rule.id,
    name: rule.name,
    trigger: rule.trigger,
    action: rule.action,
    status: rule.status,
  };
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    const rules = await prisma.automationRule.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
    });
    return apiSuccessResponse(request, rules.map(ruleDto));
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    requireRoles(session, ["owner", "admin", "platform_admin"]);
    const organizationId = requireOrganization(session);
    const body = await readJsonObject(request);
    if (!body) {
      throw new ApiError(400, "A JSON object is required.", "VALIDATION_ERROR");
    }
    const status = body.status;
    if (typeof status !== "string" || !ruleStatuses.includes(status as (typeof ruleStatuses)[number])) {
      throw new ApiError(400, "status must be enabled or paused.", "VALIDATION_ERROR");
    }

    const rule = await prisma.automationRule.create({
      data: {
        organizationId,
        name: requiredText(body, "name"),
        trigger: requiredText(body, "trigger"),
        action: requiredText(body, "action"),
        status: status as (typeof ruleStatuses)[number],
      },
    });
    return apiSuccessResponse(request, ruleDto(rule), 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
