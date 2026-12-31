
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import argon2 from "argon2";
import crypto from "crypto";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";
import { apiErrorResponse, readJsonObject } from "@/src/lib/http/api-response";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  const headers = corsHeaders(request.headers.get("origin"));

  try {
    const body = await readJsonObject(request);

    if (!body) {
      return apiErrorResponse(
        request,
        400,
        "Request body must be a valid JSON object.",
        "INVALID_JSON"
      );
    }

    const token = typeof body.token === "string" ? body.token : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword : "";

    if (!token || !newPassword) {
      return apiErrorResponse(
        request,
        400,
        "Token and new password are required.",
        "VALIDATION_ERROR"
      );
    }

    if (newPassword.length < 8) {
      return apiErrorResponse(
        request,
        400,
        "Password must be at least 8 characters.",
        "VALIDATION_ERROR"
      );
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (
      !resetToken ||
      resetToken.used ||
      resetToken.expiresAt < new Date()
    ) {
      return apiErrorResponse(
        request,
        400,
        "Invalid or expired reset token.",
        "INVALID_RESET_TOKEN"
      );
    }

    const passwordHash = await argon2.hash(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { used: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully.",
      data: {
        message: "Password has been reset successfully.",
      },
    }, { headers });
  } catch (error) {
    console.error("Reset password error:", error);

    return apiErrorResponse(
      request,
      500,
      "Unable to reset password.",
      "INTERNAL_ERROR"
    );
  }
}
