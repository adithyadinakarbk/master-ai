import { NextResponse } from "next/server";
import { getFirewallTelemetry } from "@/lib/securityFirewall";

export async function GET() {
  return NextResponse.json(getFirewallTelemetry());
}
