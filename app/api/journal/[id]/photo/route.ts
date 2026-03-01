import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  _req: NextRequest,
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

    const entry = await prisma.healthEntry.findFirst({
      where: { id, userId: session.user.id },
      select: { photoUrl: true },
    });

    if (!entry) {
      return NextResponse.json(
        { success: false, error: "Entry not found" },
        { status: 404 }
      );
    }

    // "local" sentinel means photo is stored in client-side IndexedDB
    const photoUrl =
      entry.photoUrl === "local" ? null : entry.photoUrl;

    return NextResponse.json({
      success: true,
      data: { photoUrl },
    });
  } catch (error) {
    console.error("Get journal photo error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load photo" },
      { status: 500 }
    );
  }
}
