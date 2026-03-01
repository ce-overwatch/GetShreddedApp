import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { updateProfileSchema } from "@/lib/types/profile";
import { getWeekNumber } from "@/lib/utils/adherence-calculations";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const [user, profile, latestHealth, activeProgram] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      prisma.userProfile.findUnique({
        where: { userId: session.user.id },
      }),
      prisma.healthEntry.findFirst({
        where: { userId: session.user.id },
        orderBy: { date: "desc" },
      }),
      prisma.program.findFirst({
        where: { userId: session.user.id, status: "ACTIVE" },
      }),
    ]);

    if (!user || !profile) {
      return NextResponse.json(
        { success: false, error: "Profile not found" },
        { status: 404 }
      );
    }

    const currentWeek =
      activeProgram?.startDate
        ? getWeekNumber(activeProgram.startDate, new Date())
        : 0;

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
        },
        profile: {
          age: profile.age,
          sex: profile.sex,
          weight: profile.weight,
          height: profile.height,
          bodyFat: profile.bodyFat,
          targetBodyFat: profile.targetBodyFat,
          targetWeight: profile.targetWeight,
          activityLevel: profile.activityLevel,
          experienceLevel: profile.experienceLevel,
          coachingTone: profile.coachingTone,
        },
        latestHealth: latestHealth
          ? {
              weight: latestHealth.weight,
              bodyFat: latestHealth.bodyFat,
              date: latestHealth.date.toISOString(),
            }
          : null,
        activeProgram: activeProgram
          ? {
              id: activeProgram.id,
              name: activeProgram.name,
              durationWeeks: activeProgram.durationWeeks,
              startDate: activeProgram.startDate?.toISOString() ?? null,
              dailyCalories: activeProgram.dailyCalories,
              proteinGrams: activeProgram.proteinGrams,
              carbsGrams: activeProgram.carbsGrams,
              fatGrams: activeProgram.fatGrams,
              currentWeek,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load profile" },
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
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await prisma.userProfile.update({
      where: { userId: session.user.id },
      data: parsed.data,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
