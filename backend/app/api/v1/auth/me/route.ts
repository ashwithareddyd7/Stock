import { NextRequest, NextResponse } from "next/server";
import { errors as joseErrors, jwtVerify } from "jose";
import prisma from "@/src/lib/prisma";
import { SESSION_COOKIE_NAME, getJwtSecret } from "@/src/lib/auth/session";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";
import { apiErrorResponse } from "@/src/lib/http/api-response";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  const headers = corsHeaders(request.headers.get("origin"));

  try {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      return apiErrorResponse(
        request,
        401,
        "Not authenticated.",
        "UNAUTHENTICATED"
      );
    }

    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    if (!payload.sub) {
      return apiErrorResponse(
        request,
        401,
        "Invalid session.",
        "INVALID_SESSION"
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        organizationId: true,
        organization: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return apiErrorResponse(
        request,
        401,
        "User not found.",
        "INVALID_SESSION"
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        organizationName: user.organization?.name ?? null,
      },
    }, { headers });
  } catch (error) {
    if (error instanceof joseErrors.JOSEError) {
      return apiErrorResponse(
        request,
        401,
        "Invalid or expired session.",
        "INVALID_SESSION"
      );
    }

    console.error("Session lookup error:", error);

    return apiErrorResponse(
      request,
      500,
      "Unable to verify session.",
      "INTERNAL_ERROR"
    );
  }
}