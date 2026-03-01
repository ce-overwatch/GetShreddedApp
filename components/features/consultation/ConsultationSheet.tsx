"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send, Loader2, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ConsultationMessage } from "@/lib/types/consultation";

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
  const [messages, setMessages] = useState<ConsultationMessage[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setMessages([]);
      setInput("");
    }
    onOpenChange(nextOpen);
  }

  const mutation = useMutation({
    mutationFn: async (question: string): Promise<string> => {
      const res = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, type }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      return json.data.answer;
    },
    onSuccess: (answer) => {
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
      // Scroll to bottom after render
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 50);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to get response");
      // Remove the pending user message visual
      setMessages((prev) => prev.slice(0, -1));
    },
  });

  function handleSend(text?: string) {
    const question = (text ?? input).trim();
    if (!question || mutation.isPending) return;

    setMessages((prev) => [...prev, { role: "user", content: question }]);
    setInput("");
    mutation.mutate(question);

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

  const title = type === "meal" ? "Ask about food" : "Ask about your workout";
  const description =
    type === "meal"
      ? "Get nutrition advice based on your daily targets."
      : "Get exercise guidance and workout tips.";

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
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
            {messages.length === 0 && !mutation.isPending && (
              <div className="space-y-2 py-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Try asking:</span>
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
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {msg.content}
                  </p>
                </div>
              </div>
            ))}

            {mutation.isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="flex items-center gap-2 border-t pt-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                type === "meal"
                  ? "Ask about a food or meal..."
                  : "Ask about an exercise..."
              }
              disabled={mutation.isPending}
              className="flex-1"
              data-testid="consultation-input"
            />
            <Button
              size="icon"
              onClick={() => handleSend()}
              disabled={!input.trim() || mutation.isPending}
              data-testid="consultation-send"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
