// src/components/chat/ChatInput.jsx
import { useState, useRef, useEffect } from "react";
import { Send, Square } from "lucide-react";
import VoiceButton from "@/components/voice/VoiceButton";
import { useVoice } from "@/hooks/useVoice";
import clsx from "clsx";

export default function ChatInput({ onSend, onSpeak, streaming }) {
  const [input, setInput] = useState("");
  const textareaRef = useRef(null);

  const { recording, transcribing, startRecording, stopRecording, speak } = useVoice({
    onTranscript: (text) => setInput((prev) => (prev ? prev + " " + text : text)),
  });

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || streaming) return;
    onSend(text);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <div
        className={clsx(
          "flex items-end gap-2 bg-surface border rounded-2xl px-3 py-2.5 transition-all duration-200",
          input || streaming
            ? "border-amber/30 shadow-[0_0_0_1px_rgba(245,166,35,0.1),0_4px_24px_rgba(245,166,35,0.06)]"
            : "border-border"
        )}
      >
        <VoiceButton
          recording={recording}
          transcribing={transcribing}
          onStart={startRecording}
          onStop={stopRecording}
        />

        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message NEXUS…"
          rows={1}
          className="flex-1 bg-transparent text-text text-sm font-body placeholder:text-muted resize-none focus:outline-none leading-relaxed py-1 max-h-[200px] overflow-y-auto"
          style={{ scrollbarWidth: "thin" }}
        />

        <button
          onClick={handleSend}
          disabled={(!input.trim() && !streaming)}
          className={clsx(
            "flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 flex-shrink-0",
            input.trim() || streaming
              ? "bg-amber text-bg hover:bg-amber-dim"
              : "bg-raised text-muted cursor-not-allowed border border-border"
          )}
        >
          {streaming ? <Square size={14} /> : <Send size={14} />}
        </button>
      </div>

      <p className="text-center text-[10px] text-muted mt-2 font-mono">
        Enter to send · Shift+Enter for new line · Mic for voice
      </p>
    </div>
  );
}
