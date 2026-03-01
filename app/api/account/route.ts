import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Hard-delete all health data first, then soft-delete the user
    await prisma.$transaction([
      // Hard-delete health data (GDPR: permanent removal on user request)
      prisma.mealLog.deleteMany({ where: { userId } }),
      prisma.workoutLog.deleteMany({ where: { userId } }),
      prisma.weeklyCheckIn.deleteMany({ where: { userId } }),
      prisma.healthEntry.deleteMany({ where: { userId } }),
      prisma.dailyActivityLog.deleteMany({ where: { userId } }),
      prisma.program.deleteMany({ where: { userId } }),
      prisma.userProfile.deleteMany({ where: { userId } }),
      // Invalidate sessions
      prisma.session.deleteMany({ where: { userId } }),
      prisma.account.deleteMany({ where: { userId } }),
      // Soft-delete the user account
      prisma.user.update({
        where: { id: userId },
        data: { deletedAt: new Date() },
      }),
    ]);

    console.log(`[account-delete] User ${userId} soft-deleted, health data hard-deleted`);

    return NextResponse.json({
      success: true,
      data: { message: "Account deleted successfully" },
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete account" },
      { status: 500 }
    );
  }
}
