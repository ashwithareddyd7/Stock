import { NextRequest } from "next/server";
import type { OrganizationRole } from "@prisma/client";
import crypto from "crypto";
import prisma from "@/src/lib/prisma";
import { sendOrganizationInviteEmail } from "@/src/lib/email/mailer";
import {
  ApiError,
  apiSuccessResponse,
  handleApiError,
  readJsonObject,
} from "@/src/lib/http/api-response";
import { requireOrganization, requireRoles, requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";

const INVITE_MANAGEMENT_ROLES = ["owner", "admin"] as const;

function isOrganizationRole(role: unknown): role is OrganizationRole {
  return (
    role === "owner" ||
    role === "admin" ||
    role === "manager" ||
    role === "staff"
  );
}

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    requireRoles(session, INVITE_MANAGEMENT_ROLES);

    const invitations = await prisma.organizationInvite.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        expiresAt: true,
      },
    });

    return apiSuccessResponse(
      request,
      invitations.map((invitation) => ({
        ...invitation,
        status:
          invitation.status === "pending" && invitation.expiresAt <= new Date()
            ? "expired"
            : invitation.status,
        createdAt: invitation.createdAt.toISOString(),
        expiresAt: invitation.expiresAt.toISOString(),
      }))
    );
  } catch (error) {
    return handleApiError(request, error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireSession(request);
    const organizationId = requireOrganization(session);
    requireRoles(session, INVITE_MANAGEMENT_ROLES);

    const body = await readJsonObject(request);
    if (!body) {
      throw new ApiError(400, "Request body must be a valid JSON object.", "INVALID_JSON");
    }

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !isOrganizationRole(body.role)) {
      throw new ApiError(
        400,
        "A valid email and organization role are required.",
        "VALIDATION_ERROR"
      );
    }
    if (body.role === "owner" && session.role !== "owner") {
      throw new ApiError(
        403,
        "Only an owner can invite another owner.",
        "FORBIDDEN"
      );
    }

    const existingInvite = await prisma.organizationInvite.findFirst({
      where: {
        organizationId,
        email,
        status: "pending",
        expiresAt: { gt: new Date() },
      },
      select: { id: true },
    });
    if (existingInvite) {
      throw new ApiError(
        409,
        "A pending invitation already exists for this email.",
        "INVITE_CONFLICT"
      );
    }

    const organization = await prisma.organization.findFirst({
      where: { id: organizationId },
      select: { name: true },
    });
    if (!organization) {
      throw new ApiError(404, "Organization not found.", "NOT_FOUND");
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const invitation = await prisma.organizationInvite.create({
      data: {
        organizationId,
        email,
        role: body.role,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      select: { id: true },
    });

    const inviteUrl = new URL(
      "/accept-invite",
      process.env.FRONTEND_URL || "http://localhost:3001"
    );
    inviteUrl.searchParams.set("token", token);

    try {
      await sendOrganizationInviteEmail(email, organization.name, inviteUrl.toString());
    } catch (error) {
      await prisma.organizationInvite.delete({ where: { id: invitation.id } });
      throw error;
    }

    return apiSuccessResponse(request, { message: "Invitation sent." }, 201);
  } catch (error) {
    return handleApiError(request, error);
  }
}
