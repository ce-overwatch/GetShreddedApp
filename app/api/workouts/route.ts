import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { createWorkoutLogSchema } from "@/lib/types/workout";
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
    const parsed = createWorkoutLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { exercises, ...rest } = parsed.data;

    const workoutLog = await prisma.workoutLog.create({
      data: {
        userId: session.user.id,
        date: new Date(),
        ...rest,
        exercises: JSON.parse(JSON.stringify(exercises)),
      },
    });

    return NextResponse.json(
      { success: true, data: workoutLog },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create workout log error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to log workout" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const dateParam = req.nextUrl.searchParams.get("date");
    const date = dateParam ? new Date(dateParam) : new Date();
    const { start, end } = formatDateForQuery(date);

    const workoutLog = await prisma.workoutLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
    });

    return NextResponse.json({ success: true, data: workoutLog });
  } catch (error) {
    console.error("Get workout log error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load workout" },
      { status: 500 }
    );
  }
}
