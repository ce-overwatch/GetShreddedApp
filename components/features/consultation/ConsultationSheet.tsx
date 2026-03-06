"use client";

import { useRef, useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send, Loader2, Sparkles, Camera, ImagePlus, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CameraCapture } from "@/components/features/meal-logger/CameraCapture";
import type { ConsultationMessage } from "@/lib/types/consultation";
import { useTranslations } from "@/lib/i18n/useTranslations";

interface ConsultationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "meal" | "workout";
}

const SUGGESTED_PROMPTS: Record<"meal" | "workout", string[]> = {
  meal: [
    "How many calories in a slice of pizza?",
    "Is a protein shake a good idea right now?",
    "What should I eat for dinner to hit my macros?",
  ],
  workout: [
    "What muscles does Romanian deadlift target?",
    "How do I do a proper pull-up?",
    "Should I increase weight or reps today?",
  ],
};

export function ConsultationSheet({
  open,
  onOpenChange,
  type,
}: ConsultationSheetProps) {
  const { t } = useTranslations();
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [input, setInput] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setMessages([]);
      setInput("");
      setAttachedImage(null);
    }
    onOpenChange(nextOpen);
  }

  const handleCameraCapture = useCallback((base64: string) => {
    setAttachedImage(base64);
    setCameraOpen(false);
  }, []);

  const handleGallerySelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      toast.error(t.consultation.imageTooLarge ?? "Image too large (max 4MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAttachedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be selected again
    e.target.value = "";
  }, [t]);

  const [isStreaming, setIsStreaming] = useState(false);

  const mutation = useMutation({
    mutationFn: async ({ question, image }: { question: string; image?: string }): Promise<void> => {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, type, image }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error || `Request failed (${res.status})`);
      }

      if (!res.body) throw new Error("No response body");

      // Add empty assistant message that we'll stream into
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      setIsStreaming(true);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6);
            if (payload === "[DONE]") break;

            try {
              const chunk = JSON.parse(payload);
              if (typeof chunk === "string") {
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last?.role === "assistant") {
                    updated[updated.length - 1] = {
                      ...last,
                      content: last.content + chunk,
                    };
                  }
                  return updated;
                });
              }
            } catch {
              // skip malformed chunks
            }
          }

          // Auto-scroll during streaming
          scrollRef.current?.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: "smooth",
          });
        }
      } finally {
        setIsStreaming(false);
      }
    },
    onError: (err) => {
      setIsStreaming(false);
      toast.error(err instanceof Error ? err.message : "Failed to get response");
      // Remove messages added for this failed attempt (user + empty assistant)
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant" && last.content === "") {
          return prev.slice(0, -2); // remove empty assistant + user
        }
        return prev.slice(0, -1); // remove user only
      });
    },
  });

  const isBusy = mutation.isPending || isStreaming;

  function handleSend(text?: string) {
    const question = (text ?? input).trim();
    if (!question || isBusy) return;

    const image = attachedImage ?? undefined;
    setMessages((prev) => [...prev, { role: "user", content: question, image }]);
    setInput("");
    setAttachedImage(null);
    mutation.mutate({ question, image });

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 50);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const title = t.consultation.title;
  const description = t.consultation.placeholder;

  return (
    <>
      <Sheet open={open && !cameraOpen} onOpenChange={handleOpenChange}>
        <SheetContent
          side="bottom"
          className="flex max-h-[85vh] flex-col"
        >
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>{description}</SheetDescription>
          </SheetHeader>

          <div className="flex flex-1 flex-col overflow-hidden px-4 pb-4">
            {/* Messages area */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto py-3"
              data-testid="consultation-messages"
            >
              {messages.length === 0 && !isBusy && (
                <div className="space-y-2 py-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.consultation.examples.title}</span>
                  </div>
                  {SUGGESTED_PROMPTS[type].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      className="block w-full rounded-lg border border-dashed p-2.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                      data-testid="consultation-suggested-prompt"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {msg.image && (
                      /* eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not optimizable */
                      <img
                        src={msg.image}
                        alt=""
                        className="mb-1.5 max-h-40 rounded-lg object-cover"
                      />
                    )}
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}

              {mutation.isPending && !isStreaming && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{t.consultation.sending}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Attached image preview */}
            {attachedImage && (
              <div className="relative mb-2 inline-flex">
                {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URL */}
                <img
                  src={attachedImage}
                  alt=""
                  className="h-16 w-16 rounded-lg border object-cover"
                />
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Input area */}
            <div className="flex items-center gap-2 border-t pt-3">
              {/* Hidden file input for gallery */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleGallerySelect}
              />

              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => setCameraOpen(true)}
                disabled={isBusy}
                aria-label={t.consultation.takePhoto ?? "Take photo"}
                data-testid="consultation-camera"
              >
                <Camera className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={() => fileInputRef.current?.click()}
                disabled={isBusy}
                aria-label={t.consultation.uploadPhoto ?? "Upload photo"}
                data-testid="consultation-gallery"
              >
                <ImagePlus className="h-4 w-4" />
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={attachedImage ? (t.consultation.askAboutPhoto ?? "Ask about this photo...") : t.consultation.placeholder}
                disabled={isBusy}
                className="flex-1"
                data-testid="consultation-input"
              />
              <Button
                size="icon"
                onClick={() => handleSend()}
                disabled={(!input.trim() && !attachedImage) || isBusy}
                data-testid="consultation-send"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <CameraCapture
        open={cameraOpen}
        onCapture={handleCameraCapture}
        onClose={() => setCameraOpen(false)}
      />
    </>
  );
}
