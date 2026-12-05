import { NextResponse } from "next/server";
import { prismaService } from "@/services";

export async function GET() {
  const dbHealth = await prismaService.healthCheck();

  return NextResponse.json(
    {
      status: dbHealth.connected ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      database: {
        type: "PostgreSQL",
        connected: dbHealth.connected,
      },
    },
    { status: dbHealth.connected ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
