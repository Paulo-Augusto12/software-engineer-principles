import { NextResponse } from "next/server";
import { getDbRuntimeInfo } from "@/infra/db/client";

/**
 * Reports database runtime mode without opening an active query,
 * allowing NeonDB Free Tier to stay auto-suspended until a user runs a live lab.
 */
export async function GET() {
  const info = getDbRuntimeInfo();
  return NextResponse.json({
    ok: true,
    db: info,
    timestamp: Date.now(),
  });
}
