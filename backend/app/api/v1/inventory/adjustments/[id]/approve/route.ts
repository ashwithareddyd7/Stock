import { NextRequest } from "next/server";
import { optionsResponse } from "@/src/lib/http/cors";
import { phase3 } from "@/src/lib/phase3";

type Context = { params: Promise<{ id: string }> };

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  return phase3(request, "inventory.adjustments.approve", { id });
}
