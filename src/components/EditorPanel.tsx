"use client";

import dynamic from "next/dynamic";
import type { VFile } from "@/lib/types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center text-[var(--text-secondary)] text-sm">
      编辑器加载中...
    </div>
  ),
});

interface EditorPanelProps {
  file?: VFile;
  onChange: (content: string) => void;
}

export default function EditorPanel({ file, onChange }: EditorPanelProps) {
  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center text-[var(--text-secondary)]">
        选择一个文件开始编辑
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="px-4 py-2 border-b border-[var(--border)] text-sm font-mono text-[var(--accent-green)]">
        {file.path}
      </div>
      <div className="flex-1">
        <MonacoEditor
          height="100%"
          language={file.language}
          value={file.content}
          theme="vs-dark"
          onChange={(value) => onChange(value ?? "")}
          options={{
            fontSize: 14,
            lineNumbers: "on",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: "on",
            tabSize: 2,
            padding: { top: 12 },
            renderLineHighlight: "gutter",
            cursorBlinking: "smooth",
          }}
        />
      </div>
    </div>
  );
}
