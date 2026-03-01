"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { MealLogForm } from "./MealLogForm";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface MealLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MealLogSheet({ open, onOpenChange }: MealLogSheetProps) {
  const { t } = useTranslations();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{t.meals.logSheet.title}</SheetTitle>
          <SheetDescription>
            {t.meals.logSheet.manualDesc}
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <MealLogForm onSuccess={() => onOpenChange(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
