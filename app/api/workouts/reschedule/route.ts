import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { formatDateForQuery } from "@/lib/utils/date-helpers";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { originalDay, workoutName, exercises } = body;

    if (!originalDay || !workoutName || !exercises) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: originalDay, workoutName, exercises" },
        { status: 400 }
      );
    }

    const today = new Date();
    const { start, end } = formatDateForQuery(today);

    // Upsert today's DailyActivityLog with rescheduled workout
    const existing = await prisma.dailyActivityLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
    });

    const rescheduledWorkout = { originalDay, workoutName, exercises };

    if (existing) {
      await prisma.dailyActivityLog.update({
        where: { id: existing.id },
        data: { rescheduledWorkout },
      });
    } else {
      await prisma.dailyActivityLog.create({
        data: {
          userId: session.user.id,
          date: today,
          rescheduledWorkout,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reschedule workout error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to reschedule workout" },
      { status: 500 }
    );
  }
}
