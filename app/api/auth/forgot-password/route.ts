import { NextResponse } from "next/server";
import { createHash, randomUUID } from "crypto";
import { prisma } from "@/lib/db/prisma";
import { forgotPasswordSchema } from "@/lib/types/auth";
import { sendPasswordResetEmail } from "@/lib/utils/email";
import { authLimiter, getClientIp } from "@/lib/utils/rate-limit";

export async function POST(req: Request) {
  const { allowed, retryAfterMs } = authLimiter.check(getClientIp(req));
  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(retryAfterMs / 1000)) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { email } = parsed.data;

    // Always return 200 to prevent email enumeration
    const user = await prisma.user.findUnique({
      where: { email, deletedAt: null },
    });

    if (user) {
      // Delete any existing tokens for this user
      await prisma.verificationToken.deleteMany({
        where: { identifier: email },
      });

      // Generate token
      const rawToken = randomUUID();
      const hashedToken = createHash("sha256").update(rawToken).digest("hex");

      // Store hashed token (expires in 1 hour)
      await prisma.verificationToken.create({
        data: {
          identifier: email,
          token: hashedToken,
          expires: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      // Send email with raw token
      const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
      const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;

      try {
        await sendPasswordResetEmail(email, resetUrl);
      } catch (error) {
        console.error("Failed to send reset email:", error);
        // Don't reveal email delivery failure to client
      }
    }

    return NextResponse.json({
      success: true,
      data: { message: "If an account with that email exists, a reset link has been sent." },
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { success: false, error: "Something went wrong" },
      { status: 500 }
    );
  }
}
