import type {
  AgentScenario,
  CliCommandDoc,
  ComparisonRow,
  InstallMethod,
  ModelOption,
} from "./types";

export const COMMUNITY_LINKS = {
  telegramUrl: "https://t.me/swordcli",
  telegramHandle: "@swordcli",
  githubUrl: "https://github.com/BayazidHabibSiddikee/swordcli",
  githubPrUrl: "https://github.com/BayazidHabibSiddikee/swordcli/pulls",
  githubIssuesUrl: "https://github.com/BayazidHabibSiddikee/swordcli/issues",
} as const;

export const INSTALL_METHODS: InstallMethod[] = [
  {
    id: "macos",
    label: "macOS",
    shellLabel: "Homebrew (Apple Silicon & Intel)",
    command: "brew install swordcli/tap/sword",
    altLabel: "Shell script",
    altCommand: "curl -fsSL https://swordcli.dev/install.sh | sh",
    note: "Native universal binary for macOS 13+ with ripgrep and tree-sitter bundled.",
  },
  {
    id: "windows",
    label: "Windows",
    shellLabel: "PowerShell (Windows 10 / 11)",
    command: "irm https://swordcli.dev/install.ps1 | iex",
    altLabel: "WinGet",
    altCommand: "winget install SwordCLI.Agent",
    note: "Native Windows binary with PowerShell, Command Prompt, and WSL2 support.",
  },
  {
    id: "linux",
    label: "Linux",
    shellLabel: "Shell script (x86_64 & arm64)",
    command: "curl -fsSL https://swordcli.dev/install.sh | sh",
    altLabel: "Cargo",
    altCommand: "cargo install swordcli-agent",
    note: "Static binary verified by SHA-256 with Bubblewrap sandbox support.",
  },
  {
    id: "npm",
    label: "npm",
    shellLabel: "Cross-platform (Node.js 20+)",
    command: "npm install -g @swordcli/agent",
    altLabel: "Bun",
    altCommand: "bun add -g @swordcli/agent",
    note: "Works anywhere Node.js 20+ or Bun is installed on macOS, Windows, or Linux.",
  },
];

export const MODEL_OPTIONS: { id: ModelOption; label: string; provider: string }[] = [
  { id: "claude-sonnet-4.5", label: "Claude Sonnet 4.5", provider: "Anthropic" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro", provider: "Google" },
  { id: "gpt-5-codex", label: "GPT-5 Codex", provider: "OpenAI" },
  { id: "ollama/qwen3-coder", label: "Qwen3 Coder 32B", provider: "Local Ollama" },
];

export const AGENT_SCENARIOS: AgentScenario[] = [
  {
    id: "auth-race",
    label: "Fix Auth Race Condition",
    repo: "acme/checkout-api",
    branch: "fix/session-refresh-lock",
    prompt:
      "Users are getting logged out when two API requests hit an expired JWT at the same time. Deduplicate refresh calls and add a regression test.",
    reasoning:
      "Inspecting token refresh middleware and session store to locate concurrent rotation without an in-flight lock.",
    steps: [
      {
        id: "s1",
        tool: "Grep",
        target: "rotateRefreshToken",
        detail: "Found 4 references across src/auth/session.ts and src/middleware/auth.ts",
      },
      {
        id: "s2",
        tool: "Read",
        target: "src/auth/session.ts",
        detail: "Lines 42–118 · rotateRefreshToken invalidates prior token immediately",
      },
      {
        id: "s3",
        tool: "Edit",
        target: "src/auth/session.ts",
        detail: "Add per-user in-flight promise map to coalesce concurrent refreshes (+18 / -4)",
      },
      {
        id: "s4",
        tool: "Edit",
        target: "tests/auth/session.test.ts",
        detail: "Add concurrent Promise.all refresh test asserting single rotation (+24 / -0)",
      },
      {
        id: "s5",
        tool: "Bash",
        target: "npx vitest run tests/auth/session.test.ts",
        detail: "Run authentication unit & concurrency regression suite",
        output: "✓ tests/auth/session.test.ts (14 tests) 186ms\n  ✓ coalesces 5 concurrent refresh calls into one rotation",
        requiresApproval: true,
      },
    ],
    plan: [
      { id: "p1", label: "Trace concurrent refresh path across middleware", done: true },
      { id: "p2", label: "Add keyed in-flight lock with cleanup in finally block", done: true },
      { id: "p3", label: "Write parallel Promise.all regression test", done: true },
      { id: "p4", label: "Verify full auth test suite passes", done: true },
    ],
    diffs: [
      {
        path: "src/auth/session.ts",
        language: "TypeScript",
        additions: 18,
        deletions: 4,
        summary: "Coalesce concurrent refresh calls per session ID",
        lines: [
          { type: "context", oldLine: 44, newLine: 44, content: "import { issueTokenPair, revokeToken } from './jwt';" },
          { type: "add", newLine: 45, content: "const inFlightRefreshes = new Map<string, Promise<SessionTokens>>();" },
          { type: "context", oldLine: 45, newLine: 46, content: "" },
          { type: "context", oldLine: 46, newLine: 47, content: "export async function rotateRefreshToken(sessionId: string, token: string) {" },
          { type: "add", newLine: 48, content: "  const existing = inFlightRefreshes.get(sessionId);" },
          { type: "add", newLine: 49, content: "  if (existing) return existing;" },
          { type: "add", newLine: 50, content: "" },
          { type: "remove", oldLine: 47, content: "  const next = await issueTokenPair(sessionId, token);" },
          { type: "remove", oldLine: 48, content: "  await revokeToken(token);" },
          { type: "remove", oldLine: 49, content: "  return next;" },
          { type: "add", newLine: 51, content: "  const refreshPromise = (async () => {" },
          { type: "add", newLine: 52, content: "    const next = await issueTokenPair(sessionId, token);" },
          { type: "add", newLine: 53, content: "    await revokeToken(token, { gracePeriodMs: 2_000 });" },
          { type: "add", newLine: 54, content: "    return next;" },
          { type: "add", newLine: 55, content: "  })().finally(() => {" },
          { type: "add", newLine: 56, content: "    inFlightRefreshes.delete(sessionId);" },
          { type: "add", newLine: 57, content: "  });" },
          { type: "add", newLine: 58, content: "" },
          { type: "add", newLine: 59, content: "  inFlightRefreshes.set(sessionId, refreshPromise);" },
          { type: "add", newLine: 60, content: "  return refreshPromise;" },
          { type: "context", oldLine: 50, newLine: 61, content: "}" },
        ],
      },
      {
        path: "tests/auth/session.test.ts",
        language: "TypeScript",
        additions: 14,
        deletions: 0,
        summary: "Verify parallel requests share a single token rotation",
        lines: [
          { type: "add", newLine: 88, content: "it('coalesces 5 concurrent refresh calls into one rotation', async () => {" },
          { type: "add", newLine: 89, content: "  const spy = vi.spyOn(jwt, 'issueTokenPair');" },
          { type: "add", newLine: 90, content: "  const calls = Array.from({ length: 5 }, () =>" },
          { type: "add", newLine: 91, content: "    rotateRefreshToken('sess_42', 'rt_expired')" },
          { type: "add", newLine: 92, content: "  );" },
          { type: "add", newLine: 93, content: "  const results = await Promise.all(calls);" },
          { type: "add", newLine: 94, content: "  expect(spy).toHaveBeenCalledTimes(1);" },
          { type: "add", newLine: 95, content: "  expect(new Set(results.map((r) => r.accessToken)).size).toBe(1);" },
          { type: "add", newLine: 96, content: "});" },
        ],
      },
    ],
    resultSummary:
      "Fixed concurrent token refresh logout race in src/auth/session.ts with a per-session in-flight lock and 2s revocation grace window. All 14 auth tests pass.",
    metrics: {
      filesChanged: 2,
      testsPassed: "14 / 14",
      duration: "6.4s",
      tokensUsed: "9.2k",
    },
  },
  {
    id: "sql-n-plus-one",
    label: "Optimize SQL N+1 Query",
    repo: "acme/billing-core",
    branch: "perf/invoice-batch-loader",
    prompt:
      "GET /v2/invoices is taking 410ms on accounts with 100+ line items. Profile the query, eliminate the N+1 loop, and add the right Postgres index.",
    reasoning:
      "Inspecting invoice repository queries and schema indexes via Postgres MCP to identify sequential line-item lookups.",
    steps: [
      {
        id: "q1",
        tool: "MCP",
        target: "postgres.explain_query",
        detail: "EXPLAIN ANALYZE shows 101 sequential scans on invoice_line_items (412ms total)",
      },
      {
        id: "q2",
        tool: "Read",
        target: "src/db/repositories/invoices.ts",
        detail: "Lines 19–64 · Promise.all maps over invoices firing 1 query per invoice",
      },
      {
        id: "q3",
        tool: "Edit",
        target: "src/db/repositories/invoices.ts",
        detail: "Replace loop with single lateral/IN batch query grouped in memory (+16 / -11)",
      },
      {
        id: "q4",
        tool: "Edit",
        target: "drizzle/0014_invoice_items_idx.sql",
        detail: "Create composite index (invoice_id, sort_order) concurrently (+3 / -0)",
      },
      {
        id: "q5",
        tool: "Bash",
        target: "npm run bench:invoices -- --rows 120",
        detail: "Benchmark p95 latency against local Postgres container",
        output: "Before: p50 389ms · p95 412ms (101 queries)\nAfter:  p50  14ms · p95  19ms (2 queries · -95.3%)",
        requiresApproval: true,
      },
    ],
    plan: [
      { id: "qp1", label: "Profile slow route with Postgres MCP EXPLAIN", done: true },
      { id: "qp2", label: "Batch line-item fetch with single ANY($1) query", done: true },
      { id: "qp3", label: "Add CONCURRENTLY composite index migration", done: true },
      { id: "qp4", label: "Re-run benchmark and verify query count", done: true },
    ],
    diffs: [
      {
        path: "src/db/repositories/invoices.ts",
        language: "TypeScript",
        additions: 16,
        deletions: 11,
        summary: "Replace per-invoice N+1 lookup with batched ANY($1) query",
        lines: [
          { type: "context", oldLine: 26, newLine: 26, content: "export async function listInvoicesWithItems(orgId: string) {" },
          { type: "context", oldLine: 27, newLine: 27, content: "  const invoices = await db.query(SQL_LIST_INVOICES, [orgId]);" },
          { type: "remove", oldLine: 28, content: "  return Promise.all(" },
          { type: "remove", oldLine: 29, content: "    invoices.map(async (inv) => ({" },
          { type: "remove", oldLine: 30, content: "      ...inv," },
          { type: "remove", oldLine: 31, content: "      items: await db.query(SQL_ITEMS_BY_INVOICE, [inv.id])," },
          { type: "remove", oldLine: 32, content: "    }))" },
          { type: "remove", oldLine: 33, content: "  );" },
          { type: "add", newLine: 28, content: "  if (invoices.length === 0) return [];" },
          { type: "add", newLine: 29, content: "  const ids = invoices.map((inv) => inv.id);" },
          { type: "add", newLine: 30, content: "  const allItems = await db.query(SQL_ITEMS_BY_INVOICE_IDS, [ids]);" },
          { type: "add", newLine: 31, content: "  const grouped = Map.groupBy(allItems, (item) => item.invoice_id);" },
          { type: "add", newLine: 32, content: "  return invoices.map((inv) => ({" },
          { type: "add", newLine: 33, content: "    ...inv," },
          { type: "add", newLine: 34, content: "    items: grouped.get(inv.id) ?? []," },
          { type: "add", newLine: 35, content: "  }));" },
          { type: "context", oldLine: 34, newLine: 36, content: "}" },
        ],
      },
      {
        path: "drizzle/0014_invoice_items_idx.sql",
        language: "SQL",
        additions: 3,
        deletions: 0,
        summary: "Zero-downtime composite index for batched line-item lookup",
        lines: [
          { type: "add", newLine: 1, content: "CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_invoice_items_lookup" },
          { type: "add", newLine: 2, content: "  ON invoice_line_items (invoice_id, sort_order);" },
        ],
      },
    ],
    resultSummary:
      "Eliminated 101-query N+1 loop and added concurrent composite index. Benchmark p95 dropped from 412ms to 19ms across 120-row accounts.",
    metrics: {
      filesChanged: 2,
      testsPassed: "9 / 9",
      duration: "8.1s",
      tokensUsed: "11.6k",
    },
  },
  {
    id: "rest-to-trpc",
    label: "Migrate REST to tRPC",
    repo: "acme/web-console",
    branch: "refactor/trpc-deployments",
    prompt:
      "Convert /api/deployments GET and POST handlers into a typed tRPC router with Zod validation and update the React dashboard hook.",
    reasoning:
      "Mapping existing Express route types, shared schema conventions, and client fetch callers before migrating.",
    steps: [
      {
        id: "t1",
        tool: "Read",
        target: "src/server/routes/deployments.ts",
        detail: "Lines 1–78 · Parses query filters and triggers deployment job",
      },
      {
        id: "t2",
        tool: "Edit",
        target: "src/server/trpc/routers/deployments.ts",
        detail: "Create typed list & trigger procedures with strict Zod input (+34 / -0)",
      },
      {
        id: "t3",
        tool: "Edit",
        target: "src/hooks/useDeployments.ts",
        detail: "Replace untyped fetch() wrapper with trpc.deployments.list.useQuery (+9 / -18)",
      },
      {
        id: "t4",
        tool: "Bash",
        target: "npx tsc --noEmit && npm run test:contracts",
        detail: "Type-check full monorepo and verify contract schemas",
        output: "tsc --noEmit: 0 errors\n✓ contract tests (22 passed) in 1.1s",
        requiresApproval: true,
      },
    ],
    plan: [
      { id: "tp1", label: "Audit REST handler inputs & error codes", done: true },
      { id: "tp2", label: "Generate tRPC router with Zod validation", done: true },
      { id: "tp3", label: "Update React hook & remove manual fetch types", done: true },
      { id: "tp4", label: "Verify zero TypeScript errors across client & server", done: true },
    ],
    diffs: [
      {
        path: "src/server/trpc/routers/deployments.ts",
        language: "TypeScript",
        additions: 22,
        deletions: 0,
        summary: "End-to-end typed deployment procedures",
        lines: [
          { type: "add", newLine: 1, content: "import { z } from 'zod';" },
          { type: "add", newLine: 2, content: "import { protectedProcedure, router } from '../init';" },
          { type: "add", newLine: 3, content: "" },
          { type: "add", newLine: 4, content: "export const deploymentsRouter = router({" },
          { type: "add", newLine: 5, content: "  list: protectedProcedure" },
          { type: "add", newLine: 6, content: "    .input(z.object({ env: z.enum(['prod', 'staging']).optional() }))" },
          { type: "add", newLine: 7, content: "    .query(({ ctx, input }) => ctx.deployments.list(input.env))," },
          { type: "add", newLine: 8, content: "  trigger: protectedProcedure" },
          { type: "add", newLine: 9, content: "    .input(z.object({ commitSha: z.string().length(40), env: z.enum(['prod', 'staging']) }))" },
          { type: "add", newLine: 10, content: "    .mutation(({ ctx, input }) => ctx.deployments.enqueue(input))," },
          { type: "add", newLine: 11, content: "});" },
        ],
      },
      {
        path: "src/hooks/useDeployments.ts",
        language: "TypeScript",
        additions: 6,
        deletions: 12,
        summary: "Swap manual fetch state for typed tRPC query hook",
        lines: [
          { type: "remove", oldLine: 4, content: "export function useDeployments(env?: string) {" },
          { type: "remove", oldLine: 5, content: "  const [data, setData] = useState<any[]>([]);" },
          { type: "remove", oldLine: 6, content: "  useEffect(() => { fetch(`/api/deployments?env=${env ?? ''}`).then(...); }, [env]);" },
          { type: "remove", oldLine: 7, content: "  return { data };" },
          { type: "add", newLine: 4, content: "export function useDeployments(env?: 'prod' | 'staging') {" },
          { type: "add", newLine: 5, content: "  return trpc.deployments.list.useQuery({ env }, { staleTime: 15_000 });" },
          { type: "context", oldLine: 8, newLine: 6, content: "}" },
        ],
      },
    ],
    resultSummary:
      "Migrated deployment endpoints to tRPC with full Zod validation and updated client hooks. TypeScript compiler returned 0 errors.",
    metrics: {
      filesChanged: 3,
      testsPassed: "22 / 22",
      duration: "9.8s",
      tokensUsed: "14.1k",
    },
  },
  {
    id: "e2e-checkout",
    label: "Write E2E Test Suite",
    repo: "acme/storefront",
    branch: "test/checkout-playwright",
    prompt:
      "Add Playwright E2E coverage for cart promo codes and invalid card recovery, then run headless Chromium to confirm.",
    reasoning:
      "Checking checkout DOM test IDs and payment mock fixtures before authoring Playwright specs.",
    steps: [
      {
        id: "e1",
        tool: "Grep",
        target: "data-testid=\"checkout-",
        detail: "Located 11 test selectors in src/components/CheckoutForm.tsx",
      },
      {
        id: "e2",
        tool: "Edit",
        target: "e2e/checkout.spec.ts",
        detail: "Author promo discount & declined card recovery scenarios (+41 / -0)",
      },
      {
        id: "e3",
        tool: "Bash",
        target: "npx playwright test e2e/checkout.spec.ts --project=chromium",
        detail: "Execute headless Chromium specs in isolated sandbox",
        output: "Running 3 tests using 3 workers\n  ✓ applies SAVE20 promo code and recalculates subtotal (1.4s)\n  ✓ preserves cart state after declined card retry (1.8s)\n  ✓ completes order and renders receipt ID (1.2s)\n3 passed (4.6s)",
        requiresApproval: true,
      },
    ],
    plan: [
      { id: "ep1", label: "Collect deterministic checkout test IDs", done: true },
      { id: "ep2", label: "Write promo & payment retry Playwright specs", done: true },
      { id: "ep3", label: "Run headless Chromium verification", done: true },
    ],
    diffs: [
      {
        path: "e2e/checkout.spec.ts",
        language: "TypeScript",
        additions: 24,
        deletions: 0,
        summary: "Playwright specs for promo calculation and card retry",
        lines: [
          { type: "add", newLine: 1, content: "import { test, expect } from '@playwright/test';" },
          { type: "add", newLine: 2, content: "" },
          { type: "add", newLine: 3, content: "test('applies SAVE20 promo code and recalculates subtotal', async ({ page }) => {" },
          { type: "add", newLine: 4, content: "  await page.goto('/checkout?seed=cart-standard');" },
          { type: "add", newLine: 5, content: "  await page.getByTestId('checkout-promo-input').fill('SAVE20');" },
          { type: "add", newLine: 6, content: "  await page.getByRole('button', { name: 'Apply' }).click();" },
          { type: "add", newLine: 7, content: "  await expect(page.getByTestId('checkout-total')).toHaveText('$96.00');" },
          { type: "add", newLine: 8, content: "});" },
          { type: "add", newLine: 9, content: "" },
          { type: "add", newLine: 10, content: "test('preserves cart state after declined card retry', async ({ page }) => {" },
          { type: "add", newLine: 11, content: "  await page.goto('/checkout?card=decline-once');" },
          { type: "add", newLine: 12, content: "  await page.getByTestId('checkout-submit').click();" },
          { type: "add", newLine: 13, content: "  await expect(page.getByRole('alert')).toContainText('Card declined');" },
          { type: "add", newLine: 14, content: "  await expect(page.getByTestId('checkout-item-count')).toHaveText('2 items');" },
          { type: "add", newLine: 15, content: "});" },
        ],
      },
    ],
    resultSummary:
      "Added 3 Playwright checkout tests covering promo calculation, declined card recovery, and receipt rendering. All 3 passed in Chromium.",
    metrics: {
      filesChanged: 1,
      testsPassed: "3 / 3",
      duration: "7.3s",
      tokensUsed: "7.8k",
    },
  },
];

export const CLI_COMMANDS: CliCommandDoc[] = [
  {
    command: "/plan",
    category: "Session",
    summary: "Enter read-only architecture mode to draft a multi-file plan before writing code.",
    example: "sword > /plan split billing webhooks into idempotent workers",
    playgroundPrompt: "/plan",
  },
  {
    command: "/model",
    category: "Session",
    summary: "Switch active reasoning model mid-conversation without losing repo context.",
    example: "sword > /model gemini-2.5-pro",
    playgroundPrompt: "/model gemini-2.5-pro",
  },
  {
    command: "/compact",
    category: "Session",
    summary: "Summarize completed tool traces while preserving active diffs and architectural decisions.",
    example: "sword > /compact",
    playgroundPrompt: "/compact",
  },
  {
    command: "/diff",
    category: "Code & Diff",
    summary: "Inspect staged and unstaged agent patches with hunk-level approval controls.",
    example: "sword > /diff --stat",
    playgroundPrompt: "/diff",
  },
  {
    command: "/undo",
    category: "Code & Diff",
    summary: "Roll back the last agent edit checkpoint cleanly without touching unrelated Git work.",
    example: "sword > /undo 1",
    playgroundPrompt: "/undo",
  },
  {
    command: "/test",
    category: "Code & Diff",
    summary: "Auto-detect project test runner, execute affected specs, and feed failures back to the agent.",
    example: "sword > /test --affected",
    playgroundPrompt: "/test",
  },
  {
    command: "/mcp",
    category: "Tools & MCP",
    summary: "List connected Model Context Protocol servers (Postgres, GitHub, Linear, Sentry) and tool schemas.",
    example: "sword > /mcp status",
    playgroundPrompt: "/mcp",
  },
  {
    command: "sword run -p",
    category: "Tools & MCP",
    summary: "Headless non-interactive execution for GitHub Actions, CI autofix, and scripted refactors.",
    example: 'sword run -p "fix lint errors in PR" --json --max-turns 8',
    playgroundPrompt: "Fix lint warnings across changed PR files",
  },
  {
    command: "/sandbox",
    category: "Safety",
    summary: "Toggle OS-level filesystem & network isolation for untrusted build commands.",
    example: "sword > /sandbox strict",
    playgroundPrompt: "/sandbox",
  },
  {
    command: "/permissions",
    category: "Safety",
    summary: "Configure allowlists for read-only shell commands while requiring approval for writes and pushes.",
    example: "sword > /permissions allow 'git status,vitest'",
    playgroundPrompt: "/help",
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    capability: "Model Provider Freedom",
    swordcli: "Any provider + local Ollama/vLLM",
    claudeCode: "Anthropic Claude models",
    antigravity: "Gemini & partner models",
    codexCli: "OpenAI models & compatible endpoints",
  },
  {
    capability: "Whole-Repo Indexing",
    swordcli: "Local AST symbol graph + ripgrep",
    claudeCode: "Agentic grep & glob traversal",
    antigravity: "Workspace index + agent tools",
    codexCli: "Agentic shell & file traversal",
  },
  {
    capability: "Execution Sandbox",
    swordcli: "Seatbelt / Bubblewrap + Docker mode",
    claudeCode: "Permission prompts + sandbox mode",
    antigravity: "Managed cloud & local sandboxes",
    codexCli: "OS sandbox (Seatbelt / Landlock)",
  },
  {
    capability: "Instant Edit Checkpoints",
    swordcli: "Built-in per-turn /undo snapshots",
    claudeCode: "Rewind checkpoints",
    antigravity: "Task-level review & revert",
    codexCli: "Git worktree & patch rollback",
  },
  {
    capability: "MCP Tool Protocol",
    swordcli: "Native stdio & SSE via sword.json",
    claudeCode: "Native MCP support",
    antigravity: "Native MCP & IDE tool bridges",
    codexCli: "Native MCP support",
  },
  {
    capability: "Headless CI & JSON Stream",
    swordcli: "Built-in sword run --json",
    claudeCode: "Headless -p print mode",
    antigravity: "Agent task automation",
    codexCli: "codex exec non-interactive mode",
  },
  {
    capability: "Pricing & License",
    swordcli: "Open-source CLI (MIT) · BYO API key",
    claudeCode: "Anthropic subscription or API",
    antigravity: "Google developer workspace",
    codexCli: "Open-source CLI · OpenAI account/API",
  },
];

export const MCP_CONFIG_SNIPPET = `{
  "model": "claude-sonnet-4.5",
  "sandbox": "workspace-write",
  "checkpoints": true,
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": { "DATABASE_URL": "$DATABASE_URL" }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"]
    }
  }
}`;
