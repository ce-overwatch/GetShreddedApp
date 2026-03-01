"use client";

import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, ChevronDown, ChevronUp, Camera, X } from "lucide-react";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useTranslations } from "@/lib/i18n/useTranslations";
import { createCheckInSchema, type CheckInFormInput } from "@/lib/types/check-in";

interface CheckInFormProps {
  onSuccess?: (data: unknown) => void;
}

export function CheckInForm({ onSuccess }: CheckInFormProps) {
  const { t } = useTranslations();
  const queryClient = useQueryClient();
  const [showOptional, setShowOptional] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CheckInFormInput>({
    resolver: standardSchemaResolver(createCheckInSchema),
    defaultValues: {
      weight: undefined,
      bodyFat: undefined,
      waist: undefined,
      chest: undefined,
      arms: undefined,
    },
  });

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image too large. Maximum 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setPhotoPreview(base64);
      form.setValue("photoUrl", base64);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const mutation = useMutation({
    mutationFn: async (data: CheckInFormInput) => {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data;
    },
    onSuccess: (data) => {
      toast.success(t.checkin.form.submit);
      queryClient.invalidateQueries({ queryKey: ["check-in"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      onSuccess?.(data);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : t.common.somethingWentWrong);
    },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
        className="space-y-4"
        data-testid="check-in-form"
      >
        <FormField
          control={form.control}
          name="weight"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.checkin.form.currentWeight} ({t.common.kg})</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 80.5"
                  {...field}
                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bodyFat"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t.checkin.form.currentBodyFat}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 18.5"
                  {...field}
                  onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Collapsible optional measurements */}
        <button
          type="button"
          className="flex w-full items-center justify-between text-sm text-muted-foreground hover:text-foreground"
          onClick={() => setShowOptional(!showOptional)}
          aria-expanded={showOptional}
          aria-controls="optional-measurements"
        >
          <span>{t.checkin.form.measurements}</span>
          {showOptional ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        <div
          id="optional-measurements"
          className={`grid transition-all duration-300 ${showOptional ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className="overflow-hidden">
          <div className="space-y-4 rounded-md border p-3">
            {/* Progress photo */}
            <div>
              <p className="mb-1.5 text-sm font-medium">{t.checkin.form.progressPhoto}</p>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handlePhotoChange}
                data-testid="check-in-photo-input"
              />
              {photoPreview ? (
                <div className="relative inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Progress photo preview"
                    className="h-32 w-32 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                    onClick={() => {
                      setPhotoPreview(null);
                      form.setValue("photoUrl", undefined);
                    }}
                    aria-label="Remove photo"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex h-32 w-32 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/40 transition-colors hover:border-primary/40 hover:bg-muted/60"
                  data-testid="check-in-photo-capture"
                >
                  <Camera className="h-6 w-6 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">{t.checkin.form.takePhoto}</span>
                </button>
              )}
            </div>
            <FormField
              control={form.control}
              name="waist"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.checkin.form.waist} ({t.common.cm})</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 82"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="chest"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.checkin.form.chest} ({t.common.cm})</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 100"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="arms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.checkin.form.arms} ({t.common.cm})</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 36"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={mutation.isPending}
          data-testid="check-in-submit"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t.checkin.form.submitting}
            </>
          ) : (
            t.checkin.form.submit
          )}
        </Button>
      </form>
    </Form>
  );
}
