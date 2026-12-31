import { NextRequest } from "next/server";
import { optionsResponse } from "@/src/lib/http/cors";
import { phase3 } from "@/src/lib/phase3";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export function GET(request: NextRequest) {
  return phase3(request, "inventory.adjustments.list");
}

export function POST(request: NextRequest) {
  return phase3(request, "inventory.adjustments.create");
}
