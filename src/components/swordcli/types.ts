export type TrustMode = "plan" | "ask" | "sandbox";

export type ModelOption =
  | "claude-sonnet-4.5"
  | "gemini-2.5-pro"
  | "gpt-5-codex"
  | "ollama/qwen3-coder";

export interface DiffLine {
  type: "context" | "add" | "remove";
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface FileDiff {
  path: string;
  language: string;
  additions: number;
  deletions: number;
  summary: string;
  lines: DiffLine[];
}

export interface ToolStep {
  id: string;
  tool: "Read" | "Grep" | "Edit" | "Bash" | "MCP";
  target: string;
  detail: string;
  output?: string;
  requiresApproval?: boolean;
}

export interface PlanTask {
  id: string;
  label: string;
  done: boolean;
}

export interface AgentScenario {
  id: string;
  label: string;
  repo: string;
  branch: string;
  prompt: string;
  reasoning: string;
  steps: ToolStep[];
  plan: PlanTask[];
  diffs: FileDiff[];
  resultSummary: string;
  metrics: {
    filesChanged: number;
    testsPassed: string;
    duration: string;
    tokensUsed: string;
  };
}

export interface TerminalEntry {
  id: string;
  kind:
    | "user"
    | "assistant"
    | "tool"
    | "approval"
    | "result"
    | "system"
    | "error";
  text: string;
  tool?: ToolStep["tool"];
  target?: string;
  output?: string;
  approved?: "pending" | "approved" | "denied";
}

export interface InstallMethod {
  id: "macos" | "windows" | "linux" | "npm";
  label: string;
  shellLabel: string;
  command: string;
  altLabel?: string;
  altCommand?: string;
  note: string;
}

export interface CliCommandDoc {
  command: string;
  category: "Session" | "Code & Diff" | "Tools & MCP" | "Safety";
  summary: string;
  example: string;
  playgroundPrompt: string;
}

export interface ComparisonRow {
  capability: string;
  swordcli: string;
  claudeCode: string;
  antigravity: string;
  codexCli: string;
}

export type ForumCategory =
  | "General"
  | "Feature Request"
  | "Bug Report"
  | "Pull Request"
  | "Showcase";

export interface ForumPostDoc {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  title: string;
  body: string;
  category: ForumCategory;
  visibility: "public";
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ForumCommentDoc {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  body: string;
  visibility: "public";
  createdAtMs: number;
}
