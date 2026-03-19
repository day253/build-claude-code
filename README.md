# Build Claude Code 🔨

**从零实现一个浏览器版 Claude Code — AI 编程助手**

这是一个交互式教学项目，教你理解和构建一个类似 [Claude Code](https://docs.anthropic.com/en/docs/claude-code) 的 AI 编程助手，完全在浏览器中运行。

## 这个项目是什么？

一个可以在浏览器中运行的 AI 编程助手，包含：

- **代码编辑器** — Monaco Editor（VS Code 同款引擎）
- **AI 对话** — 通过自然语言让 AI 读写你的代码
- **工具调用** — AI 可以 `read_file`、`write_file`、`list_files`，就像真正的 Claude Code
- **实时反馈** — 看到 AI 的每一步操作：读了什么文件、写了什么代码

## 核心架构

```
浏览器
├── 文件树（FileTree）      — 虚拟文件系统
├── 编辑器（EditorPanel）    — Monaco Editor
└── 对话面板（ChatPanel）    — 与 AI 交互

服务端
└── /api/chat               — Agentic Loop
    ├── 接收用户消息 + 文件列表
    ├── 调用 Claude API（带 tools）
    ├── 执行工具调用（read/write/list）
    ├── 循环直到 AI 不再调用工具
    └── 返回回复 + 文件操作记录
```

## 快速开始

```bash
# 克隆
git clone https://github.com/day253/build-claude-code.git
cd build-claude-code

# 安装依赖
npm install

# 配置 API Key
cp .env.local.example .env.local
# 编辑 .env.local，填入你的 ANTHROPIC_API_KEY

# 启动开发服务器
npm run dev
```

打开 http://localhost:3000，开始和 AI 编程。

## 技术栈

- **Next.js 15** + React 19 + TypeScript
- **Tailwind CSS 4** — 样式
- **Monaco Editor** — 代码编辑
- **Anthropic SDK** — Claude API + Tool Use

## 学习路线

1. **理解 Tool Use** — 看 `src/lib/tools.ts`，了解 AI 如何调用工具
2. **理解 Agentic Loop** — 看 `src/app/api/chat/route.ts`，了解循环执行的核心逻辑
3. **扩展工具** — 试着添加 `search_file`、`run_code` 等新工具
4. **添加流式输出** — 将 API 改为 SSE 流式响应
5. **添加终端** — 用 xterm.js 实现浏览器内终端

## License

MIT
