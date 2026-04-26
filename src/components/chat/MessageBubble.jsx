// src/components/chat/MessageBubble.jsx
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, Volume2 } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="p-1 rounded text-muted hover:text-text transition-colors">
      {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
    </button>
  );
}

export default function MessageBubble({ message, onSpeak }) {
  const isUser = message.role === "user";
  const isStreaming = message.streaming;

  return (
    <div
      className={clsx(
        "flex gap-3 animate-fade-up",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div
        className={clsx(
          "w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-mono font-medium mt-0.5",
          isUser
            ? "bg-amber/20 border border-amber/30 text-amber"
            : "bg-surface border border-border text-text-secondary"
        )}
      >
        {isUser ? "U" : "N"}
      </div>

      {/* Bubble */}
      <div
        className={clsx(
          "max-w-[75%] rounded-2xl px-4 py-3 text-sm font-body",
          isUser ? "chat-bubble-user rounded-tr-sm" : "chat-bubble-ai rounded-tl-sm"
        )}
      >
        {isStreaming && message.content === "" ? (
          <div className="flex items-end gap-1 h-4">
            <div className="w-1 h-4 bg-amber rounded-full animate-wave-1" />
            <div className="w-1 h-4 bg-amber rounded-full animate-wave-2" />
            <div className="w-1 h-4 bg-amber rounded-full animate-wave-3" />
          </div>
        ) : (
          <ReactMarkdown
            className="prose prose-invert prose-sm max-w-none"
            components={{
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || "");
                if (!inline && match) {
                  return (
                    <div className="relative group">
                      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                        <CopyButton text={String(children)} />
                      </div>
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        className="!rounded-lg !text-xs !mt-2 !mb-1"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    </div>
                  );
                }
                return (
                  <code
                    className="bg-raised px-1.5 py-0.5 rounded text-amber font-mono text-xs"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
              ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-2">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-2">{children}</ol>,
              li: ({ children }) => <li className="text-text-secondary">{children}</li>,
              h1: ({ children }) => <h1 className="text-lg font-display tracking-wider mb-2 text-amber">{children}</h1>,
              h2: ({ children }) => <h2 className="text-base font-display tracking-wider mb-2 text-text">{children}</h2>,
              h3: ({ children }) => <h3 className="text-sm font-medium mb-1 text-text">{children}</h3>,
              strong: ({ children }) => <strong className="font-medium text-text">{children}</strong>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-amber/40 pl-3 italic text-text-secondary my-2">
                  {children}
                </blockquote>
              ),
            }}
          >
            {message.content}
          </ReactMarkdown>
        )}

        {/* Cursor blink while streaming */}
        {isStreaming && message.content !== "" && (
          <span className="inline-block w-0.5 h-4 bg-amber ml-0.5 animate-blink align-middle" />
        )}
      </div>

      {/* TTS button for AI messages */}
      {!isUser && !isStreaming && message.content && (
        <button
          onClick={() => onSpeak?.(message.content)}
          className="self-start mt-1 p-1.5 rounded-md text-muted hover:text-amber transition-colors"
          title="Read aloud"
        >
          <Volume2 size={13} />
        </button>
      )}
    </div>
  );
}
