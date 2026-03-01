import type { FoodSearchResult } from "@/lib/types/meal";

interface USDAFoodNutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

interface USDASearchFood {
  fdcId: number;
  description: string;
  brandName?: string;
  brandOwner?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  foodNutrients: USDAFoodNutrient[];
}

interface USDASearchResponse {
  foods: USDASearchFood[];
  totalHits: number;
}

// USDA nutrient IDs
const NUTRIENT_ENERGY = 1008;
const NUTRIENT_PROTEIN = 1003;
const NUTRIENT_CARBS = 1005;
const NUTRIENT_FAT = 1004;
const NUTRIENT_FIBER = 1079;

function getNutrient(nutrients: USDAFoodNutrient[], id: number): number {
  const found = nutrients.find((n) => n.nutrientId === id);
  return found ? Math.round(found.value) : 0;
}

export async function searchFoods(
  query: string
): Promise<FoodSearchResult[]> {
  const apiKey = process.env.USDA_API_KEY;
  if (!apiKey) {
    throw new Error("USDA_API_KEY is not set");
  }

  const params = new URLSearchParams({
    api_key: apiKey,
    query,
    dataType: "Foundation,SR Legacy,Branded",
    pageSize: "15",
  });

  const res = await fetch(
    `https://api.nal.usda.gov/fdc/v1/foods/search?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error(`USDA API error (${res.status})`);
  }

  const data: USDASearchResponse = await res.json();

  return data.foods.map((food) => {
    const servingSize = food.servingSize
      ? `${food.servingSize}${food.servingSizeUnit || "g"}`
      : "100g";

    return {
      fdcId: food.fdcId,
      name: food.description,
      brand: food.brandName || food.brandOwner || undefined,
      servingSize,
      calories: getNutrient(food.foodNutrients, NUTRIENT_ENERGY),
      protein: getNutrient(food.foodNutrients, NUTRIENT_PROTEIN),
      carbs: getNutrient(food.foodNutrients, NUTRIENT_CARBS),
      fat: getNutrient(food.foodNutrients, NUTRIENT_FAT),
      fiber: getNutrient(food.foodNutrients, NUTRIENT_FIBER) || undefined,
    };
  });
}
