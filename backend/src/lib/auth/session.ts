import { errors as joseErrors, jwtVerify, SignJWT, type JWTPayload } from "jose";
import type { Prisma } from "@prisma/client";
import type { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { ApiError } from "@/src/lib/http/api-response";

export const SESSION_COOKIE_NAME = "inventory_session";

export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

type SessionUser = Prisma.UserGetPayload<{
  include: { organization: true };
}>;

export type SessionRole =
  | "owner"
  | "admin"
  | "manager"
  | "staff"
  | "platform_admin";

export interface AuthenticatedSession {
  token: string;
  payload: JWTPayload;
  user: SessionUser;
  organizationId: string | null;
  role: SessionRole;
}

export async function requireSession(
  request: NextRequest
): Promise<AuthenticatedSession> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    throw new ApiError(401, "Not authenticated.", "UNAUTHENTICATED");
  }

  const secret = getJwtSecret();
  let payload: JWTPayload;

  try {
    ({ payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    }));
  } catch (error) {
    if (error instanceof joseErrors.JOSEError) {
      throw new ApiError(401, "Invalid or expired session.", "INVALID_SESSION");
    }

    throw error;
  }

  if (!payload.sub) {
    throw new ApiError(401, "Invalid session.", "INVALID_SESSION");
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { organization: true },
  });

  if (!user) {
    throw new ApiError(401, "Invalid session.", "INVALID_SESSION");
  }

  const organizationId =
    typeof payload.organizationId === "string" ? payload.organizationId : null;

  let role: SessionRole = user.role;
  if (organizationId) {
    const membership = await prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: user.id,
        },
      },
      select: { role: true },
    });

    if (membership) {
      role = membership.role;
    } else if (organizationId !== user.organizationId) {
      throw new ApiError(401, "Invalid session.", "INVALID_SESSION");
    }
  } else if (user.organizationId) {
    throw new ApiError(401, "Invalid session.", "INVALID_SESSION");
  }

  return { token, payload, user, organizationId, role };
}

export function requireOrganization(
  session: AuthenticatedSession
): string {
  if (!session.organizationId) {
    throw new ApiError(
      403,
      "An active organization is required.",
      "ORGANIZATION_REQUIRED"
    );
  }

  return session.organizationId;
}

export function requireRoles(
  session: AuthenticatedSession,
  allowedRoles: readonly SessionRole[]
) {
  const isPlatformAdmin =
    session.user.role === "platform_admin" &&
    allowedRoles.includes("platform_admin");
  if (!allowedRoles.includes(session.role) && !isPlatformAdmin) {
    throw new ApiError(403, "You do not have permission to do this.", "FORBIDDEN");
  }
}

export async function createOrganizationSessionToken(
  session: AuthenticatedSession,
  organizationId: string
) {
  const membership = await prisma.organizationMembership.findUnique({
    where: {
      organizationId_userId: {
        organizationId,
        userId: session.user.id,
      },
    },
    select: { role: true },
  });
  const role =
    membership?.role ??
    (session.user.organizationId === organizationId ? session.user.role : null);

  if (!role) {
    throw new ApiError(
      403,
      "You are not a member of this organization.",
      "ORGANIZATION_FORBIDDEN"
    );
  }

  const expiresAt = session.payload.exp;

  if (typeof expiresAt !== "number") {
    throw new ApiError(401, "Invalid or expired session.", "INVALID_SESSION");
  }

  const maxAge = expiresAt - Math.floor(Date.now() / 1000);
  if (maxAge <= 0) {
    throw new ApiError(401, "Invalid or expired session.", "INVALID_SESSION");
  }

  const token = await new SignJWT({
    userId: session.user.id,
    role,
    organizationId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .setSubject(session.user.id)
    .sign(getJwtSecret());

  return { token, maxAge };
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAge: number
) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}
