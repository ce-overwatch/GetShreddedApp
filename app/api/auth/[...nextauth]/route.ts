import { NextRequest, NextResponse } from "next/server";
import { handlers } from "@/lib/auth";
import { authLimiter, getClientIp } from "@/lib/utils/rate-limit";

export const { GET } = handlers;

export async function POST(req: NextRequest) {
  const { allowed, retryAfterMs } = authLimiter.check(getClientIp(req));
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }
  return handlers.POST(req);
}
