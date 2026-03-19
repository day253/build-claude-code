"use client";

import { useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import EditorPanel from "@/components/EditorPanel";
import FileTree from "@/components/FileTree";
import type { VFile, Message } from "@/lib/types";

const INITIAL_FILES: VFile[] = [
  {
    path: "index.js",
    content: '// 欢迎！试试让 AI 帮你写代码\nconsole.log("Hello, Claude Code!");\n',
    language: "javascript",
  },
  {
    path: "utils.js",
    content:
      "export function add(a, b) {\n  return a + b;\n}\n\nexport function multiply(a, b) {\n  return a * b;\n}\n",
    language: "javascript",
  },
];

export default function Home() {
  const [files, setFiles] = useState<VFile[]>(INITIAL_FILES);
  const [activeFile, setActiveFile] = useState<string>("index.js");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const currentFile = files.find((f) => f.path === activeFile);

  function updateFile(path: string, content: string) {
    setFiles((prev) =>
      prev.map((f) => (f.path === path ? { ...f, content } : f))
    );
  }

  function addFile(path: string, content: string, language: string) {
    setFiles((prev) => {
      if (prev.find((f) => f.path === path)) {
        return prev.map((f) => (f.path === path ? { ...f, content } : f));
      }
      return [...prev, { path, content, language }];
    });
    setActiveFile(path);
  }

  async function handleSend(input: string) {
    const userMsg: Message = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, files }),
      });

      const data = await res.json();

      if (data.fileOperations) {
        for (const op of data.fileOperations) {
          if (op.type === "write") {
            addFile(op.path, op.content, op.language || "javascript");
          }
        }
      }

      const assistantMsg: Message = {
        role: "assistant",
        content: data.reply,
        toolCalls: data.toolCalls,
      };
      setMessages([...newMessages, assistantMsg]);
    } catch (err) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: `错误: ${err instanceof Error ? err.message : "请求失败"}`,
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center text-sm font-bold text-[var(--bg-primary)]">
            CC
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            Build Claude Code
          </h1>
          <span className="text-xs text-[var(--text-secondary)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded-full">
            Interactive Tutorial
          </span>
        </div>
        <a
          href="https://github.com/day253/build-claude-code"
          target="_blank"
          rel="noopener"
          className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
        >
          GitHub
        </a>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-56 border-r border-[var(--border)] bg-[var(--bg-tertiary)] overflow-y-auto">
          <FileTree
            files={files}
            activeFile={activeFile}
            onSelect={setActiveFile}
          />
        </aside>

        <main className="flex-1 flex">
          <div className="flex-1 flex flex-col border-r border-[var(--border)]">
            <EditorPanel
              file={currentFile}
              onChange={(content) => {
                if (currentFile) updateFile(currentFile.path, content);
              }}
            />
          </div>

          <div className="w-[420px] flex flex-col">
            <ChatPanel
              messages={messages}
              isStreaming={isStreaming}
              onSend={handleSend}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
