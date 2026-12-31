import { NextRequest } from "next/server";
import prisma from "@/src/lib/prisma";
import { apiSuccessResponse, handleApiError } from "@/src/lib/http/api-response";
import { requireSession } from "@/src/lib/auth/session";
import { optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession(request);

    const memberships = await prisma.organizationMembership.findMany({
      where: { userId: session.user.id },
      include: {
        organization: {
          select: { id: true, name: true, plan: true },
        },
      },
      orderBy: { organization: { name: "asc" } },
    });

    const organizations: Array<{
      id: string;
      name: string;
      role: string;
      plan: string;
    }> = memberships.map(({ organization, role }) => ({
      id: organization.id,
      name: organization.name,
      role,
      plan: organization.plan,
    }));

    if (
      session.user.organization &&
      !memberships.some(
        ({ organization }) => organization.id === session.user.organizationId
      )
    ) {
      organizations.push({
        id: session.user.organization.id,
        name: session.user.organization.name,
        role: session.user.role,
        plan: session.user.organization.plan,
      });
    }

    return apiSuccessResponse(request, organizations);
  } catch (error) {
    return handleApiError(request, error);
  }
}
