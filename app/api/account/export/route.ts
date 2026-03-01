import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    const [user, profile, healthEntries, programs, mealLogs, workoutLogs, weeklyCheckIns, dailyActivityLogs] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
            updatedAt: true,
            // Exclude passwordHash
          },
        }),
        prisma.userProfile.findUnique({ where: { userId } }),
        prisma.healthEntry.findMany({ where: { userId }, orderBy: { date: "desc" } }),
        prisma.program.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
        prisma.mealLog.findMany({ where: { userId }, orderBy: { date: "desc" } }),
        prisma.workoutLog.findMany({ where: { userId }, orderBy: { date: "desc" } }),
        prisma.weeklyCheckIn.findMany({ where: { userId }, orderBy: { date: "desc" } }),
        prisma.dailyActivityLog.findMany({ where: { userId }, orderBy: { date: "desc" } }),
      ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      user,
      profile,
      healthEntries,
      programs,
      mealLogs,
      workoutLogs,
      weeklyCheckIns,
      dailyActivityLogs,
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="getshreddedapp-data-export-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch (error) {
    console.error("Data export error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to export data" },
      { status: 500 }
    );
  }
}
