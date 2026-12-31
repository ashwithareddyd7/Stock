import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { corsHeaders } from "./cors";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
    readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function apiSuccessResponse(
  request: Request,
  data: unknown,
  status = 200,
  message?: string
) {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message ? { message } : {}),
    },
    {
      status,
      headers: corsHeaders(request.headers.get("origin")),
    }
  );
}

export function apiErrorResponse(
  request: Request,
  status: number,
  message: string,
  code?: string,
  details?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      status,
      message,
      ...(code ? { code } : {}),
      ...(details ? { details } : {}),
    },
    {
      status,
      headers: corsHeaders(request.headers.get("origin")),
    }
  );
}

export function handleApiError(request: Request, error: unknown) {
  if (error instanceof ApiError) {
    return apiErrorResponse(
      request,
      error.status,
      error.message,
      error.code,
      error.details
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return apiErrorResponse(
        request,
        409,
        "A record with these values already exists.",
        "CONFLICT"
      );
    }

    if (error.code === "P2025") {
      return apiErrorResponse(request, 404, "Record not found.", "NOT_FOUND");
    }

    if (error.code === "P2003") {
      return apiErrorResponse(
        request,
        409,
        "The requested operation conflicts with related records.",
        "RELATION_CONFLICT"
      );
    }
  }

  console.error("API request failed:", error);
  return apiErrorResponse(
    request,
    500,
    "An unexpected server error occurred.",
    "INTERNAL_ERROR"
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
