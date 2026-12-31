import { NextRequest, NextResponse } from "next/server";
import { corsHeaders, optionsResponse } from "@/src/lib/http/cors";

export function OPTIONS(request: NextRequest) {
  return optionsResponse(request.headers.get("origin"));
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: "Inventory backend is running",
    version: "v1",
  }, { headers: corsHeaders(request.headers.get("origin")) });
}
