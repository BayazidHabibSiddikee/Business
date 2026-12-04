"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  CornerDownLeft,
  FileCode2,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { AGENT_SCENARIOS, MODEL_OPTIONS } from "./data";
import type {
  AgentScenario,
  FileDiff,
  ModelOption,
  PlanTask,
  TerminalEntry,
  TrustMode,
} from "./types";

interface AgentPlaygroundProps {
  externalCommand: { text: string; nonce: number } | null;
}

function buildCustomScenario(prompt: string): {
  entries: TerminalEntry[];
  diffs: FileDiff[];
  plan: PlanTask[];
  metrics: AgentScenario["metrics"];
} {
  const lower = prompt.toLowerCase();
  const inferredFile = lower.includes("auth") || lower.includes("login")
    ? "src/middleware/rateLimit.ts"
    : lower.includes("sql") || lower.includes("db") || lower.includes("query")
      ? "src/db/queries.ts"
      : lower.includes("test")
        ? "tests/agent-generated.test.ts"
        : "src/app/handler.ts";

  const customDiff: FileDiff = {
    path: inferredFile,
    language: "TypeScript",
    additions: 14,
    deletions: 2,
    summary: `Applied requested change: ${prompt.slice(0, 64)}`,
    lines: [
      { type: "context", oldLine: 11, newLine: 11, content: "import { createContext } from './context';" },
      { type: "add", newLine: 12, content: "import { withGuard } from './guards';" },
      { type: "context", oldLine: 12, newLine: 13, content: "" },
      { type: "remove", oldLine: 13, content: "export async function executeTask(input: TaskInput) {" },
      { type: "remove", oldLine: 14, content: "  return runDirect(input);" },
      { type: "add", newLine: 14, content: "export async function executeTask(input: TaskInput) {" },
      { type: "add", newLine: 15, content: "  const ctx = createContext(input);" },
      { type: "add", newLine: 16, content: "  return withGuard(ctx, async () => {" },
      { type: "add", newLine: 17, content: "    const verified = await validatePayload(input);" },
      { type: "add", newLine: 18, content: "    return runDirect(verified);" },
      { type: "add", newLine: 19, content: "  });" },
      { type: "context", oldLine: 15, newLine: 20, content: "}" },
    ],
  };

  const now = Date.now();
  return {
    entries: [
      { id: `${now}-u`, kind: "user", text: prompt },
      {
        id: `${now}-a`,
        kind: "assistant",
        text: `Scanning repository symbol graph to locate files related to "${prompt}".`,
      },
      {
        id: `${now}-t1`,
        kind: "tool",
        tool: "Grep",
        target: inferredFile.split("/").pop() ?? "handler.ts",
        text: `Mapped 3 call sites and verified existing exports in ${inferredFile}`,
      },
      {
        id: `${now}-t2`,
        kind: "tool",
        tool: "Edit",
        target: inferredFile,
        text: "Patched implementation with input validation guard (+14 / -2)",
      },
      {
        id: `${now}-t3`,
        kind: "tool",
        tool: "Bash",
        target: "npm test -- --runInBand",
        text: "Executed unit test suite against patched module",
        output: `✓ ${inferredFile} checks passed (8 tests · 214ms)`,
      },
      {
        id: `${now}-r`,
        kind: "result",
        text: `Updated ${inferredFile} and created checkpoint #chk-${String(now).slice(-4)}. Use /diff to inspect or /undo to revert.`,
      },
    ],
    diffs: [customDiff],
    plan: [
      { id: "cp1", label: "Index relevant symbols and call sites", done: true },
      { id: "cp2", label: `Apply scoped diff to ${inferredFile}`, done: true },
      { id: "cp3", label: "Verify test suite & create rollback checkpoint", done: true },
    ],
    metrics: {
      filesChanged: 1,
      testsPassed: "8 / 8",
      duration: "4.2s",
      tokensUsed: "6.4k",
    },
  };
}

export function AgentPlayground({ externalCommand }: AgentPlaygroundProps) {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    AGENT_SCENARIOS[0].id
  );
  const [model, setModel] = useState<ModelOption>("claude-sonnet-4.5");
  const [trustMode, setTrustMode] = useState<TrustMode>("ask");
  const [inspectorTab, setInspectorTab] = useState<"diff" | "plan">("diff");
  const [selectedDiffIdx, setSelectedDiffIdx] = useState<number>(0);

  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [activeDiffs, setActiveDiffs] = useState<FileDiff[]>(
    AGENT_SCENARIOS[0].diffs
  );
  const [activePlan, setActivePlan] = useState<PlanTask[]>(
    AGENT_SCENARIOS[0].plan
  );
  const [activeMetrics, setActiveMetrics] = useState<AgentScenario["metrics"]>(
    AGENT_SCENARIOS[0].metrics
  );
  const [patchStatus, setPatchStatus] = useState<"applied" | "reverted">(
    "applied"
  );
  const [pendingStepId, setPendingStepId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>("");

  const terminalScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  const activeScenario =
    AGENT_SCENARIOS.find((s) => s.id === activeScenarioId) ??
    AGENT_SCENARIOS[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const runScenario = (scenario: AgentScenario, modeOverride?: TrustMode) => {
    clearTimers();
    const effectiveMode = modeOverride ?? trustMode;
    setActiveScenarioId(scenario.id);
    setSelectedDiffIdx(0);
    setActiveDiffs(scenario.diffs);
    setActiveMetrics(scenario.metrics);
    setPatchStatus("applied");
    setPendingStepId(null);
    setIsStreaming(true);

    setActivePlan(scenario.plan.map((task) => ({ ...task, done: false })));

    const initial: TerminalEntry[] = [
      { id: `${scenario.id}-u`, kind: "user", text: scenario.prompt },
      { id: `${scenario.id}-a`, kind: "assistant", text: scenario.reasoning },
    ];
    setEntries(initial);

    let delay = 260;
    let pausedForApproval = false;

    scenario.steps.forEach((step, idx) => {
      if (pausedForApproval) return;

      if (effectiveMode === "plan" && (step.tool === "Edit" || step.tool === "Bash")) {
        pausedForApproval = true;
        const t = window.setTimeout(() => {
          setEntries((prev) => [
            ...prev,
            {
              id: `${scenario.id}-plan-stop`,
              kind: "system",
              text: "Plan mode active: drafted changes without modifying files or executing shell commands. Switch to Ask on Shell or Auto-Sandbox to execute.",
            },
          ]);
          setActivePlan(
            scenario.plan.map((task, pIdx) => ({ ...task, done: pIdx === 0 }))
          );
          setIsStreaming(false);
        }, delay);
        timersRef.current.push(t);
        return;
      }

      if (effectiveMode === "ask" && step.requiresApproval) {
        pausedForApproval = true;
        const t = window.setTimeout(() => {
          setEntries((prev) => [
            ...prev,
            {
              id: `${scenario.id}-approval-${step.id}`,
              kind: "approval",
              tool: step.tool,
              target: step.target,
              text: step.detail,
              output: step.output,
              approved: "pending",
            },
          ]);
          setPendingStepId(`${scenario.id}-approval-${step.id}`);
          setActivePlan(
            scenario.plan.map((task, pIdx) => ({
              ...task,
              done: pIdx < scenario.plan.length - 1,
            }))
          );
          setIsStreaming(false);
        }, delay);
        timersRef.current.push(t);
        return;
      }

      const t = window.setTimeout(() => {
        setEntries((prev) => [
          ...prev,
          {
            id: `${scenario.id}-${step.id}`,
            kind: "tool",
            tool: step.tool,
            target: step.target,
            text: step.detail,
            output: step.output,
          },
        ]);
        setActivePlan(
          scenario.plan.map((task, pIdx) => ({
            ...task,
            done: pIdx <= idx,
          }))
        );
      }, delay);
      timersRef.current.push(t);
      delay += 260;
    });

    if (!pausedForApproval) {
      const finishTimer = window.setTimeout(() => {
        setEntries((prev) => [
          ...prev,
          {
            id: `${scenario.id}-done`,
            kind: "result",
            text: scenario.resultSummary,
          },
        ]);
        setActivePlan(scenario.plan.map((task) => ({ ...task, done: true })));
        setIsStreaming(false);
      }, delay + 140);
      timersRef.current.push(finishTimer);
    }
  };

  useEffect(() => {
    runScenario(AGENT_SCENARIOS[0], "ask");
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (terminalScrollRef.current) {
      terminalScrollRef.current.scrollTop =
        terminalScrollRef.current.scrollHeight;
    }
  }, [entries]);

  const handleApproval = (entryId: string, allow: boolean) => {
    setEntries((prev) => {
      const updated = prev.map((entry) =>
        entry.id === entryId
          ? { ...entry, approved: allow ? ("approved" as const) : ("denied" as const) }
          : entry
      );
      if (allow) {
        return [
          ...updated,
          {
            id: `${entryId}-res`,
            kind: "result",
            text: activeScenario.resultSummary,
          },
        ];
      }
      return [
        ...updated,
        {
          id: `${entryId}-deny`,
          kind: "system",
          text: "Command skipped by user. File patches remain staged in the Diff Inspector.",
        },
      ];
    });
    if (allow) {
      setActivePlan((prev) => prev.map((t) => ({ ...t, done: true })));
    }
    setPendingStepId(null);
  };

  const executePrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    clearTimers();
    setPendingStepId(null);
    setIsStreaming(false);

    const now = Date.now();

    if (trimmed === "/clear") {
      setEntries([
        {
          id: `${now}-sys`,
          kind: "system",
          text: "Cleared terminal scrollback. Repository index and active checkpoints remain intact.",
        },
      ]);
      return;
    }

    if (trimmed === "/help") {
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-h`,
          kind: "system",
          text: "Available slash commands: /plan · /model <name> · /diff · /undo · /compact · /mcp · /test · /sandbox · /clear — or type any repository task in plain English.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/model")) {
      const arg = trimmed.replace("/model", "").trim();
      const matched = MODEL_OPTIONS.find(
        (m) =>
          m.id.toLowerCase().includes(arg.toLowerCase()) ||
          m.label.toLowerCase().includes(arg.toLowerCase())
      );
      if (arg && matched) {
        setModel(matched.id);
        setEntries((prev) => [
          ...prev,
          { id: `${now}-u`, kind: "user", text: trimmed },
          {
            id: `${now}-m`,
            kind: "result",
            text: `Switched active model to ${matched.label} (${matched.provider}) while keeping current repository context.`,
          },
        ]);
      } else {
        setEntries((prev) => [
          ...prev,
          { id: `${now}-u`, kind: "user", text: trimmed },
          {
            id: `${now}-m`,
            kind: "system",
            text: `Current model: ${model}. Available: ${MODEL_OPTIONS.map((m) => m.id).join(", ")}`,
          },
        ]);
      }
      return;
    }

    if (trimmed.startsWith("/plan")) {
      setTrustMode("plan");
      setInspectorTab("plan");
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-p`,
          kind: "system",
          text: "Switched to Plan Only mode. SwordCLI will inspect files and propose edits without modifying the working tree.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/sandbox")) {
      setTrustMode("sandbox");
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-sb`,
          kind: "result",
          text: "Auto-Sandbox enabled: file writes and test commands run inside an isolated workspace container with per-turn checkpoints.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/diff")) {
      setInspectorTab("diff");
      const summary = activeDiffs
        .map((d) => `${d.path} (+${d.additions} / -${d.deletions})`)
        .join(" · ");
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-d`,
          kind: "tool",
          tool: "Read",
          target: "git diff --stat",
          text: summary || "Working tree clean.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/undo")) {
      setPatchStatus("reverted");
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-un`,
          kind: "result",
          text: "Reverted last agent edit checkpoint cleanly. Working tree restored to prior snapshot.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/compact")) {
      setEntries([
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-c`,
          kind: "result",
          text: "Compacted conversation history from 11.4k tokens down to 1.8k tokens. Preserved active diff summary and repository symbol map.",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/mcp")) {
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-mcp`,
          kind: "tool",
          tool: "MCP",
          target: "sword.json",
          text: "3 MCP servers connected: postgres (6 tools) · github (14 tools) · playwright (9 tools)",
        },
      ]);
      return;
    }

    if (trimmed.startsWith("/test")) {
      setEntries((prev) => [
        ...prev,
        { id: `${now}-u`, kind: "user", text: trimmed },
        {
          id: `${now}-ts`,
          kind: "tool",
          tool: "Bash",
          target: "vitest run --changed",
          text: "Detected affected test files from modified AST symbols",
          output: `✓ ${activeMetrics.testsPassed} tests passed in 1.12s`,
        },
      ]);
      return;
    }

    const custom = buildCustomScenario(trimmed);
    setEntries((prev) => [...prev, ...custom.entries]);
    setActiveDiffs(custom.diffs);
    setSelectedDiffIdx(0);
    setActivePlan(custom.plan);
    setActiveMetrics(custom.metrics);
    setPatchStatus("applied");
    setInspectorTab("diff");
  };

  useEffect(() => {
    if (externalCommand && externalCommand.text) {
      executePrompt(externalCommand.text);
      inputRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalCommand?.nonce]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executePrompt(inputValue);
    setInputValue("");
  };

  const currentDiff = activeDiffs[selectedDiffIdx] ?? activeDiffs[0];

  return (
    <section id="playground" className="mx-auto max-w-6xl px-6 py-16">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-400">
            Interactive Agent Sandbox · Live Diff &amp; Approval Flow
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
            Watch SwordCLI plan, edit, and verify across a real repository
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Execution trust mode"
            className="inline-flex items-center rounded-md border border-zinc-800 bg-[#111114] p-1"
          >
            {(
              [
                { id: "plan", label: "Plan Only" },
                { id: "ask", label: "Ask on Shell" },
                { id: "sandbox", label: "Auto-Sandbox" },
              ] as { id: TrustMode; label: string }[]
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setTrustMode(mode.id);
                  runScenario(activeScenario, mode.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  trustMode === mode.id
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <label className="sr-only" htmlFor="playground-model-select">
            Select AI model
          </label>
          <select
            id="playground-model-select"
            value={model}
            onChange={(e) => setModel(e.target.value as ModelOption)}
            className="min-h-9 rounded-md border border-zinc-800 bg-[#111114] px-3 py-1.5 font-mono text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
          >
            {MODEL_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} ({opt.provider})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scenario Switcher Tabs */}
      <div className="mb-4 flex items-center justify-between gap-4 overflow-x-auto pb-1">
        <div className="flex items-center gap-2">
          {AGENT_SCENARIOS.map((scenario) => {
            const active = scenario.id === activeScenarioId;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => runScenario(scenario)}
                className={`min-h-9 px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "border-amber-500/60 bg-amber-500/10 text-amber-200"
                    : "border-zinc-800/80 bg-[#111114] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                {scenario.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => runScenario(activeScenario)}
          className="inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 rounded-md border border-zinc-800/80 bg-[#111114] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Replay Task
        </button>
      </div>

      {/* Main Split Workspace Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-zinc-800 bg-[#111114] overflow-hidden">
        {/* Left Pane: Interactive Terminal */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-zinc-800">
          {/* Terminal Top Metadata Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-zinc-800/80 bg-[#0d0d10] px-4 py-3 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <Terminal className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
              <span className="text-zinc-200 truncate">{activeScenario.repo}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{activeScenario.branch}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-zinc-500">
              <span>{model}</span>
            </div>
          </div>

          {/* Terminal Output Stream */}
          <div
            ref={terminalScrollRef}
            className="flex-1 min-h-[420px] max-h-[480px] overflow-y-auto p-5 space-y-4 font-mono text-[13px] leading-relaxed"
          >
            {entries.map((entry) => {
              if (entry.kind === "user") {
                return (
                  <div key={entry.id} className="flex items-start gap-2.5">
                    <span className="text-amber-400 select-none shrink-0 font-semibold">
                      sword &gt;
                    </span>
                    <p className="text-zinc-100 whitespace-pre-wrap">{entry.text}</p>
                  </div>
                );
              }

              if (entry.kind === "assistant") {
                return (
                  <p key={entry.id} className="text-zinc-400 pl-0.5">
                    {entry.text}
                  </p>
                );
              }

              if (entry.kind === "tool") {
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-zinc-800/90 bg-[#0b0b0e] px-3.5 py-2.5 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-amber-400">
                        {entry.tool}
                      </span>
                      <span className="text-zinc-500" aria-hidden="true">
                        /
                      </span>
                      <span className="text-zinc-200 truncate">{entry.target}</span>
                    </div>
                    <p className="text-xs text-zinc-400">{entry.text}</p>
                    {entry.output && (
                      <pre className="mt-2 overflow-x-auto border-t border-zinc-800/70 pt-2 text-xs text-emerald-400 whitespace-pre-wrap">
                        {entry.output}
                      </pre>
                    )}
                  </div>
                );
              }

              if (entry.kind === "approval") {
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/[0.06] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-amber-300">
                        Permission Required · {entry.tool}
                      </span>
                      <span className="text-zinc-400">
                        {entry.approved === "pending"
                          ? "Awaiting confirmation"
                          : entry.approved === "approved"
                            ? "Approved"
                            : "Denied"}
                      </span>
                    </div>
                    <div className="rounded bg-[#09090b] px-3 py-2 text-xs text-zinc-100 border border-zinc-800">
                      $ {entry.target}
                    </div>
                    <p className="text-xs text-zinc-400">{entry.text}</p>

                    {entry.approved === "pending" ? (
                      <div className="flex items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApproval(entry.id, true)}
                          className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve Command
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApproval(entry.id, false)}
                          className="inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-zinc-300 border border-zinc-700 hover:bg-zinc-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Deny
                        </button>
                      </div>
                    ) : entry.approved === "approved" && entry.output ? (
                      <pre className="overflow-x-auto border-t border-zinc-800/80 pt-2 text-xs text-emerald-400 whitespace-pre-wrap">
                        {entry.output}
                      </pre>
                    ) : null}
                  </div>
                );
              }

              if (entry.kind === "result") {
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.05] px-3.5 py-2.5 text-zinc-200 text-xs leading-relaxed"
                  >
                    <span className="font-semibold text-emerald-400 mr-2">
                      Completed
                    </span>
                    {entry.text}
                  </div>
                );
              }

              return (
                <p
                  key={entry.id}
                  className="text-xs text-zinc-400 border-t border-zinc-800/70 pt-2.5"
                >
                  {entry.text}
                </p>
              );
            })}

            {isStreaming && (
              <p className="text-xs text-zinc-500">Running tool step…</p>
            )}
          </div>

          {/* Interactive Prompt Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-zinc-800 bg-[#0d0d10] p-3"
          >
            <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-[#09090b] px-3 py-1.5 focus-within:border-amber-500/60 transition-colors">
              <ChevronRight
                className="h-4 w-4 text-amber-400 shrink-0"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask SwordCLI to edit code, or try /help, /diff, /undo, /mcp…"
                aria-label="SwordCLI prompt input"
                className="w-full bg-transparent py-1.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send prompt"
                className="inline-flex min-h-8 items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Run
                <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] font-mono text-zinc-500">
              <span>Quick commands:</span>
              {["/plan", "/diff", "/mcp", "/compact", "/undo"].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => executePrompt(cmd)}
                  className="text-zinc-400 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Right Pane: Live Diff & Plan Inspector */}
        <div className="lg:col-span-5 flex flex-col bg-[#0e0e12]">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-2.5">
            <div className="flex items-center gap-1 rounded-md bg-[#09090b] p-0.5 border border-zinc-800">
              <button
                type="button"
                onClick={() => setInspectorTab("diff")}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inspectorTab === "diff"
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Unified Diff ({activeDiffs.length})
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("plan")}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inspectorTab === "plan"
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Execution Plan
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setPatchStatus((prev) =>
                  prev === "applied" ? "reverted" : "applied"
                )
              }
              className="inline-flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {patchStatus === "applied" ? "Revert" : "Re-apply"}
            </button>
          </div>

          {inspectorTab === "diff" ? (
            <div className="flex flex-1 flex-col min-h-[420px]">
              {/* File Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto border-b border-zinc-800/70 px-3 py-2 bg-[#0b0b0e]">
                {activeDiffs.map((file, idx) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedDiffIdx(idx)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      idx === selectedDiffIdx
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <span>{file.path.split("/").pop()}</span>
                    <span className="text-emerald-400 tabular-nums">
                      +{file.additions}
                    </span>
                    {file.deletions > 0 && (
                      <span className="text-rose-400 tabular-nums">
                        -{file.deletions}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {currentDiff && (
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-zinc-400 border-b border-zinc-800/60">
                    <span className="font-mono truncate">{currentDiff.path}</span>
                    <span className="shrink-0 font-mono text-zinc-500">
                      {patchStatus === "applied" ? "Staged" : "Reverted"}
                    </span>
                  </div>

                  <div className="flex-1 max-h-[340px] overflow-auto font-mono text-[12px] leading-6 py-2">
                    {currentDiff.lines.map((line, i) => {
                      const rowClass =
                        patchStatus === "reverted"
                          ? "text-zinc-500 opacity-60"
                          : line.type === "add"
                            ? "bg-emerald-500/10 text-emerald-200"
                            : line.type === "remove"
                              ? "bg-rose-500/10 text-rose-200"
                              : "text-zinc-400";
                      const prefix =
                        line.type === "add"
                          ? "+"
                          : line.type === "remove"
                            ? "-"
                            : " ";
                      return (
                        <div
                          key={`${currentDiff.path}-${i}`}
                          className={`flex px-3 ${rowClass}`}
                        >
                          <span className="w-8 shrink-0 select-none text-right pr-3 text-zinc-600 tabular-nums">
                            {line.newLine ?? line.oldLine ?? ""}
                          </span>
                          <span className="w-4 shrink-0 select-none">
                            {prefix}
                          </span>
                          <span className="whitespace-pre">{line.content}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 p-5 space-y-5 min-h-[420px]">
              <div className="space-y-3">
                <p className="text-xs font-medium text-zinc-400">
                  Step Verification Checklist
                </p>
                <ul className="space-y-2.5">
                  {activePlan.map((task, idx) => (
                    <li
                      key={task.id}
                      className="flex items-start gap-3 text-sm text-zinc-200"
                    >
                      <span className="mt-0.5 font-mono text-xs tabular-nums text-zinc-500">
                        0{idx + 1}.
                      </span>
                      <span
                        className={
                          task.done ? "text-zinc-100" : "text-zinc-500"
                        }
                      >
                        {task.label}
                      </span>
                      <span className="ml-auto font-mono text-xs shrink-0 text-zinc-400">
                        {task.done ? "Done" : "Pending"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-zinc-800/80 pt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <ShieldCheck className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <span>
                    Active safety policy:{" "}
                    {trustMode === "plan"
                      ? "Read-only planning"
                      : trustMode === "ask"
                        ? "Approve shell commands before running"
                        : "Isolated container auto-execution"}
                  </span>
                </div>
                {pendingStepId && (
                  <p className="text-xs text-amber-300">
                    Waiting on shell approval in the terminal pane.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Bottom Tabular Run Summary */}
          <div className="grid grid-cols-4 border-t border-zinc-800 bg-[#0b0b0e] divide-x divide-zinc-800/80 text-center">
            <div className="px-2 py-3">
              <div className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                {activeMetrics.filesChanged}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Files</div>
            </div>
            <div className="px-2 py-3">
              <div className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                {activeMetrics.testsPassed}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Tests</div>
            </div>
            <div className="px-2 py-3">
              <div className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                {activeMetrics.duration}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Elapsed</div>
            </div>
            <div className="px-2 py-3">
              <div className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                {activeMetrics.tokensUsed}
              </div>
              <div className="text-[11px] text-zinc-500 mt-0.5">Tokens</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
