import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { tokenInvalidatedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { message: "All sessions have been invalidated." },
    });
  } catch (error) {
    console.error("Invalidate sessions error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to invalidate sessions" },
      { status: 500 }
    );
  }
}
