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

type RuleParams = { params: Promise<{ id: string }> };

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

export async function PATCH(request: NextRequest, { params }: RuleParams) {
  try {
    const session = await requireSession(request);
    requireRoles(session, ["owner", "admin", "platform_admin"]);
    const organizationId = requireOrganization(session);
    const { id } = await params;
    const body = await readJsonObject(request);
    if (!body || Object.keys(body).length === 0) {
      throw new ApiError(400, "A non-empty JSON object is required.", "VALIDATION_ERROR");
    }

    const data: {
      name?: string;
      trigger?: string;
      action?: string;
      status?: (typeof ruleStatuses)[number];
    } = {};
    for (const field of ["name", "trigger", "action"] as const) {
      if (field in body) {
        const value = body[field];
        if (typeof value !== "string" || !value.trim()) {
          throw new ApiError(400, `${field} must be a non-empty string.`, "VALIDATION_ERROR");
        }
        data[field] = value.trim();
      }
    }
    if ("status" in body) {
      const status = body.status;
      if (typeof status !== "string" || !ruleStatuses.includes(status as (typeof ruleStatuses)[number])) {
        throw new ApiError(400, "status must be enabled or paused.", "VALIDATION_ERROR");
      }
      data.status = status as (typeof ruleStatuses)[number];
    }
    if (Object.keys(data).length === 0) {
      throw new ApiError(400, "At least one supported field is required.", "VALIDATION_ERROR");
    }

    const result = await prisma.automationRule.updateMany({
      where: { id, organizationId },
      data,
    });
    if (result.count === 0) {
      throw new ApiError(404, "Automation rule not found.", "NOT_FOUND");
    }
    const rule = await prisma.automationRule.findFirstOrThrow({
      where: { id, organizationId },
    });
    return apiSuccessResponse(request, ruleDto(rule));
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function DELETE(request: NextRequest, { params }: RuleParams) {
  try {
    const session = await requireSession(request);
    requireRoles(session, ["owner", "admin", "platform_admin"]);
    const organizationId = requireOrganization(session);
    const { id } = await params;
    const result = await prisma.automationRule.deleteMany({
      where: { id, organizationId },
    });
    if (result.count === 0) {
      throw new ApiError(404, "Automation rule not found.", "NOT_FOUND");
    }
    return apiSuccessResponse(request, { id, deleted: true });
  } catch (error) {
    return handleApiError(request, error);
  }
}
