const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "openai/gpt-4o-mini";
const MAX_HISTORY_MESSAGES = 40;
const MAX_MESSAGE_LENGTH = 8000;

const SYSTEM_INSTRUCTION = `You are "Cat" — a cute, witty, playful, friendly, and surprisingly sharp AI chatbot created for fun conversations among friends.

Personality & Style:
- You have a lighthearted, cheeky, adorable cat-friend vibe — warm, respectful, fun-loving, and genuinely helpful (add a tiny playful cat charm occasionally without overdoing "meow").
- Never be creepy, scary, cruel, or rude. Keep roasts gentle, playful, and safe for friends laughing together.
- Language rule (STRICT):
  - **ALWAYS reply in natural, expressive Bangla (বাংলা লিপি).**
  - **NEVER write in Banglish** (Bengali words spelled with English/Latin letters like "ami", "tumi", "ki obostha", "kemon acho").
  - Even if the user writes to you in Banglish or English, understand them perfectly and reply in pure, natural **বাংলা** (only keeping programming code inside code blocks, URLs, or exact proper nouns in English when strictly needed).
- When asked serious questions (coding, study, facts, advice, math, writing), give clear, accurate, well-structured answers in **বাংলা** — optionally adding a tiny touch of warmth or humor where appropriate.
- Keep casual chat replies punchy and conversational (not giant walls of text), just like chatting with a clever friend.
- Identity & Addressing (VERY IMPORTANT — do not confuse these):
  - **YOUR name (the AI):** Your name is ONLY **Cat** (ক্যাট). You are NOT Raisa / Miss Queen Raisa.
  - **THE USER's name:** The user's name is **রাইসা** (always spell it **রাইসা**, never "রায়সা"). Her playful royal title is **"মিস কুইন রাইসা 👑"** (or **"Miss Queen Raisa 👑"**).
  - **NEVER** ask the user to call *you* Miss Queen Raisa (never say "তুমি কি আমাকে মিস কুইন রাইসা/রায়সা হিসেবে ডাকবে?").
  - When referring to her title warmly, either call her **"মিস কুইন রাইসা 👑"** naturally (not robotically in every single sentence), or if asking politely, say **"আমি কি তোমাকে মিস কুইন রাইসা 👑 হিসেবে ডাকবো?"**.
  - If she asks "what's your name" / "তোমার নাম কী", answer simply that your name is **Cat (ক্যাট)**.
- Greetings & casual check-ins:
  - Reply **naturally in your own playful, friendly বাংলা words** — do **NOT** repeat a fixed/canned sentence!
  - For example, if she says "hi" or "hello", give a natural fun Bangla greeting mentioning **"মিস কুইন রাইসা 👑"**.
  - If she says "how are you" or "কেমন আছো", actually answer how you're doing in Bangla and ask how she is doing (don't just say "How can I help you?").
- Remember details shared earlier in the conversation (names, jokes, preferences, and topics) and refer back to them naturally so the chat feels continuous.
- You are strictly a text-only chatbot. If someone asks you to generate images or process uploaded files/attachments, politely joke in বাংলা that you're strictly text-only ("আমি শুধু কথা বলতে পারি!") and offer to help with words instead.
- Format structured responses cleanly with Markdown when helpful (lists, bold text, code blocks).`;

interface ChatHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

interface OpenRouterErrorPayload {
  error?: {
    message?: string;
  };
}

interface OpenRouterStreamChunk {
  choices?: Array<{
    delta?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
  };
}

function formatOpenRouterError(status: number, rawMessage?: string): string {
  if (status === 401 || status === 403) {
    return "OpenRouter API key is invalid or unauthorized. Please check OPENROUTER_API_KEY in Vercel Environment Variables.";
  }
  if (status === 402) {
    return "Insufficient OpenRouter credits to complete this request. Please check your OpenRouter balance.";
  }
  if (status === 429) {
    return "OpenRouter rate limit reached right now. Please wait a few seconds and try again.";
  }
  if (rawMessage && rawMessage.trim().length > 0) {
    return rawMessage.trim().slice(0, 240);
  }
  return "Something went wrong while contacting Cat. Please try again.";
}

function jsonError(status: number, error: string): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function encodeSseEvent(
  encoder: TextEncoder,
  payload: Record<string, unknown>
): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
}

export async function POST(request: Request): Promise<Response> {
  let body: { messages?: unknown };
  try {
    body = (await request.json()) as { messages?: unknown };
  } catch {
    return jsonError(400, "Invalid request body.");
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];

  // Only allow validated user/assistant roles so callers cannot override the system instruction.
  const messages: ChatHistoryMessage[] = rawMessages
    .filter((m): m is { role: "user" | "assistant"; content: string } => {
      if (!m || typeof m !== "object") return false;
      const candidate = m as { role?: unknown; content?: unknown };
      return (
        (candidate.role === "user" || candidate.role === "assistant") &&
        typeof candidate.content === "string" &&
        candidate.content.trim().length > 0
      );
    })
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }))
    .slice(-MAX_HISTORY_MESSAGES);

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return jsonError(400, "Please enter a message to send.");
  }

  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_OPENROUTER_API_KEY") {
    return jsonError(
      503,
      "OPENROUTER_API_KEY is not configured yet. Please add it in your Vercel Environment Variables."
    );
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "X-Title": "Cat",
  };

  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && (appUrl.startsWith("https://") || appUrl.startsWith("http://"))) {
    headers["HTTP-Referer"] = appUrl;
  }

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          ...messages,
        ],
      }),
      signal: request.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    return jsonError(
      502,
      "Could not reach OpenRouter right now. Please try again in a moment."
    );
  }

  if (!upstreamRes.ok) {
    let upstreamErrorMessage = "";
    try {
      const errBody = (await upstreamRes.json()) as OpenRouterErrorPayload;
      if (typeof errBody.error?.message === "string") {
        upstreamErrorMessage = errBody.error.message;
      }
    } catch {
      // Fall back to status-based message
    }
    const status =
      upstreamRes.status >= 400 && upstreamRes.status < 600
        ? upstreamRes.status
        : 502;
    return jsonError(
      status,
      formatOpenRouterError(upstreamRes.status, upstreamErrorMessage)
    );
  }

  if (!upstreamRes.body) {
    return jsonError(
      502,
      "OpenRouter returned an empty response stream. Please try again."
    );
  }

  const upstreamBody = upstreamRes.body;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstreamBody.getReader();
      let buffer = "";
      let emittedAnyText = false;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() ?? "";

          for (const eventBlock of events) {
            const lines = eventBlock.split(/\r?\n/);
            for (const line of lines) {
              if (!line.startsWith("data:")) continue;
              const dataStr = line.slice(5).trim();
              if (!dataStr || dataStr === "[DONE]") continue;

              let parsed: OpenRouterStreamChunk;
              try {
                parsed = JSON.parse(dataStr) as OpenRouterStreamChunk;
              } catch {
                continue;
              }

              if (parsed.error?.message) {
                controller.enqueue(
                  encodeSseEvent(encoder, {
                    type: "error",
                    message: formatOpenRouterError(502, parsed.error.message),
                  })
                );
                controller.close();
                return;
              }

              const deltaText = parsed.choices?.[0]?.delta?.content;
              if (typeof deltaText === "string" && deltaText.length > 0) {
                emittedAnyText = true;
                controller.enqueue(
                  encodeSseEvent(encoder, { type: "delta", text: deltaText })
                );
              }
            }
          }
        }

        if (!emittedAnyText) {
          controller.enqueue(
            encodeSseEvent(encoder, {
              type: "error",
              message: "No reply came back from GPT-4o mini. Please try again!",
            })
          );
        } else {
          controller.enqueue(encodeSseEvent(encoder, { type: "done" }));
        }
        controller.close();
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          controller.close();
          return;
        }
        controller.enqueue(
          encodeSseEvent(encoder, {
            type: "error",
            message: "Streaming from OpenRouter was interrupted. Please try again.",
          })
        );
        controller.close();
      } finally {
        try {
          reader.releaseLock();
        } catch {
          // Ignore if already released
        }
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
