"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { MealLogForm } from "./MealLogForm";

interface MealLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MealLogSheet({ open, onOpenChange }: MealLogSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Log a Meal</SheetTitle>
          <SheetDescription>
            Enter the meal details and macros manually.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <MealLogForm onSuccess={() => onOpenChange(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
