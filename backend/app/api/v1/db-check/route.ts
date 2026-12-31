import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../src/lib/prisma";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  const headers = corsHeaders(request.headers.get("origin"));

  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      success: true,
      message: "PostgreSQL database connected successfully",
    }, { headers });
  } catch (error) {
    console.error("Database connection failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500, headers }
    );
  }
}
