// src/context/ChatContext.jsx
import { createContext, useContext, useState, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  saveMessage,
  upsertConversation,
  getMessages,
  getConversations,
  deleteConversation,
} from "@/lib/firebase";
import { streamCompletion } from "@/lib/openai";
import { useAuth } from "./AuthContext";

const ChatContext = createContext(null);

const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY;

export function ChatProvider({ children }) {
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);

  // Load all conversations for the sidebar
  const loadConversations = useCallback(async () => {
    if (!user) return;
    const data = await getConversations(user.uid);
    setConversations(data);
    return data;
  }, [user]);

  // Load messages for a given conversation
  const loadMessages = useCallback(
    async (conversationId) => {
      if (!user) return;
      const msgs = await getMessages(user.uid, conversationId);
      setMessages(msgs);
      setActiveId(conversationId);
    },
    [user]
  );

  // Start a brand-new conversation
  const newConversation = useCallback(async () => {
    const id = uuidv4();
    if (user) {
      await upsertConversation(user.uid, id, {
        title: "New conversation",
        createdAt: new Date().toISOString(),
      });
    }
    setActiveId(id);
    setMessages([]);
    await loadConversations();
    return id;
  }, [user, loadConversations]);

  // Delete a conversation
  const removeConversation = useCallback(
    async (conversationId) => {
      if (!user) return;
      await deleteConversation(user.uid, conversationId);
      if (activeId === conversationId) {
        setActiveId(null);
        setMessages([]);
      }
      await loadConversations();
    },
    [user, activeId, loadConversations]
  );

  /**
   * Send a message and stream the AI response.
   * Uses optimistic UI: user message appears immediately.
   */
  const sendMessage = useCallback(
    async (text, conversationId) => {
      if (!text.trim() || streaming) return;

      const convId = conversationId || activeId || uuidv4();
      if (!activeId) setActiveId(convId);

      setError(null);

      // --- Optimistic user message ---
      const userMsg = {
        id: uuidv4(),
        role: "user",
        content: text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // --- Placeholder AI message for streaming ---
      const aiMsgId = uuidv4();
      const aiPlaceholder = {
        id: aiMsgId,
        role: "assistant",
        content: "",
        streaming: true,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiPlaceholder]);
      setStreaming(true);

      // Build history for multi-turn context
      const history = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: text },
      ];

      let finalText = "";

      await streamCompletion({
        messages: history,
        apiKey: OPENAI_KEY,
        onChunk: (_token, full) => {
          finalText = full;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, content: full } : m
            )
          );
        },
        onDone: async (full) => {
          finalText = full;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, content: full, streaming: false } : m
            )
          );
          setStreaming(false);

          if (user) {
            await saveMessage(user.uid, convId, {
              role: "user",
              content: text,
            });
            await saveMessage(user.uid, convId, {
              role: "assistant",
              content: full,
            });

            // Update conversation title from first message
            const isFirst = messages.length === 0;
            await upsertConversation(user.uid, convId, {
              title: isFirst
                ? text.slice(0, 50) + (text.length > 50 ? "…" : "")
                : undefined,
            });
            await loadConversations();
          }
        },
        onError: (msg) => {
          setError(msg);
          setStreaming(false);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId
                ? { ...m, content: `⚠️ Error: ${msg}`, streaming: false }
                : m
            )
          );
        },
      });
    },
    [streaming, activeId, messages, user, loadConversations]
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeId,
        messages,
        streaming,
        error,
        loadConversations,
        loadMessages,
        newConversation,
        removeConversation,
        sendMessage,
        setMessages,
        setActiveId,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside ChatProvider");
  return ctx;
};
