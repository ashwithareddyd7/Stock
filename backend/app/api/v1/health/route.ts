import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Inventory backend is running",
    version: "v1",
  });
}
