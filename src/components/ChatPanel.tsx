"use client";

import { useState, useRef, useEffect } from "react";
import type { Message } from "@/lib/types";

interface ChatPanelProps {
  messages: Message[];
  isStreaming: boolean;
  onSend: (input: string) => void;
}

export default function ChatPanel({ messages, isStreaming, onSend }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    onSend(input.trim());
    setInput("");
  }

  return (
    <div className="flex flex-col h-full bg-[var(--bg-tertiary)]">
      <div className="px-4 py-3 border-b border-[var(--border)] text-sm font-medium text-[var(--text-secondary)]">
        AI 助手
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-[var(--text-secondary)] text-sm text-center mt-8">
            <p className="mb-2">试试对 AI 说：</p>
            <div className="space-y-2">
              {["给 index.js 添加一个 greet 函数", "帮我创建一个 todo.js", "解释一下 utils.js 的代码"].map(
                (hint) => (
                  <button
                    key={hint}
                    onClick={() => onSend(hint)}
                    className="block w-full text-left px-3 py-2 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--border)] transition-colors text-[var(--text-primary)] text-sm"
                  >
                    {hint}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[90%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[var(--accent)] text-[var(--bg-primary)]"
                  : "bg-[var(--bg-secondary)]"
              }`}
            >
              {msg.toolCalls && msg.toolCalls.length > 0 && (
                <div className="mb-2 space-y-1">
                  {msg.toolCalls.map((tc, j) => (
                    <div
                      key={j}
                      className="text-xs px-2 py-1 rounded bg-[var(--bg-tertiary)] text-[var(--accent-orange)] font-mono"
                    >
                      {tc.name}({JSON.stringify(tc.input)})
                      {tc.output && (
                        <div className="text-[var(--text-secondary)] mt-0.5 truncate max-w-[280px]">
                          → {tc.output.slice(0, 100)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}

        {isStreaming && (
          <div className="flex justify-start">
            <div className="bg-[var(--bg-secondary)] rounded-xl px-4 py-2.5 text-sm">
              <span className="inline-flex gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-[var(--border)]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="告诉 AI 你想做什么..."
            disabled={isStreaming}
            className="flex-1 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent)] transition-colors disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="px-4 py-2 bg-[var(--accent)] text-[var(--bg-primary)] rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            发送
          </button>
        </div>
      </form>
    </div>
  );
}
