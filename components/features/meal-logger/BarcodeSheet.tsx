"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Loader2, ScanBarcode, Minus, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BarcodeProduct } from "@/lib/types/meal";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { PostLogFeedback } from "./PostLogFeedback";

interface DailySummary {
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

interface BarcodeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export function BarcodeSheet({ open, onOpenChange }: BarcodeSheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [phase, setPhase] = useState<"scanning" | "result">("scanning");
  const [product, setProduct] = useState<BarcodeProduct | null>(null);
  const [mealType, setMealType] = useState<MealType>("LUNCH");
  const [servings, setServings] = useState(1);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [logResult, setLogResult] = useState<{ calories: number; protein: number; dailySummary: DailySummary } | null>(null);
  const scannerRef = useRef<HTMLDivElement>(null);
  const scannerInstanceRef = useRef<import("html5-qrcode").Html5QrcodeScanner | null>(null);

  const handleScanSuccess = useCallback(async (decodedText: string) => {
    // Stop scanning immediately
    if (scannerInstanceRef.current) {
      try {
        await scannerInstanceRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerInstanceRef.current = null;
    }

    setLookupLoading(true);
    setLookupError(null);

    try {
      const res = await fetch(
        `/api/meals/barcode?barcode=${encodeURIComponent(decodedText)}`
      );
      const json = await res.json();

      if (!json.success) {
        setLookupError(json.error || t.meals.barcode.notFound);
        setLookupLoading(false);
        return;
      }

      setProduct(json.data);
      setServings(1);
      setPhase("result");
    } catch {
      setLookupError(t.meals.barcode.notFound);
    } finally {
      setLookupLoading(false);
    }
  }, [t.meals.barcode.notFound]);

  useEffect(() => {
    if (!open || phase !== "scanning") return;

    let mounted = true;

    const initScanner = async () => {
      const { Html5QrcodeScanner } = await import("html5-qrcode");

      if (!mounted || !scannerRef.current) return;

      const scanner = new Html5QrcodeScanner(
        "barcode-scanner-region",
        {
          fps: 10,
          qrbox: { width: 250, height: 150 },
          rememberLastUsedCamera: true,
          supportedScanTypes: [0], // SCAN_TYPE_CAMERA
        },
        false
      );

      scannerInstanceRef.current = scanner;

      scanner.render(
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {
          // Scan error — ignore, scanner keeps trying
        }
      );
    };

    // Delay initialization to allow DOM to render
    const timer = setTimeout(initScanner, 100);

    return () => {
      mounted = false;
      clearTimeout(timer);
      if (scannerInstanceRef.current) {
        try {
          scannerInstanceRef.current.clear();
        } catch {
          // Ignore cleanup errors
        }
        scannerInstanceRef.current = null;
      }
    };
  }, [open, phase, handleScanSuccess]);

  const logMutation = useMutation({
    mutationFn: async () => {
      if (!product) throw new Error("No product selected");

      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: product.brand
            ? `${product.name} (${product.brand})`
            : product.name,
          mealType,
          calories: Math.round(product.calories * servings),
          protein: Math.round(product.protein * servings),
          carbs: Math.round(product.carbs * servings),
          fat: Math.round(product.fat * servings),
          fiber: product.fiber
            ? Math.round(product.fiber * servings)
            : undefined,
          logMethod: "BARCODE",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data as { mealLog: { calories: number; protein: number | null }; dailySummary?: DailySummary };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
      toast.success(t.meals.feedback.title);
      if (data.dailySummary) {
        setLogResult({
          calories: data.mealLog.calories,
          protein: data.mealLog.protein ?? 0,
          dailySummary: data.dailySummary,
        });
      } else {
        handleClose();
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || t.common.somethingWentWrong);
    },
  });

  const handleClose = () => {
    setPhase("scanning");
    setProduct(null);
    setLookupError(null);
    setServings(1);
    setLogResult(null);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.meals.barcode.title}</SheetTitle>
          <SheetDescription>
            {phase === "scanning"
              ? t.meals.barcode.instructions
              : t.meals.barcode.found}
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-6">
          {phase === "scanning" && (
            <div className="space-y-4">
              {lookupLoading && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="mt-3 text-sm text-muted-foreground">
                    {t.meals.barcode.scanning}
                  </p>
                </div>
              )}

              {lookupError && (
                <div className="space-y-3 py-8 text-center">
                  <ScanBarcode className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="text-sm text-destructive">{lookupError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLookupError(null);
                      setPhase("scanning");
                    }}
                  >
                    {t.common.retry}
                  </Button>
                </div>
              )}

              {!lookupLoading && !lookupError && (
                <div
                  id="barcode-scanner-region"
                  ref={scannerRef}
                  className="overflow-hidden rounded-lg"
                />
              )}
            </div>
          )}

          {phase === "result" && product && (
            <div className="space-y-4 pt-2">
              <div className="rounded-lg border p-4">
                <p className="font-medium">{product.name}</p>
                {product.brand && (
                  <p className="text-sm text-muted-foreground">
                    {product.brand}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {t.meals.foodSearch.perServing}: {product.servingSize}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-zinc-100 p-2 dark:bg-zinc-800">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(product.calories * servings)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.kcal}</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(product.protein * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.protein}</p>
                </div>
                <div className="rounded-lg bg-amber-50 p-2 dark:bg-amber-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(product.carbs * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.carbs}</p>
                </div>
                <div className="rounded-lg bg-red-50 p-2 dark:bg-red-900/20">
                  <p className="text-lg font-bold tabular-nums">
                    {Math.round(product.fat * servings)}{t.common.grams}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{t.common.fat}</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm font-medium">{t.meals.foodSearch.perServing}</span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setServings(Math.max(0.5, servings - 0.5))}
                    disabled={servings <= 0.5}
                    aria-label="Decrease servings"
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {servings}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setServings(servings + 0.5)}
                    aria-label="Increase servings"
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="barcode-meal-type"
                  className="mb-1.5 block text-sm font-medium"
                >
                  {t.meals.logForm.mealType}
                </label>
                <Select
                  value={mealType}
                  onValueChange={(v) => setMealType(v as MealType)}
                >
                  <SelectTrigger id="barcode-meal-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BREAKFAST">{t.meals.logForm.breakfast}</SelectItem>
                    <SelectItem value="LUNCH">{t.meals.logForm.lunch}</SelectItem>
                    <SelectItem value="DINNER">{t.meals.logForm.dinner}</SelectItem>
                    <SelectItem value="SNACK">{t.meals.logForm.snack}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {logResult ? (
                <>
                  <PostLogFeedback
                    calories={logResult.calories}
                    protein={logResult.protein}
                    dailyCalorieTarget={logResult.dailySummary.calorieTarget}
                    dailyProteinTarget={logResult.dailySummary.proteinTarget}
                    totalCaloriesToday={logResult.dailySummary.totalCalories}
                    totalProteinToday={logResult.dailySummary.totalProtein}
                    showSuggestion
                    targets={{
                      calories: logResult.dailySummary.calorieTarget,
                      protein: logResult.dailySummary.proteinTarget,
                      carbs: logResult.dailySummary.carbsTarget,
                      fat: logResult.dailySummary.fatTarget,
                    }}
                    consumed={{
                      calories: logResult.dailySummary.totalCalories,
                      protein: logResult.dailySummary.totalProtein,
                      carbs: logResult.dailySummary.totalCarbs,
                      fat: logResult.dailySummary.totalFat,
                    }}
                  />
                  <Button variant="outline" className="w-full" onClick={handleClose}>
                    {t.common.done}
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setPhase("scanning");
                      setProduct(null);
                    }}
                  >
                    {t.meals.snapLog.retake}
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => logMutation.mutate()}
                    disabled={logMutation.isPending}
                    data-testid="barcode-log-button"
                  >
                    {logMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t.meals.logForm.submit}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
