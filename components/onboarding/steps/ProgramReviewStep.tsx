"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useTranslations } from "@/lib/i18n/useTranslations";

export interface GeneratedProgram {
  id: string;
  name: string;
  durationWeeks: number;
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  nutritionPlan: {
    trainingDay: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      meals: { name: string; calories: number; protein: number; carbs: number; fat: number }[];
    };
    restDay: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      meals: { name: string; calories: number; protein: number; carbs: number; fat: number }[];
    };
  };
  trainingPlan: {
    schedule: { day: string; workout: string; exercises: { name: string; sets: number; reps: string; rest: string }[] }[];
  };
  weeklyMilestones: { week: number; goal: string }[];
}

interface ProgramReviewStepProps {
  program: GeneratedProgram;
  onApprove: () => void;
  onStartOver: () => void;
  onRequestRevision: () => void;
  isApproving: boolean;
  isRevising: boolean;
}

export function ProgramReviewStep({ program, onApprove, onStartOver, onRequestRevision, isApproving, isRevising }: ProgramReviewStepProps) {
  const { t } = useTranslations();
  const busy = isApproving || isRevising;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{t.onboarding.programReview.title}</h2>
        <p className="text-zinc-500">{t.onboarding.programReview.description}</p>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {program.name}
            <Badge variant="outline">{program.durationWeeks} {t.onboarding.programReview.weeks}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{program.dailyCalories}</p>
              <p className="text-sm text-zinc-500">{t.onboarding.programReview.caloriesTarget}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{program.proteinGrams}g</p>
              <p className="text-sm text-zinc-500">{t.common.protein}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{program.carbsGrams}g</p>
              <p className="text-sm text-zinc-500">{t.common.carbs}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{program.fatGrams}g</p>
              <p className="text-sm text-zinc-500">{t.common.fat}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Nutrition Plan */}
      <Card>
        <CardHeader>
          <CardTitle>{t.onboarding.programReview.nutritionPlan}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold">{t.onboarding.programReview.trainingDay} ({program.nutritionPlan.trainingDay.calories} {t.common.kcal})</h4>
            <div className="mt-2 space-y-1">
              {program.nutritionPlan.trainingDay.meals.map((meal, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{meal.name}</span>
                  <span className="text-zinc-500">{meal.calories} {t.common.kcal} | P: {meal.protein}g C: {meal.carbs}g F: {meal.fat}g</span>
                </div>
              ))}
            </div>
          </div>
          <Separator />
          <div>
            <h4 className="font-semibold">{t.onboarding.programReview.restDay} ({program.nutritionPlan.restDay.calories} {t.common.kcal})</h4>
            <div className="mt-2 space-y-1">
              {program.nutritionPlan.restDay.meals.map((meal, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{meal.name}</span>
                  <span className="text-zinc-500">{meal.calories} {t.common.kcal} | P: {meal.protein}g C: {meal.carbs}g F: {meal.fat}g</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Training Plan */}
      <Card>
        <CardHeader>
          <CardTitle>{t.onboarding.programReview.trainingPlan}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {program.trainingPlan.schedule.map((day, i) => (
            <div key={i}>
              <h4 className="font-semibold capitalize">{day.day}: {day.workout}</h4>
              <div className="mt-1 space-y-0.5">
                {day.exercises.map((ex, j) => (
                  <div key={j} className="flex justify-between text-sm">
                    <span>{ex.name}</span>
                    <span className="text-zinc-500">{ex.sets} x {ex.reps} | {t.common.rest}: {ex.rest}</span>
                  </div>
                ))}
              </div>
              {i < program.trainingPlan.schedule.length - 1 && <Separator className="mt-3" />}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Milestones */}
      {program.weeklyMilestones && program.weeklyMilestones.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t.common.week}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {program.weeklyMilestones.map((milestone) => (
                <div key={milestone.week} className="flex gap-3 text-sm">
                  <Badge variant="outline" className="shrink-0">{t.common.week} {milestone.week}</Badge>
                  <span>{milestone.goal}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onStartOver} className="flex-1" disabled={busy}>
          {t.common.back}
        </Button>
        <Button variant="secondary" onClick={onRequestRevision} className="flex-1" disabled={busy} data-testid="request-revision">
          {t.onboarding.programReview.revise}
        </Button>
        <Button onClick={onApprove} className="flex-1" disabled={busy} data-testid="onboarding-approve">
          {isApproving ? t.onboarding.programReview.approving : t.onboarding.programReview.approve}
        </Button>
      </div>
    </div>
  );
}
