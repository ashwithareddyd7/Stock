import { NextResponse } from "next/server";
import { corsHeaders } from "./cors";

export function apiErrorResponse(
  request: Request,
  status: number,
  message: string,
  code: string
) {
  return NextResponse.json(
    { status, message, code },
    {
      status,
      headers: corsHeaders(request.headers.get("origin")),
    }
  );
}

export async function readJsonObject(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }

    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}
