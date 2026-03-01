import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Verify the program belongs to the user and is in DRAFT status
    const program = await prisma.program.findFirst({
      where: {
        id,
        userId: session.user.id,
        status: "DRAFT",
      },
    });

    if (!program) {
      return NextResponse.json(
        { success: false, error: "Program not found or already approved" },
        { status: 404 }
      );
    }

    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + program.durationWeeks * 7);

    // Activate the program and mark onboarding complete
    await Promise.all([
      prisma.program.update({
        where: { id },
        data: {
          status: "ACTIVE",
          startDate: now,
          endDate,
        },
      }),
      prisma.userProfile.update({
        where: { userId: session.user.id },
        data: {
          onboardingComplete: true,
          onboardingStep: 11,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { id, status: "ACTIVE", startDate: now, endDate },
    });
  } catch (error) {
    console.error("Program approval error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to approve program" },
      { status: 500 }
    );
  }
}
