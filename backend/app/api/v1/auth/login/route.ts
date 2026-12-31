

import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import { SignJWT } from "jose";
import prisma from "@/src/lib/prisma";
import { SESSION_COOKIE_NAME, getJwtSecret } from "@/src/lib/auth/session";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";
import { apiErrorResponse, readJsonObject } from "@/src/lib/http/api-response";

export async function OPTIONS(request: NextRequest) {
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
    const password = typeof body.password === "string" ? body.password : "";
    const rememberMe = body.rememberMe;

    if (rememberMe !== undefined && typeof rememberMe !== "boolean") {
      return apiErrorResponse(
        request,
        400,
        "Remember me must be a boolean.",
        "VALIDATION_ERROR"
      );
    }

    if (!email || !password) {
      return apiErrorResponse(
        request,
        400,
        "Email and password are required.",
        "VALIDATION_ERROR"
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        organization: true,
      },
    });

    if (!user || !(await argon2.verify(user.passwordHash, password))) {
      return apiErrorResponse(
        request,
        401,
        "Invalid email or password.",
        "INVALID_CREDENTIALS"
      );
    }

    const sessionDays = rememberMe === true ? 30 : 7;
    const sessionSeconds = sessionDays * 24 * 60 * 60;
    const token = await new SignJWT({
      userId: user.id,
      role: user.role,
      organizationId: user.organizationId,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime(`${sessionDays}d`)
      .setSubject(user.id)
      .sign(getJwtSecret());

    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        data: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
          organizationName: user.organization?.name ?? null,
        },
      },
      { headers }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: sessionSeconds,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);

    return apiErrorResponse(
      request,
      500,
      "Unable to login. Please try again.",
      "INTERNAL_ERROR"
    );
  }
}
