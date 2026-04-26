// src/pages/ChatPage.jsx
import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";
import { useChat } from "@/context/ChatContext";
import { useVoice } from "@/hooks/useVoice";

const SUGGESTIONS = [
  "Explain React Server Components",
  "Write a Python quicksort",
  "What is the CAP theorem?",
  "Help me debug my JavaScript",
];

export default function ChatPage() {
  const { messages, streaming, activeId, sendMessage, newConversation } = useChat();
  const bottomRef = useRef(null);
  const { speak } = useVoice({});

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text) => {
    if (!activeId) {
      const id = await newConversation();
      await sendMessage(text, id);
    } else {
      await sendMessage(text, activeId);
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <Sidebar />

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-mono text-muted">GPT-4o · Connected</span>
          </div>
          <span className="text-xs font-mono text-muted">
            {messages.length > 0 && `${messages.length} message${messages.length !== 1 ? "s" : ""}`}
          </span>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {isEmpty ? (
            <div className="h-full flex flex-col items-center justify-center animate-fade-up">
              {/* Hero */}
              <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber/10 border border-amber/20 mb-4">
                  <Sparkles className="text-amber" size={24} />
                </div>
                <h1 className="font-display text-5xl tracking-widest text-text mb-2">
                  Jelly AI
                </h1>
                <p className="text-text-secondary text-sm font-body max-w-xs">
                  Powered by GPT-4o with streaming, voice input, and persistent memory.
                </p>
              </div>

              {/* Suggestions */}
              <div className="grid grid-cols-2 gap-2 max-w-lg w-full">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="text-left px-3 py-2.5 rounded-xl bg-surface border border-border hover:border-amber/30 hover:bg-amber-glow text-text-secondary hover:text-text text-xs font-body transition-all duration-200"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto space-y-5">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} onSpeak={speak} />
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="max-w-2xl w-full mx-auto">
          <ChatInput onSend={handleSend} streaming={streaming} />
        </div>
      </div>
    </div>
  );
}
