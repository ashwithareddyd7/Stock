import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import crypto from "crypto";
import { sendPasswordResetEmail } from "@/src/lib/email/mailer";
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

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return apiErrorResponse(
        request,
        400,
        "Email is required.",
        "VALIDATION_ERROR"
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");

      const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      });

      const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3001").replace(/\/$/, "");
      const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

      await sendPasswordResetEmail(user.email, resetUrl);
    }

    const message =
      "If an account exists with this email, password reset instructions will be sent.";

    return NextResponse.json({
      success: true,
      message,
      data: { message },
    }, { headers });
  } catch (error) {
    console.error("Forgot password error:", error);

    return apiErrorResponse(
      request,
      500,
      "Unable to process request.",
      "INTERNAL_ERROR"
    );
  }
}
