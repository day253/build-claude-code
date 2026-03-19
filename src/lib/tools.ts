import type { VFile } from "./types";

export const TOOL_DEFINITIONS = [
  {
    name: "read_file",
    description: "读取指定路径的文件内容",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "文件路径" },
      },
      required: ["path"],
    },
  },
  {
    name: "write_file",
    description: "创建或覆盖写入文件",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "文件路径" },
        content: { type: "string", description: "文件内容" },
      },
      required: ["path", "content"],
    },
  },
  {
    name: "list_files",
    description: "列出所有文件",
    input_schema: {
      type: "object" as const,
      properties: {},
    },
  },
];

export function executeTool(
  name: string,
  input: Record<string, unknown>,
  files: VFile[]
): { result: string; fileOp?: { type: "write"; path: string; content: string; language: string } } {
  switch (name) {
    case "read_file": {
      const file = files.find((f) => f.path === input.path);
      if (!file) return { result: `错误: 文件 "${input.path}" 不存在` };
      return { result: file.content };
    }
    case "write_file": {
      const path = input.path as string;
      const content = input.content as string;
      const ext = path.split(".").pop() || "";
      const langMap: Record<string, string> = {
        js: "javascript",
        ts: "typescript",
        jsx: "javascript",
        tsx: "typescript",
        py: "python",
        json: "json",
        md: "markdown",
        css: "css",
        html: "html",
      };
      const language = langMap[ext] || "plaintext";
      return {
        result: `已写入 ${path}`,
        fileOp: { type: "write", path, content, language },
      };
    }
    case "list_files": {
      return { result: files.map((f) => f.path).join("\n") };
    }
    default:
      return { result: `未知工具: ${name}` };
  }
}
