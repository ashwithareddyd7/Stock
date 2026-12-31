import { NextRequest, NextResponse } from "next/server";
import argon2 from "argon2";
import prisma from "@/src/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const fullName = body.fullName?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const organizationName = body.organizationName?.trim();

    if (!fullName || !email || !password || !organizationName) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Full name, email, password, and organization name are required.",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 8 characters long.",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await argon2.hash(password);

    const user = await prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          name: organizationName,
        },
      });

      return tx.user.create({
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
    });

    return NextResponse.json(
      {
        success: true,
        message: "Account registered successfully.",
        data: user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to register account. Please try again.",
      },
      { status: 500 }
    );
  }
}