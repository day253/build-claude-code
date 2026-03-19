import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { TOOL_DEFINITIONS, executeTool } from "@/lib/tools";
import type { VFile, ToolCall, FileOperation } from "@/lib/types";

const SYSTEM_PROMPT = `你是一个运行在浏览器中的 AI 编程助手，类似 Claude Code。
你可以读取和写入用户的虚拟文件系统中的文件。

规则：
- 当用户要求你修改代码时，先用 read_file 读取现有内容，再用 write_file 写入修改后的完整文件
- 用 list_files 查看有哪些文件
- 回复使用中文
- 代码修改要解释清楚改了什么、为什么这么改
- 保持简洁，像一个真正的编程伙伴`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { reply: "请设置 ANTHROPIC_API_KEY 环境变量", toolCalls: [], fileOperations: [] },
      { status: 200 }
    );
  }

  const client = new Anthropic({ apiKey });
  const { messages, files } = (await req.json()) as {
    messages: { role: string; content: string }[];
    files: VFile[];
  };

  const apiMessages = messages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const allToolCalls: ToolCall[] = [];
  const allFileOps: FileOperation[] = [];
  let currentFiles = [...files];

  let response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    tools: TOOL_DEFINITIONS,
    messages: apiMessages,
  });

  const conversationMessages = [...apiMessages];

  // Agentic loop: keep processing tool calls until Claude stops calling tools
  while (response.stop_reason === "tool_use") {
    const assistantContent = response.content;
    conversationMessages.push({ role: "assistant", content: assistantContent as unknown as string });

    const toolResults: Array<{
      type: "tool_result";
      tool_use_id: string;
      content: string;
    }> = [];

    for (const block of assistantContent) {
      if (block.type === "tool_use") {
        const { result, fileOp } = executeTool(
          block.name,
          block.input as Record<string, unknown>,
          currentFiles
        );

        allToolCalls.push({
          name: block.name,
          input: block.input as Record<string, unknown>,
          output: result,
        });

        if (fileOp) {
          allFileOps.push(fileOp);
          const existing = currentFiles.findIndex((f) => f.path === fileOp.path);
          if (existing >= 0) {
            currentFiles[existing] = { ...currentFiles[existing], content: fileOp.content };
          } else {
            currentFiles.push({ path: fileOp.path, content: fileOp.content, language: fileOp.language });
          }
        }

        toolResults.push({
          type: "tool_result",
          tool_use_id: block.id,
          content: result,
        });
      }
    }

    conversationMessages.push({ role: "user", content: toolResults as unknown as string });

    response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      tools: TOOL_DEFINITIONS,
      messages: conversationMessages as Anthropic.MessageParam[],
    });
  }

  const textBlocks = response.content.filter((b) => b.type === "text");
  const reply = textBlocks.map((b) => b.text).join("\n") || "完成。";

  return NextResponse.json({
    reply,
    toolCalls: allToolCalls,
    fileOperations: allFileOps,
  });
}
