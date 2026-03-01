"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Camera,
  ScanLine,
  AlertTriangle,
  Check,
  X,
  ImagePlus,
  Pencil,
  Loader2,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RecognizedItem, MealRecognitionResult } from "@/lib/types/meal-recognition";
import type { CreateMealLogInput } from "@/lib/types/meal";
import { CameraCapture } from "./CameraCapture";
import { PostLogFeedback } from "./PostLogFeedback";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface DailySummary {
  calorieTarget: number;
  proteinTarget: number;
  carbsTarget?: number;
  fatTarget?: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs?: number;
  totalFat?: number;
}

type Phase = "capture" | "processing" | "results";
type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

interface SnapLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface EditableItem extends RecognizedItem {
  id: string;
  included: boolean;
}

function guessMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return "BREAKFAST";
  if (hour < 15) return "LUNCH";
  if (hour < 20) return "DINNER";
  return "SNACK";
}

export function SnapLogSheet({ open, onOpenChange }: SnapLogSheetProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("capture");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [items, setItems] = useState<EditableItem[]>([]);
  const [contextualNote, setContextualNote] = useState("");
  const [mealType, setMealType] = useState<MealType>(guessMealType);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [logResult, setLogResult] = useState<{ totalCalories: number; dailySummary: DailySummary } | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  function resetState() {
    setPhase("capture");
    setImagePreview(null);
    setItems([]);
    setContextualNote("");
    setMealType(guessMealType());
    setEditingId(null);
    setLogResult(null);
    setCameraOpen(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetState();
    onOpenChange(nextOpen);
  }

  // Recognize mutation
  const recognizeMutation = useMutation({
    mutationFn: async (imageBase64: string): Promise<MealRecognitionResult> => {
      const res = await fetch("/api/meals/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageBase64 }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: (data) => {
      setItems(
        data.items.map((item, i) => ({
          ...item,
          id: `item-${i}`,
          included: true,
        }))
      );
      setContextualNote(data.contextualNote);
      setPhase("results");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t.common.somethingWentWrong);
      setPhase("capture");
    },
  });

  // Log all items mutation
  const logAllMutation = useMutation({
    mutationFn: async (mealsToLog: CreateMealLogInput[]) => {
      const results = await Promise.all(
        mealsToLog.map(async (meal) => {
          const res = await fetch("/api/meals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(meal),
          });
          const json = await res.json();
          if (!json.success) throw new Error(json.error);
          return json.data;
        })
      );
      return results;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "today"] });
      toast.success(t.meals.feedback.title);
      const lastResult = data[data.length - 1];
      if (lastResult?.dailySummary) {
        setLogResult({
          totalCalories,
          dailySummary: lastResult.dailySummary,
        });
      } else {
        handleOpenChange(false);
      }
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : t.common.somethingWentWrong);
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error(t.common.error);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setPhase("processing");
      recognizeMutation.mutate(base64);
    };
    reader.readAsDataURL(file);

    // Reset input so the same file can be re-selected
    e.target.value = "";
  }

  function updateItem(id: string, updates: Partial<EditableItem>) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  }

  function handleLogAll() {
    const includedItems = items.filter((i) => i.included);
    if (includedItems.length === 0) {
      toast.error(t.common.error);
      return;
    }

    const mealsToLog: CreateMealLogInput[] = includedItems.map((item) => ({
      name: item.name,
      mealType,
      calories: Math.round(item.calories),
      protein: Math.round(item.protein),
      carbs: Math.round(item.carbs),
      fat: Math.round(item.fat),
      logMethod: "PHOTO_AI" as const,
    }));

    logAllMutation.mutate(mealsToLog);
  }

  const includedCount = items.filter((i) => i.included).length;
  const totalCalories = items
    .filter((i) => i.included)
    .reduce((sum, i) => sum + Math.round(i.calories), 0);

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        className="max-h-[90vh] overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>
            {phase === "capture" && t.meals.snapLog.title}
            {phase === "processing" && t.meals.snapLog.analyzing}
            {phase === "results" && t.meals.snapLog.results}
          </SheetTitle>
          <SheetDescription>
            {phase === "capture" && t.meals.snapLog.instructions}
            {phase === "processing" && t.meals.snapLog.analyzing}
            {phase === "results" && t.meals.snapLog.results}
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-6">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            data-testid="snap-log-file-input"
          />

          {/* ── CAPTURE PHASE ── */}
          {phase === "capture" && (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="flex w-full gap-3">
                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="group flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/40 py-10 transition-colors hover:border-primary/40 hover:bg-muted/60"
                  data-testid="snap-log-take-photo"
                  aria-label={t.meals.snapLog.capture}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <Camera className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium">{t.meals.snapLog.capture}</p>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/40 py-10 transition-colors hover:border-primary/40 hover:bg-muted/60"
                  data-testid="snap-log-gallery"
                  aria-label={t.meals.snapLog.capture}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <ImagePlus className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium">{t.meals.logSheet.snapLog}</p>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>JPEG, PNG (max 4MB)</span>
              </div>
            </div>
          )}

          {/* Camera with framing guide */}
          <CameraCapture
            open={cameraOpen}
            onCapture={(base64) => {
              setCameraOpen(false);
              setImagePreview(base64);
              setPhase("processing");
              recognizeMutation.mutate(base64);
            }}
            onClose={() => setCameraOpen(false)}
          />

          {/* ── PROCESSING PHASE ── */}
          {phase === "processing" && imagePreview && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative w-full overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Captured meal"
                  className="h-48 w-full object-cover"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
                  <div className="relative">
                    <ScanLine className="h-10 w-10 animate-pulse text-white" />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    <p className="text-sm font-medium text-white">
                      {t.meals.snapLog.analyzing}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── RESULTS PHASE ── */}
          {phase === "results" && (
            <div className="space-y-4 pt-2">
              {/* Image thumbnail + meal type */}
              <div className="flex items-center gap-3">
                {imagePreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Meal"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                )}
                <div className="flex-1">
                  <Select
                    value={mealType}
                    onValueChange={(v) => setMealType(v as MealType)}
                  >
                    <SelectTrigger className="h-9 w-36" data-testid="snap-log-meal-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BREAKFAST">{t.meals.logForm.breakfast}</SelectItem>
                      <SelectItem value="LUNCH">{t.meals.logForm.lunch}</SelectItem>
                      <SelectItem value="DINNER">{t.meals.logForm.dinner}</SelectItem>
                      <SelectItem value="SNACK">{t.meals.logForm.snack}</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {includedCount} item{includedCount !== 1 ? "s" : ""} &middot;{" "}
                    {totalCalories} {t.common.kcal} {t.common.total.toLowerCase()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPhase("capture");
                    setImagePreview(null);
                    setItems([]);
                  }}
                >
                  {t.meals.snapLog.retake}
                </Button>
              </div>

              {/* Recognized items */}
              <div className="space-y-2" data-testid="snap-log-results">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 transition-opacity ${
                      !item.included ? "opacity-40" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{item.name}</p>
                          {item.confidence < 0.7 && (
                            <Badge
                              variant="outline"
                              className="border-amber-500/50 text-amber-600 text-[10px]"
                              data-testid="low-confidence-badge"
                            >
                              <AlertTriangle className="mr-0.5 h-2.5 w-2.5" />
                              {t.meals.snapLog.lowConfidence}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          ~{item.estimatedGrams}g
                        </p>
                        {item.confidence < 0.7 && item.alternatives && item.alternatives.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1" data-testid="disambiguation-chips">
                            <span className="text-[10px] text-muted-foreground">{t.meals.snapLog.lowConfidence}</span>
                            {item.alternatives.map((alt) => (
                              <button
                                key={alt}
                                type="button"
                                className="rounded-full border px-2 py-0.5 text-[10px] transition-colors hover:bg-primary hover:text-primary-foreground"
                                onClick={() => updateItem(item.id, { name: alt, alternatives: undefined })}
                              >
                                {alt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          aria-label={`${t.common.edit} ${item.name}`}
                          onClick={() =>
                            setEditingId(editingId === item.id ? null : item.id)
                          }
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          aria-label={item.included ? `${t.common.remove} ${item.name}` : `${t.common.add} ${item.name}`}
                          onClick={() =>
                            updateItem(item.id, { included: !item.included })
                          }
                        >
                          {item.included ? (
                            <X className="h-3.5 w-3.5" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Macro row */}
                    <div className="mt-2 flex gap-3 text-xs">
                      <span className="font-semibold">
                        {Math.round(item.calories)} {t.common.kcal}
                      </span>
                      <span className="text-red-500">
                        P {Math.round(item.protein)}{t.common.grams}
                      </span>
                      <span className="text-amber-500">
                        C {Math.round(item.carbs)}{t.common.grams}
                      </span>
                      <span className="text-blue-500">
                        F {Math.round(item.fat)}{t.common.grams}
                      </span>
                    </div>

                    {/* Inline edit */}
                    {editingId === item.id && (
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3">
                        <div>
                          <label htmlFor={`edit-name-${item.id}`} className="text-xs font-medium text-muted-foreground">
                            {t.meals.logForm.itemName}
                          </label>
                          <Input
                            id={`edit-name-${item.id}`}
                            value={item.name}
                            onChange={(e) =>
                              updateItem(item.id, { name: e.target.value })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-calories-${item.id}`} className="text-xs font-medium text-muted-foreground">
                            {t.meals.logForm.calories}
                          </label>
                          <Input
                            id={`edit-calories-${item.id}`}
                            type="number"
                            inputMode="numeric"
                            value={Math.round(item.calories)}
                            onChange={(e) =>
                              updateItem(item.id, {
                                calories: Number(e.target.value),
                              })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-protein-${item.id}`} className="text-xs font-medium text-muted-foreground">
                            {t.meals.logForm.protein}
                          </label>
                          <Input
                            id={`edit-protein-${item.id}`}
                            type="number"
                            inputMode="decimal"
                            value={Math.round(item.protein)}
                            onChange={(e) =>
                              updateItem(item.id, {
                                protein: Number(e.target.value),
                              })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-carbs-${item.id}`} className="text-xs font-medium text-muted-foreground">
                            {t.meals.logForm.carbs}
                          </label>
                          <Input
                            id={`edit-carbs-${item.id}`}
                            type="number"
                            inputMode="decimal"
                            value={Math.round(item.carbs)}
                            onChange={(e) =>
                              updateItem(item.id, {
                                carbs: Number(e.target.value),
                              })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-fat-${item.id}`} className="text-xs font-medium text-muted-foreground">
                            {t.meals.logForm.fat}
                          </label>
                          <Input
                            id={`edit-fat-${item.id}`}
                            type="number"
                            inputMode="decimal"
                            value={Math.round(item.fat)}
                            onChange={(e) =>
                              updateItem(item.id, {
                                fat: Number(e.target.value),
                              })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Contextual note from AI */}
              {contextualNote && (
                <div className="rounded-lg bg-muted/60 p-3">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {contextualNote}
                  </p>
                </div>
              )}

              {/* Log All / Feedback */}
              {logResult ? (
                <>
                  <PostLogFeedback
                    calories={logResult.totalCalories}
                    protein={0}
                    dailyCalorieTarget={logResult.dailySummary.calorieTarget}
                    dailyProteinTarget={logResult.dailySummary.proteinTarget}
                    totalCaloriesToday={logResult.dailySummary.totalCalories}
                    totalProteinToday={logResult.dailySummary.totalProtein}
                    showSuggestion
                    targets={{
                      calories: logResult.dailySummary.calorieTarget,
                      protein: logResult.dailySummary.proteinTarget,
                      carbs: logResult.dailySummary.carbsTarget ?? 0,
                      fat: logResult.dailySummary.fatTarget ?? 0,
                    }}
                    consumed={{
                      calories: logResult.dailySummary.totalCalories,
                      protein: logResult.dailySummary.totalProtein,
                      carbs: logResult.dailySummary.totalCarbs ?? 0,
                      fat: logResult.dailySummary.totalFat ?? 0,
                    }}
                  />
                  <Button variant="outline" className="w-full" onClick={() => handleOpenChange(false)}>
                    {t.common.done}
                  </Button>
                </>
              ) : (
                <Button
                  className="w-full"
                  onClick={handleLogAll}
                  disabled={includedCount === 0 || logAllMutation.isPending}
                  data-testid="snap-log-confirm"
                >
                  {logAllMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {t.meals.snapLog.logAll} ({includedCount}) — {totalCalories}{" "}
                  {t.common.kcal}
                </Button>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
