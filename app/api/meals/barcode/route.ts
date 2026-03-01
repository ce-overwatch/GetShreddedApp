import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { lookupBarcode } from "@/lib/services/open-food-facts";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const barcode = req.nextUrl.searchParams.get("barcode");
    if (!barcode || !/^\d{8,14}$/.test(barcode)) {
      return NextResponse.json(
        { success: false, error: "Invalid barcode. Must be 8-14 digits." },
        { status: 400 }
      );
    }

    const product = await lookupBarcode(barcode);
    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error("Barcode lookup error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to look up barcode" },
      { status: 500 }
    );
  }
}
