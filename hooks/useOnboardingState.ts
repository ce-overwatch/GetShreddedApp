"use client";

import { useReducer, useCallback } from "react";
import type { OnboardingData } from "@/lib/types/onboarding";

const initialState: OnboardingData = {
  age: null,
  sex: null,
  weight: null,
  height: null,
  bodyFat: null,
  targetBodyFat: null,
  targetWeight: null,
  activityLevel: null,
  experienceLevel: null,
  exerciseFrequency: null,
  exerciseTypes: [],
  allergies: [],
  dietaryRestrictions: [],
  eatingDiary: null,
  favoriteFoods: [],
  preferredMealCount: null,
  mealTiming: [],
  preferredWorkoutTypes: [],
  availableEquipment: [],
  trainingDays: [],
  dietaryApproach: null,
  coachingTone: null,
};

type Action =
  | { type: "SET_FIELD"; field: keyof OnboardingData; value: OnboardingData[keyof OnboardingData] }
  | { type: "TOGGLE_ARRAY_ITEM"; field: keyof OnboardingData; value: string }
  | { type: "SET_MULTIPLE"; data: Partial<OnboardingData> }
  | { type: "RESET" };

function reducer(state: OnboardingData, action: Action): OnboardingData {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "TOGGLE_ARRAY_ITEM": {
      const arr = state[action.field] as string[];
      const exists = arr.includes(action.value);
      return {
        ...state,
        [action.field]: exists
          ? arr.filter((v) => v !== action.value)
          : [...arr, action.value],
      };
    }
    case "SET_MULTIPLE":
      return { ...state, ...action.data };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export function useOnboardingState() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setField = useCallback(
    <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => {
      dispatch({ type: "SET_FIELD", field, value });
    },
    []
  );

  const toggleArrayItem = useCallback(
    (field: keyof OnboardingData, value: string) => {
      dispatch({ type: "TOGGLE_ARRAY_ITEM", field, value });
    },
    []
  );

  const setMultiple = useCallback((data: Partial<OnboardingData>) => {
    dispatch({ type: "SET_MULTIPLE", data });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  return { state, setField, toggleArrayItem, setMultiple, reset };
}
