import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import prisma from "@/src/lib/prisma";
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

    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const organizationName =
      typeof body.organizationName === "string"
        ? body.organizationName.trim()
        : "";

    if (!fullName || !email || !password || !organizationName) {
      return apiErrorResponse(
        request,
        400,
        "Full name, email, password, and organization name are required.",
        "VALIDATION_ERROR"
      );
    }

    if (password.length < 8) {
      return apiErrorResponse(
        request,
        400,
        "Password must be at least 8 characters long.",
        "VALIDATION_ERROR"
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return apiErrorResponse(
        request,
        400,
        "Please enter a valid email address.",
        "VALIDATION_ERROR"
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return apiErrorResponse(
        request,
        409,
        "An account with this email already exists.",
        "EMAIL_ALREADY_REGISTERED"
      );
    }

    const passwordHash = await argon2.hash(password);

    await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: organizationName,
        },
      });

      const user = await tx.user.create({
        data: {
          fullName,
          email,
          passwordHash,
          role: "owner",
          organizationId: organization.id,
        },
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
          createdAt: true,
        },
      });

      await tx.organizationMembership.create({
        data: {
          organizationId: organization.id,
          userId: user.id,
          role: "owner",
        },
      });
    });

    return NextResponse.json(
      {
        success: true,
        message: "Account registered successfully.",
        data: {
          message: "Account registered successfully.",
        },
      },
      { status: 201, headers }
    );
  } catch (error) {
    console.error("Registration error:", error);

    return apiErrorResponse(
      request,
      500,
      "Unable to register account. Please try again.",
      "INTERNAL_ERROR"
    );
  }
}