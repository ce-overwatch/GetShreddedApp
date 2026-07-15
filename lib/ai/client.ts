// OpenRouter (OpenAI-compatible) chat client.
//
// Replaces the previous Anthropic integration. Every AI feature routes through
// OpenRouter. Models are configurable via env vars so they can be swapped
// without a code change:
//   OPENROUTER_MODEL         → text / reasoning (program generation, etc.)
//   OPENROUTER_VISION_MODEL  → image features (meal photos, consultation)

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ContentPart {
  type: "text" | "image_url";
  text?: string;
  image_url?: { url: string };
}

export interface MultimodalMessage {
  role: "system" | "user" | "assistant";
  content: string | ContentPart[];
}

export interface ChatCompletionResponse {
  id: string;
  choices: {
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface CompletionOptions {
  model?: string;
  max_tokens?: number;
  temperature?: number;
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export const TEXT_MODEL =
  process.env.OPENROUTER_MODEL ?? "qwen/qwen3-235b-a22b-2507";
export const VISION_MODEL =
  process.env.OPENROUTER_VISION_MODEL ?? "qwen/qwen3-vl-32b-instruct";

type AnyMessage = ChatMessage | MultimodalMessage;

function buildHeaders(): Record<string, string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    // Optional attribution headers used by OpenRouter for ranking/analytics.
    "HTTP-Referer": process.env.NEXTAUTH_URL ?? "https://getshreddedapp.com",
    "X-Title": "GetShredded",
  };
}

async function postChat(
  model: string,
  messages: AnyMessage[],
  options: CompletionOptions,
  stream: boolean
): Promise<Response> {
  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify({
      model,
      messages,
      max_tokens: options.max_tokens ?? 8192,
      temperature: options.temperature ?? 0.7,
      ...(stream ? { stream: true } : {}),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `OpenRouter request failed (${res.status}): ${detail.slice(0, 500)}`
    );
  }

  return res;
}

// OpenRouter already returns the OpenAI response shape, which matches
// ChatCompletionResponse — this normalizes missing fields defensively.
function toResponse(json: {
  id?: string;
  choices?: {
    message?: { role?: string; content?: string };
    finish_reason?: string;
  }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}): ChatCompletionResponse {
  return {
    id: json.id ?? "",
    choices: (json.choices ?? []).map((choice) => ({
      message: {
        role: choice.message?.role ?? "assistant",
        content: choice.message?.content ?? "",
      },
      finish_reason: choice.finish_reason ?? "stop",
    })),
    usage: json.usage
      ? {
          prompt_tokens: json.usage.prompt_tokens ?? 0,
          completion_tokens: json.usage.completion_tokens ?? 0,
          total_tokens: json.usage.total_tokens ?? 0,
        }
      : undefined,
  };
}

// Parse an OpenAI-style SSE stream and yield incremental text deltas.
async function* streamText(res: Response): AsyncGenerator<string> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        // Skip blanks and SSE comment / keep-alive lines (e.g. ": OPENROUTER PROCESSING")
        if (!trimmed || trimmed.startsWith(":")) continue;
        if (!trimmed.startsWith("data:")) continue;

        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") return;

        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) yield delta as string;
        } catch {
          // Ignore non-JSON / partial keep-alive lines.
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function chatCompletion(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): Promise<ChatCompletionResponse> {
  const res = await postChat(
    options.model ?? TEXT_MODEL,
    messages,
    options,
    false
  );
  return toResponse(await res.json());
}

export async function* chatCompletionStream(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): AsyncGenerator<string> {
  const res = await postChat(
    options.model ?? TEXT_MODEL,
    messages,
    options,
    true
  );
  yield* streamText(res);
}

export async function chatCompletionWithImage(
  messages: MultimodalMessage[],
  options: CompletionOptions = {}
): Promise<ChatCompletionResponse> {
  const res = await postChat(
    options.model ?? VISION_MODEL,
    messages,
    options,
    false
  );
  return toResponse(await res.json());
}

export async function* chatCompletionStreamWithImage(
  messages: MultimodalMessage[],
  options: CompletionOptions = {}
): AsyncGenerator<string> {
  const res = await postChat(
    options.model ?? VISION_MODEL,
    messages,
    options,
    true
  );
  yield* streamText(res);
}
