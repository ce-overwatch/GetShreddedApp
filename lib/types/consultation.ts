import { z } from "zod/v4";

export const consultationRequestSchema = z.object({
  question: z.string().min(1, "Question is required").max(1000),
  type: z.enum(["meal", "workout"]),
  image: z.string().optional(),
});

export type ConsultationRequest = z.infer<typeof consultationRequestSchema>;

export interface ConsultationMessage {
  role: "user" | "assistant";
  content: string;
  image?: string;
}
