import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { step, data } = body;

    if (typeof step !== "number" || !data) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    // Update the user profile with the step data
    await prisma.userProfile.update({
      where: { userId: session.user.id },
      data: {
        ...data,
        onboardingStep: step,
      },
    });

    // If step 1 includes weight/bodyFat, create initial HealthEntry
    if (step === 1 && (data.weight || data.bodyFat)) {
      await prisma.healthEntry.create({
        data: {
          userId: session.user.id,
          weight: data.weight ?? undefined,
          bodyFat: data.bodyFat ?? undefined,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding save error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save onboarding data" },
      { status: 500 }
    );
  }
}
