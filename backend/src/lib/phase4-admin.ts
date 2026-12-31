import type { NextRequest } from "next/server";
import { requireRoles, requireSession } from "@/src/lib/auth/session";

export async function requirePlatformAdmin(request: NextRequest) {
  const session = await requireSession(request);
  requireRoles(session, ["platform_admin"]);
  return session;
}
