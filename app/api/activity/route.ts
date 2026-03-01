import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { createActivityLogSchema, patchActivitySchema } from "@/lib/types/activity";
import { formatDateForQuery } from "@/lib/utils/date-helpers";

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

    const log = await prisma.dailyActivityLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
    });

    return NextResponse.json({
      success: true,
      data: log
        ? {
            id: log.id,
            date: log.date.toISOString(),
            activityLevel: log.activityLevel,
            steps: log.steps,
            waterMl: log.waterMl,
            followedPlan: log.followedPlan,
            deviationNotes: log.deviationNotes,
          }
        : null,
    });
  } catch (error) {
    console.error("Get activity error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load activity" },
      { status: 500 }
    );
  }
}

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
    const parsed = createActivityLogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const today = new Date();
    const { start, end } = formatDateForQuery(today);

    const existing = await prisma.dailyActivityLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
    });

    let log;
    if (existing) {
      log = await prisma.dailyActivityLog.update({
        where: { id: existing.id },
        data: {
          activityLevel: parsed.data.activityLevel,
          steps: parsed.data.steps ?? null,
        },
      });
    } else {
      log = await prisma.dailyActivityLog.create({
        data: {
          userId: session.user.id,
          date: today,
          activityLevel: parsed.data.activityLevel,
          steps: parsed.data.steps ?? null,
        },
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: log.id,
          date: log.date.toISOString(),
          activityLevel: log.activityLevel,
          steps: log.steps,
          waterMl: log.waterMl,
        },
      },
      { status: existing ? 200 : 201 }
    );
  } catch (error) {
    console.error("Create activity error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save activity" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = patchActivitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const today = new Date();
    const { start, end } = formatDateForQuery(today);

    const updateData: Record<string, unknown> = {};
    if (parsed.data.waterMl !== undefined) updateData.waterMl = parsed.data.waterMl;
    if (parsed.data.followedPlan !== undefined) updateData.followedPlan = parsed.data.followedPlan;
    if (parsed.data.deviationNotes !== undefined) updateData.deviationNotes = parsed.data.deviationNotes;

    const existing = await prisma.dailyActivityLog.findFirst({
      where: {
        userId: session.user.id,
        date: { gte: start, lte: end },
      },
    });

    let log;
    if (existing) {
      log = await prisma.dailyActivityLog.update({
        where: { id: existing.id },
        data: updateData,
      });
    } else {
      log = await prisma.dailyActivityLog.create({
        data: {
          userId: session.user.id,
          date: today,
          ...updateData,
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: log.id,
        date: log.date.toISOString(),
        activityLevel: log.activityLevel,
        steps: log.steps,
        waterMl: log.waterMl,
        followedPlan: log.followedPlan,
        deviationNotes: log.deviationNotes,
      },
    });
  } catch (error) {
    console.error("Update activity error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update activity" },
      { status: 500 }
    );
  }
}
