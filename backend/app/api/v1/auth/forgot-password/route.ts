import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import crypto from "crypto";
import { sendPasswordResetEmail } from "@/src/lib/email/mailer";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = body.email?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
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

      const resetUrl = `http://localhost:3000/reset-password?token=${token}`;

      await sendPasswordResetEmail(user.email, resetUrl);
    }

    return NextResponse.json({
      success: true,
      message:
        "If an account exists with this email, password reset instructions will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process request." },
      { status: 500 }
    );
  }
}
