"use client";

import type { VFile } from "@/lib/types";

interface FileTreeProps {
  files: VFile[];
  activeFile: string;
  onSelect: (path: string) => void;
}

const FILE_ICONS: Record<string, string> = {
  javascript: "JS",
  typescript: "TS",
  python: "PY",
  json: "{}",
  markdown: "MD",
  css: "CS",
  html: "<>",
};

export default function FileTree({ files, activeFile, onSelect }: FileTreeProps) {
  return (
    <div className="py-2">
      <div className="px-4 py-2 text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
        文件
      </div>
      {files.map((file) => {
        const isActive = file.path === activeFile;
        const icon = FILE_ICONS[file.language] || "··";
        return (
          <button
            key={file.path}
            onClick={() => onSelect(file.path)}
            className={`w-full text-left px-4 py-1.5 flex items-center gap-2 text-sm transition-colors ${
              isActive
                ? "bg-[var(--bg-secondary)] text-[var(--accent)]"
                : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            }`}
          >
            <span
              className={`text-[10px] font-bold w-5 text-center ${
                isActive ? "text-[var(--accent)]" : "text-[var(--text-secondary)]"
              }`}
            >
              {icon}
            </span>
            <span className="font-mono truncate">{file.path}</span>
          </button>
        );
      })}
    </div>
  );
}
