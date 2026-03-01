import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { searchFoods } from "@/lib/services/usda-fdc";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const query = req.nextUrl.searchParams.get("q");
    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Search query is required" },
        { status: 400 }
      );
    }

    if (query.length > 100) {
      return NextResponse.json(
        { success: false, error: "Search query too long (max 100 characters)" },
        { status: 400 }
      );
    }

    const results = await searchFoods(query.trim());

    return NextResponse.json({ success: true, data: results });
  } catch (error) {
    console.error("Food search error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search foods" },
      { status: 500 }
    );
  }
}
