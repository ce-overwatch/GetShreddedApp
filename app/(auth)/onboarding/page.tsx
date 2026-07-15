"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useOnboardingState } from "@/hooks/useOnboardingState";
import { ProgressBar } from "@/components/onboarding/ProgressBar";
import { SignOutButton } from "@/components/onboarding/SignOutButton";
import { BasicInfoStep } from "@/components/onboarding/steps/BasicInfoStep";
import { GoalsStep } from "@/components/onboarding/steps/GoalsStep";
import { ActivityStep } from "@/components/onboarding/steps/ActivityStep";
import { DietaryInfoStep } from "@/components/onboarding/steps/DietaryInfoStep";
import { EatingDiaryStep } from "@/components/onboarding/steps/EatingDiaryStep";
import { FavoriteFoodsStep } from "@/components/onboarding/steps/FavoriteFoodsStep";
import { MealPreferencesStep } from "@/components/onboarding/steps/MealPreferencesStep";
import { WorkoutPreferencesStep } from "@/components/onboarding/steps/WorkoutPreferencesStep";
import { TrainingScheduleStep } from "@/components/onboarding/steps/TrainingScheduleStep";
import { DietaryApproachStep } from "@/components/onboarding/steps/DietaryApproachStep";
import { CoachingToneStep } from "@/components/onboarding/steps/CoachingToneStep";
import { ProgramGeneratingStep } from "@/components/onboarding/steps/ProgramGeneratingStep";
import { ProgramReviewStep, type GeneratedProgram } from "@/components/onboarding/steps/ProgramReviewStep";
import { ProgramRevisionSheet } from "@/components/onboarding/steps/ProgramRevisionSheet";
import type { OnboardingData } from "@/lib/types/onboarding";

type Phase = "steps" | "generating" | "review";

export default function OnboardingPage() {
  const router = useRouter();
  const { state, setField, toggleArrayItem } = useOnboardingState();
  const [currentStep, setCurrentStep] = useState(1);
  const [phase, setPhase] = useState<Phase>("steps");
  const [program, setProgram] = useState<GeneratedProgram | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [revisionSheetOpen, setRevisionSheetOpen] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [error, setError] = useState("");

  const saveStepData = useCallback(
    async (step: number, data: Partial<OnboardingData>) => {
      try {
        await fetch("/api/onboarding/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step, data }),
        });
      } catch (err) {
        console.error("Failed to save step data:", err);
      }
    },
    []
  );

  const getStepData = useCallback(
    (step: number): Partial<OnboardingData> => {
      switch (step) {
        case 1:
          return {
            age: state.age,
            sex: state.sex,
            weight: state.weight,
            height: state.height,
            bodyFat: state.bodyFat,
          };
        case 2:
          return {
            targetBodyFat: state.targetBodyFat,
            targetWeight: state.targetWeight,
          };
        case 3:
          return {
            activityLevel: state.activityLevel,
            experienceLevel: state.experienceLevel,
            exerciseFrequency: state.exerciseFrequency,
            exerciseTypes: state.exerciseTypes,
          };
        case 4:
          return {
            allergies: state.allergies,
            dietaryRestrictions: state.dietaryRestrictions,
          };
        case 5:
          return { eatingDiary: state.eatingDiary };
        case 6:
          return { favoriteFoods: state.favoriteFoods };
        case 7:
          return {
            preferredMealCount: state.preferredMealCount,
            mealTiming: state.mealTiming,
          };
        case 8:
          return {
            preferredWorkoutTypes: state.preferredWorkoutTypes,
            availableEquipment: state.availableEquipment,
          };
        case 9:
          return { trainingDays: state.trainingDays };
        case 10:
          return { dietaryApproach: state.dietaryApproach };
        case 11:
          return { coachingTone: state.coachingTone };
        default:
          return {};
      }
    },
    [state]
  );

  const goNext = useCallback(async () => {
    await saveStepData(currentStep, getStepData(currentStep));
    setCurrentStep((s) => s + 1);
  }, [currentStep, saveStepData, getStepData]);

  const goBack = useCallback(() => {
    setCurrentStep((s) => Math.max(1, s - 1));
  }, []);

  const handleGenerate = useCallback(async () => {
    setError("");
    setIsGenerating(true);
    setPhase("generating");

    // Save coaching tone first
    await saveStepData(11, { coachingTone: state.coachingTone });

    try {
      const res = await fetch("/api/ai/generate-program", {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate program");
      }

      setProgram(data.data);
      setPhase("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate program");
      setPhase("steps");
      setCurrentStep(11);
    } finally {
      setIsGenerating(false);
    }
  }, [saveStepData, state.coachingTone]);

  const handleApprove = useCallback(async () => {
    if (!program) return;
    setIsApproving(true);

    try {
      const res = await fetch(`/api/programs/${program.id}/approve`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to approve program");
      }

      router.push("/home");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve program");
    } finally {
      setIsApproving(false);
    }
  }, [program, router]);

  const handleStartOver = useCallback(() => {
    setPhase("steps");
    setCurrentStep(1);
    setProgram(null);
    setError("");
  }, []);

  const handleRevised = useCallback((updatedProgram: GeneratedProgram) => {
    setProgram(updatedProgram);
    setIsRevising(false);
  }, []);

  if (phase === "generating") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <ProgramGeneratingStep />
      </div>
    );
  }

  if (phase === "review" && program) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <SignOutButton />
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
            {error}
          </div>
        )}
        <ProgramReviewStep
          program={program}
          onApprove={handleApprove}
          onStartOver={handleStartOver}
          onRequestRevision={() => setRevisionSheetOpen(true)}
          isApproving={isApproving}
          isRevising={isRevising}
        />
        <ProgramRevisionSheet
          open={revisionSheetOpen}
          onOpenChange={setRevisionSheetOpen}
          programId={program.id}
          onRevised={handleRevised}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <SignOutButton />
      <div className="mb-8">
        <ProgressBar currentStep={currentStep} />
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      )}

      {currentStep === 1 && (
        <BasicInfoStep data={state} onUpdate={setField} onNext={goNext} />
      )}
      {currentStep === 2 && (
        <GoalsStep data={state} onUpdate={setField} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 3 && (
        <ActivityStep
          data={state}
          onUpdate={setField}
          onToggle={toggleArrayItem}
          onNext={goNext}
          onBack={goBack}
        />
      )}
      {currentStep === 4 && (
        <DietaryInfoStep data={state} onToggle={toggleArrayItem} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 5 && (
        <EatingDiaryStep data={state} onUpdate={setField} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 6 && (
        <FavoriteFoodsStep data={state} onToggle={toggleArrayItem} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 7 && (
        <MealPreferencesStep
          data={state}
          onUpdate={setField}
          onToggle={toggleArrayItem}
          onNext={goNext}
          onBack={goBack}
        />
      )}
      {currentStep === 8 && (
        <WorkoutPreferencesStep data={state} onToggle={toggleArrayItem} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 9 && (
        <TrainingScheduleStep data={state} onToggle={toggleArrayItem} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 10 && (
        <DietaryApproachStep data={state} onUpdate={setField} onNext={goNext} onBack={goBack} />
      )}
      {currentStep === 11 && (
        <CoachingToneStep
          data={state}
          onUpdate={setField}
          onGenerate={handleGenerate}
          onBack={goBack}
          isGenerating={isGenerating}
        />
      )}
    </div>
  );
}
