import { NextRequest } from "next/server";
import argon2 from "argon2";
import crypto from "crypto";
import prisma from "@/src/lib/prisma";
import { ApiError, apiSuccessResponse, handleApiError, readJsonObject } from "@/src/lib/http/api-response";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  try {
    const body = await readJsonObject(request);
    if (!body) {
      throw new ApiError(400, "Request body must be a valid JSON object.", "INVALID_JSON");
    }

    const token = typeof body.token === "string" ? body.token.trim() : "";
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!token || fullName.length < 2 || password.length < 8) {
      throw new ApiError(
        400,
        "A valid token, full name, and password of at least 8 characters are required.",
        "VALIDATION_ERROR"
      );
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const invitation = await prisma.organizationInvite.findUnique({
      where: { tokenHash },
    });

    if (
      !invitation ||
      invitation.status !== "pending" ||
      invitation.expiresAt <= new Date()
    ) {
      throw new ApiError(400, "Invitation is invalid or expired.", "INVALID_INVITE");
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: invitation.email },
      select: { id: true },
    });
    if (existingUser) {
      throw new ApiError(
        409,
        "An account with this email already exists.",
        "EMAIL_ALREADY_REGISTERED"
      );
    }

    const passwordHash = await argon2.hash(password);
    const now = new Date();

    await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.organizationInvite.updateMany({
        where: {
          id: invitation.id,
          status: "pending",
          expiresAt: { gt: now },
        },
        data: { status: "accepted" },
      });

      if (claimed.count !== 1) {
        throw new ApiError(409, "Invitation has already been accepted.", "INVITE_CONFLICT");
      }

      const user = await transaction.user.create({
        data: {
          fullName,
          email: invitation.email,
          passwordHash,
          role: invitation.role,
          organizationId: invitation.organizationId,
        },
      });

      await transaction.organizationMembership.create({
        data: {
          organizationId: invitation.organizationId,
          userId: user.id,
          role: invitation.role,
        },
      });
    });

    return apiSuccessResponse(request, {
      message: "Invitation accepted successfully.",
    });
  } catch (error) {
    return handleApiError(request, error);
  }
}
