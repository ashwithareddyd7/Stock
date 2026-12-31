import { NextRequest, NextResponse } from "next/server";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";
import { SESSION_COOKIE_NAME } from "@/src/lib/auth/session";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest) {
  const headers = corsHeaders(request.headers.get("origin"));
  const response = new NextResponse(null, {
    status: 204,
    headers,
  });

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}