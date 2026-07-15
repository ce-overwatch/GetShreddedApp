import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { sendPushNotification } from "@/lib/utils/push-notifications";
import { getDayOfWeek } from "@/lib/utils/date-helpers";
import { getNutritionForDay, getWorkoutForDay } from "@/lib/utils/program-plan-helpers";

async function handleSendMorning(req: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const today = new Date();
    const dayOfWeek = getDayOfWeek(today);

    // Find users with notifications enabled, active programs, and push subscriptions
    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        profile: { notificationsEnabled: true },
        programs: { some: { status: "ACTIVE" } },
        pushSubscriptions: { some: {} },
      },
      include: {
        programs: {
          where: { status: "ACTIVE" },
          take: 1,
        },
        pushSubscriptions: true,
      },
    });

    let sent = 0;
    let failed = 0;

    for (const user of users) {
      const program = user.programs[0];
      if (!program) continue;

      const todayNutrition = getNutritionForDay(program.nutritionPlan, program.trainingPlan, dayOfWeek);
      const todayWorkout = getWorkoutForDay(program.trainingPlan, dayOfWeek);

      const calories = todayNutrition?.calories ?? program.dailyCalories;
      const workoutPart = todayWorkout
        ? `Workout: ${todayWorkout.name}`
        : "Rest day";

      for (const sub of user.pushSubscriptions) {
        try {
          await sendPushNotification(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            {
              title: "Good morning!",
              body: `Today: ${calories} kcal target. ${workoutPart}.`,
              icon: "/icons/icon-192x192.png",
              url: "/home",
            }
          );
          sent++;
        } catch (err) {
          // Remove expired subscriptions (410 Gone)
          if (err instanceof Error && err.message.includes("410")) {
            await prisma.pushSubscription.delete({ where: { id: sub.id } });
          }
          failed++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: { sent, failed, usersProcessed: users.length },
    });
  } catch (error) {
    console.error("Send morning notification error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send notifications" },
      { status: 500 }
    );
  }
}

// Vercel Cron invokes this endpoint with GET (auto-adding the
// `Authorization: Bearer $CRON_SECRET` header). POST is kept for manual triggers.
export const GET = handleSendMorning;
export const POST = handleSendMorning;
