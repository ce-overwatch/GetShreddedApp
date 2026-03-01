import type { BarcodeProduct } from "@/lib/types/meal";

interface OpenFoodFactsProduct {
  status: number;
  product?: {
    product_name?: string;
    brands?: string;
    serving_quantity?: string;
    serving_size?: string;
    nutriments?: {
      "energy-kcal_100g"?: number;
      "energy-kcal_serving"?: number;
      proteins_100g?: number;
      proteins_serving?: number;
      carbohydrates_100g?: number;
      carbohydrates_serving?: number;
      fat_100g?: number;
      fat_serving?: number;
      fiber_100g?: number;
      fiber_serving?: number;
    };
    image_front_small_url?: string;
  };
}

export async function lookupBarcode(
  barcode: string
): Promise<BarcodeProduct | null> {
  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
    { headers: { "User-Agent": "GetShreddedApp/1.0" } }
  );

  if (!res.ok) return null;

  const data: OpenFoodFactsProduct = await res.json();
  if (data.status !== 1 || !data.product) return null;

  const product = data.product;
  const n = product.nutriments;
  if (!n || !product.product_name) return null;

  const hasServingData = n["energy-kcal_serving"] != null;
  const servingQty = product.serving_quantity;
  const servingSize = product.serving_size || (servingQty ? `${servingQty}g` : "100g");

  return {
    barcode,
    name: product.product_name,
    brand: product.brands || undefined,
    servingSize,
    calories: Math.round(
      hasServingData ? (n["energy-kcal_serving"] ?? 0) : (n["energy-kcal_100g"] ?? 0)
    ),
    protein: Math.round(
      hasServingData ? (n.proteins_serving ?? 0) : (n.proteins_100g ?? 0)
    ),
    carbs: Math.round(
      hasServingData ? (n.carbohydrates_serving ?? 0) : (n.carbohydrates_100g ?? 0)
    ),
    fat: Math.round(
      hasServingData ? (n.fat_serving ?? 0) : (n.fat_100g ?? 0)
    ),
    fiber: hasServingData
      ? (n.fiber_serving != null ? Math.round(n.fiber_serving) : undefined)
      : (n.fiber_100g != null ? Math.round(n.fiber_100g) : undefined),
    imageUrl: product.image_front_small_url || undefined,
  };
}
