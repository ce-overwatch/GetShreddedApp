import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v4";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { chatCompletion } from "@/lib/ai/client";
import { buildSystemPrompt } from "@/lib/ai/prompts/system";
import { COACHING_TONE_PROMPTS } from "@/lib/ai/prompts/coaching-tones";
import { buildExerciseFeedbackPrompt } from "@/lib/ai/prompts/exercise-feedback";
import { extractJSON } from "@/lib/ai/utils";
import { getLocaleFromCookie, LOCALE_COOKIE_NAME } from "@/lib/i18n";

const exerciseFeedbackRequestSchema = z.object({
  exerciseName: z.string().min(1),
  targetSets: z.number().int().min(1),
  targetReps: z.string().min(1),
  completedSets: z.array(
    z.object({
      setNumber: z.number().int(),
      reps: z.number().int().min(0),
      weight: z.number().min(0),
      completed: z.boolean(),
    })
  ),
  previousWeekSets: z
    .array(
      z.object({
        setNumber: z.number().int(),
        reps: z.number().int().min(0),
        weight: z.number().min(0),
        completed: z.boolean(),
      })
    )
    .optional(),
});

const exerciseFeedbackOutputSchema = z.object({
  feedback: z.string(),
  progressStatus: z.enum(["ON_TRACK", "EXCEEDING", "BEHIND"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = exerciseFeedbackRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    // Get coaching tone from profile
    const profile = await prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { coachingTone: true },
    });

    const cookieStore = await cookies();
    const locale = getLocaleFromCookie(cookieStore.get(LOCALE_COOKIE_NAME)?.value);

    const coachingTone =
      profile?.coachingTone && COACHING_TONE_PROMPTS[profile.coachingTone]
        ? COACHING_TONE_PROMPTS[profile.coachingTone]
        : COACHING_TONE_PROMPTS.SCIENCE_COACH;

    const systemPrompt = `${buildSystemPrompt(locale)}\n\n${coachingTone}`;
    const userPrompt = buildExerciseFeedbackPrompt(parsed.data);

    const requestId = `exercise-fb-${session.user.id}-${Date.now()}`;
    console.log(`[${requestId}] Exercise feedback request for: ${parsed.data.exerciseName}`);

    const response = await chatCompletion(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { max_tokens: 512 }
    );

    const rawText = response.choices?.[0]?.message?.content;
    if (!rawText) {
      throw new Error("No text response from AI");
    }

    console.log(`[${requestId}] Raw response length: ${rawText.length} chars`);

    const jsonStr = extractJSON(rawText);
    let parsedResponse: unknown;
    try {
      parsedResponse = JSON.parse(jsonStr);
    } catch {
      console.error(`[${requestId}] JSON parse error. Raw:`, rawText.substring(0, 300));
      throw new Error("Failed to parse AI response as JSON");
    }

    const result = exerciseFeedbackOutputSchema.safeParse(parsedResponse);
    if (!result.success) {
      console.error(`[${requestId}] Validation errors:`, result.error.issues);
      throw new Error("Invalid AI response format");
    }

    console.log(`[${requestId}] Feedback: ${result.data.progressStatus}`);

    return NextResponse.json({ success: true, data: result.data });
  } catch (error) {
    console.error("Exercise feedback error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate exercise feedback" },
      { status: 500 }
    );
  }
}
