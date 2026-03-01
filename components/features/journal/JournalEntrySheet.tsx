"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera, Loader2, X } from "lucide-react";
import { savePhoto } from "@/lib/utils/photo-store";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface JournalEntrySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JournalEntrySheet({ open, onOpenChange }: JournalEntrySheetProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [waist, setWaist] = useState("");
  const [chest, setChest] = useState("");
  const [arms, setArms] = useState("");

  function resetState() {
    setPhotoPreview(null);
    setWeight("");
    setBodyFat("");
    setWaist("");
    setChest("");
    setArms("");
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) resetState();
    onOpenChange(nextOpen);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image too large. Maximum 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const mutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data as { id: string };
    },
    onSuccess: async (entry) => {
      // Store photo locally in IndexedDB — never sent to server
      if (photoPreview) {
        try {
          await savePhoto(entry.id, photoPreview);
        } catch {
          console.warn("Failed to save photo to IndexedDB");
        }
      }
      queryClient.invalidateQueries({ queryKey: ["journal"] });
      toast.success("Journal entry added");
      handleOpenChange(false);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to save entry");
    },
  });

  function handleSubmit() {
    const data: Record<string, unknown> = {};
    if (weight) data.weight = parseFloat(weight);
    if (bodyFat) data.bodyFat = parseFloat(bodyFat);
    if (waist) data.waist = parseFloat(waist);
    if (chest) data.chest = parseFloat(chest);
    if (arms) data.arms = parseFloat(arms);
    if (photoPreview) data.photoUrl = "local";

    if (Object.keys(data).length === 0) {
      toast.error("Please enter at least one measurement or photo");
      return;
    }

    mutation.mutate(data);
  }

  const hasData =
    weight || bodyFat || waist || chest || arms || photoPreview;

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="bottom" className="max-h-[90vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>New Journal Entry</SheetTitle>
          <SheetDescription>
            Record your progress with a photo or measurements.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          {/* Photo capture */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
            data-testid="journal-photo-input"
          />

          {photoPreview ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoPreview}
                alt="Progress photo"
                className="h-48 w-full rounded-xl object-cover"
              />
              <Button
                variant="secondary"
                size="icon"
                className="absolute right-2 top-2 h-7 w-7"
                onClick={() => setPhotoPreview(null)}
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group flex h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/40 transition-colors hover:border-primary/40 hover:bg-muted/60"
              data-testid="journal-capture-area"
            >
              <Camera className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
              <p className="text-xs text-muted-foreground">
                Tap to add progress photo
              </p>
            </button>
          )}

          {/* Measurements */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="journal-weight">Weight (kg)</Label>
              <Input
                id="journal-weight"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g., 82.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                data-testid="journal-weight"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="journal-bodyfat">Body Fat %</Label>
              <Input
                id="journal-bodyfat"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g., 18"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                data-testid="journal-bodyfat"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="journal-waist">Waist (cm)</Label>
              <Input
                id="journal-waist"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g., 85"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="journal-chest">Chest (cm)</Label>
              <Input
                id="journal-chest"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g., 100"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="journal-arms">Arms (cm)</Label>
              <Input
                id="journal-arms"
                type="number"
                inputMode="decimal"
                step="0.1"
                placeholder="e.g., 38"
                value={arms}
                onChange={(e) => setArms(e.target.value)}
              />
            </div>
          </div>

          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={!hasData || mutation.isPending}
            data-testid="journal-submit"
          >
            {mutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Save Entry
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
