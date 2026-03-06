import Anthropic from "@anthropic-ai/sdk";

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

const DEFAULT_MODEL = "claude-sonnet-4-6";

const client = new Anthropic();

function extractSystemMessage(
  messages: (ChatMessage | MultimodalMessage)[]
): { system: string | undefined; filtered: (ChatMessage | MultimodalMessage)[] } {
  const systemMessages: string[] = [];
  const filtered: (ChatMessage | MultimodalMessage)[] = [];

  for (const msg of messages) {
    if (msg.role === "system") {
      const text = typeof msg.content === "string" ? msg.content : "";
      if (text) systemMessages.push(text);
    } else {
      filtered.push(msg);
    }
  }

  return {
    system: systemMessages.length > 0 ? systemMessages.join("\n\n") : undefined,
    filtered,
  };
}

function parseDataUrl(dataUrl: string): { media_type: string; data: string } {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid data URL format");
  }
  return { media_type: match[1], data: match[2] };
}

function convertContentParts(
  parts: ContentPart[]
): Anthropic.Messages.ContentBlockParam[] {
  return parts.map((part) => {
    if (part.type === "text") {
      return { type: "text" as const, text: part.text || "" };
    }
    if (part.type === "image_url" && part.image_url?.url) {
      const { media_type, data } = parseDataUrl(part.image_url.url);
      return {
        type: "image" as const,
        source: {
          type: "base64" as const,
          media_type: media_type as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
          data,
        },
      };
    }
    return { type: "text" as const, text: "" };
  });
}

function convertMessages(
  messages: (ChatMessage | MultimodalMessage)[]
): Anthropic.Messages.MessageParam[] {
  return messages.map((msg) => {
    if (typeof msg.content === "string") {
      return {
        role: msg.role as "user" | "assistant",
        content: msg.content,
      };
    }
    return {
      role: msg.role as "user" | "assistant",
      content: convertContentParts(msg.content),
    };
  });
}

function mapResponse(response: Anthropic.Messages.Message): ChatCompletionResponse {
  const textBlock = response.content.find((block) => block.type === "text");
  const content = textBlock && "text" in textBlock ? textBlock.text : "";

  return {
    id: response.id,
    choices: [
      {
        message: {
          role: "assistant",
          content,
        },
        finish_reason: response.stop_reason || "stop",
      },
    ],
    usage: {
      prompt_tokens: response.usage.input_tokens,
      completion_tokens: response.usage.output_tokens,
      total_tokens: response.usage.input_tokens + response.usage.output_tokens,
    },
  };
}

export async function chatCompletion(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): Promise<ChatCompletionResponse> {
  const model = options.model || DEFAULT_MODEL;
  const { system, filtered } = extractSystemMessage(messages);

  const response = await client.messages.create({
    model,
    max_tokens: options.max_tokens ?? 8192,
    temperature: options.temperature ?? 0.7,
    ...(system ? { system } : {}),
    messages: convertMessages(filtered),
  });

  return mapResponse(response);
}

export async function* chatCompletionStream(
  messages: ChatMessage[],
  options: CompletionOptions = {}
): AsyncGenerator<string> {
  const model = options.model || DEFAULT_MODEL;
  const { system, filtered } = extractSystemMessage(messages);

  const stream = client.messages.stream({
    model,
    max_tokens: options.max_tokens ?? 8192,
    temperature: options.temperature ?? 0.7,
    ...(system ? { system } : {}),
    messages: convertMessages(filtered),
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield event.delta.text;
    }
  }
}

export async function* chatCompletionStreamWithImage(
  messages: MultimodalMessage[],
  options: CompletionOptions = {}
): AsyncGenerator<string> {
  const model = options.model || DEFAULT_MODEL;
  const { system, filtered } = extractSystemMessage(messages);

  const stream = client.messages.stream({
    model,
    max_tokens: options.max_tokens ?? 8192,
    temperature: options.temperature ?? 0.7,
    ...(system ? { system } : {}),
    messages: convertMessages(filtered),
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield event.delta.text;
    }
  }
}

export async function chatCompletionWithImage(
  messages: MultimodalMessage[],
  options: CompletionOptions = {}
): Promise<ChatCompletionResponse> {
  const model = options.model || DEFAULT_MODEL;
  const { system, filtered } = extractSystemMessage(messages);

  const response = await client.messages.create({
    model,
    max_tokens: options.max_tokens ?? 8192,
    temperature: options.temperature ?? 0.7,
    ...(system ? { system } : {}),
    messages: convertMessages(filtered),
  });

  return mapResponse(response);
}
