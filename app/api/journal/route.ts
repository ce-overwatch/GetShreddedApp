import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { createJournalEntrySchema } from "@/lib/types/journal";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const entries = await prisma.healthEntry.findMany({
      where: { userId: session.user.id },
      orderBy: { date: "desc" },
      take: 50,
      select: {
        id: true,
        date: true,
        weight: true,
        bodyFat: true,
        waist: true,
        chest: true,
        arms: true,
        photoUrl: true,
      },
    });

    const data = entries.map((entry) => ({
      id: entry.id,
      date: entry.date.toISOString(),
      weight: entry.weight,
      bodyFat: entry.bodyFat,
      waist: entry.waist,
      chest: entry.chest,
      arms: entry.arms,
      hasPhoto: !!entry.photoUrl,
    }));

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Get journal error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load journal" },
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
    const parsed = createJournalEntrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    // Photos are stored locally on device (IndexedDB). Only store a sentinel marker.
    const photoMarker =
      parsed.data.photoUrl ? "local" : null;

    const entry = await prisma.healthEntry.create({
      data: {
        userId: session.user.id,
        weight: parsed.data.weight ?? null,
        bodyFat: parsed.data.bodyFat ?? null,
        waist: parsed.data.waist ?? null,
        chest: parsed.data.chest ?? null,
        arms: parsed.data.arms ?? null,
        photoUrl: photoMarker,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: entry.id,
          date: entry.date.toISOString(),
          weight: entry.weight,
          bodyFat: entry.bodyFat,
          waist: entry.waist,
          chest: entry.chest,
          arms: entry.arms,
          hasPhoto: !!entry.photoUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create journal entry error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create journal entry" },
      { status: 500 }
    );
  }
}
