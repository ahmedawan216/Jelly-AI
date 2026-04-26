// src/lib/openai.js
// Handles streaming GPT-4 completions with multi-turn memory

const OPENAI_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const SYSTEM_PROMPT = `You are NEXUS, an advanced AI assistant. You are thoughtful, precise, and helpful.
You maintain context across the conversation and remember what the user has shared.
Format code with proper markdown code blocks. Be concise but complete.
Current date: ${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`;

/**
 * Stream a GPT-4 response given a history of messages.
 * @param {Array} messages - [{role, content}] — full conversation history
 * @param {string} apiKey  - OpenAI API key from env
 * @param {function} onChunk - called with each text chunk as it streams
 * @param {function} onDone  - called when stream ends with full text
 * @param {function} onError - called on error
 */
export async function streamCompletion({ messages, apiKey, onChunk, onDone, onError }) {
  try {
    const response = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err?.error?.message || `HTTP ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

      for (const line of lines) {
        const data = line.slice(6).trim();
        if (data === "[DONE]") {
          onDone?.(fullText);
          return;
        }
        try {
          const json = JSON.parse(data);
          const token = json.choices?.[0]?.delta?.content ?? "";
          if (token) {
            fullText += token;
            onChunk?.(token, fullText);
          }
        } catch {
          // ignore parse errors on incomplete chunks
        }
      }
    }

    onDone?.(fullText);
  } catch (err) {
    onError?.(err.message || "Streaming failed");
  }
}

/**
 * Transcribe audio using Whisper API.
 * @param {Blob} audioBlob - recorded audio blob
 * @param {string} apiKey  - OpenAI API key
 * @returns {Promise<string>} - transcribed text
 */
export async function transcribeAudio(audioBlob, apiKey) {
  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");
  formData.append("model", "whisper-1");
  formData.append("language", "en");

  const response = await fetch("https://openrouter.ai/api/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || "Transcription failed");
  }

  const data = await response.json();
  return data.text;
}
