export interface VFile {
  path: string;
  content: string;
  language: string;
}

export interface ToolCall {
  name: string;
  input: Record<string, unknown>;
  output?: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
}

export interface FileOperation {
  type: "write" | "read";
  path: string;
  content: string;
  language?: string;
}
