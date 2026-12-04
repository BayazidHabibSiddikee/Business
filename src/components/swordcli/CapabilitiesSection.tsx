"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { MCP_CONFIG_SNIPPET } from "./data";

export function CapabilitiesSection() {
  const [copiedConfig, setCopiedConfig] = useState(false);

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(MCP_CONFIG_SNIPPET);
      setCopiedConfig(true);
      window.setTimeout(() => setCopiedConfig(false), 1800);
    } catch {
      setCopiedConfig(true);
      window.setTimeout(() => setCopiedConfig(false), 1800);
    }
  };

  return (
    <section
      id="capabilities"
      className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
    >
      <div className="mb-12 max-w-2xl space-y-3">
        <p className="text-xs font-medium text-zinc-400">
          Architecture · Built for Real Codebases
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-100">
          Engineered for multi-file accuracy, speed, and zero vendor lock-in
        </h2>
        <p className="text-base leading-relaxed text-zinc-400">
          SwordCLI combines local static analysis with an explicit tool-approval
          loop so you stay in control of every edit, shell command, and Git
          commit.
        </p>
      </div>

      {/* Asymmetric Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 01 - Wide Card */}
        <article className="lg:col-span-2 rounded-xl border border-zinc-800/80 bg-[#111114] p-7 flex flex-col justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <p className="font-mono text-xs text-amber-400">
              01. Whole-Repository Symbol Indexing
            </p>
            <h3 className="text-xl font-semibold text-zinc-100">
              Navigate 500k-line monorepos without burning your context window
            </h3>
            <p className="text-sm leading-relaxed text-zinc-400">
              Before calling any LLM, SwordCLI builds an incremental tree-sitter
              symbol graph and pairs it with native ripgrep traversal. It pulls
              exact type signatures, call sites, and test fixtures instead of
              stuffing whole directories into prompts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-zinc-800/80 pt-6">
            <div>
              <p className="font-mono text-lg font-semibold text-zinc-100 tabular-nums">
                &lt; 180ms
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Incremental AST re-index on file save
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-zinc-100 tabular-nums">
                68% fewer
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Prompt tokens compared to naive glob reads
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-zinc-100 tabular-nums">
                24 languages
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                TypeScript, Rust, Go, Python, Java, C++, SQL
              </p>
            </div>
          </div>
        </article>

        {/* 02 - Tall Card */}
        <article className="lg:col-span-1 rounded-xl border border-zinc-800/80 bg-[#111114] p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="font-mono text-xs text-amber-400">
              02. Sandboxed Execution
            </p>
            <h3 className="text-xl font-semibold text-zinc-100">
              Permissioned shell &amp; instant checkpoints
            </h3>
            <p className="text-sm leading-relaxed text-zinc-400">
              Choose between read-only planning, interactive shell approval, or
              OS-level Seatbelt and Bubblewrap isolation. Every agent turn writes
              a lightweight snapshot you can roll back with a single{" "}
              <code className="font-mono text-zinc-200">/undo</code>.
            </p>
          </div>

          <div className="space-y-2.5 border-t border-zinc-800/80 pt-5 font-mono text-xs text-zinc-400">
            <div className="flex items-center justify-between">
              <span>Filesystem write scope</span>
              <span className="text-zinc-200">Workspace only</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Network egress in sandbox</span>
              <span className="text-zinc-200">Blocked by default</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Checkpoint rollback</span>
              <span className="text-zinc-200">Per-turn atomic</span>
            </div>
          </div>
        </article>

        {/* 03 - Single Column Card */}
        <article className="lg:col-span-1 rounded-xl border border-zinc-800/80 bg-[#111114] p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="font-mono text-xs text-amber-400">
              03. Model-Agnostic Routing
            </p>
            <h3 className="text-xl font-semibold text-zinc-100">
              Swap frontier or local models mid-task
            </h3>
            <p className="text-sm leading-relaxed text-zinc-400">
              Plan architecture with one model, apply repetitive mechanical
              edits with a faster one, or run completely air-gapped through
              Ollama and vLLM. Bring your own API keys with zero markup.
            </p>
          </div>

          <ul className="space-y-2 border-t border-zinc-800/80 pt-5 font-mono text-xs text-zinc-300">
            <li className="flex items-center justify-between">
              <span>Anthropic</span>
              <span className="text-zinc-500">Claude 4.5 / Opus</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Google</span>
              <span className="text-zinc-500">Gemini 2.5 Pro / Flash</span>
            </li>
            <li className="flex items-center justify-between">
              <span>OpenAI</span>
              <span className="text-zinc-500">GPT-5 Codex / o3</span>
            </li>
            <li className="flex items-center justify-between">
              <span>Local</span>
              <span className="text-zinc-500">Ollama · vLLM · llama.cpp</span>
            </li>
          </ul>
        </article>

        {/* 04 - Wide Card with sword.json */}
        <article className="lg:col-span-2 rounded-xl border border-zinc-800/80 bg-[#111114] p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-6 space-y-3">
            <p className="font-mono text-xs text-amber-400">
              04. Native MCP &amp; Headless CI
            </p>
            <h3 className="text-xl font-semibold text-zinc-100">
              Connect your database, issue tracker, and CI pipeline
            </h3>
            <p className="text-sm leading-relaxed text-zinc-400">
              Declare Model Context Protocol servers in a version-controlled{" "}
              <code className="font-mono text-zinc-200">sword.json</code> file so
              the whole engineering team shares identical database inspection,
              GitHub PR, and Sentry debugging tools—locally and inside headless
              CI runners.
            </p>
            <p className="text-xs text-zinc-500 pt-2">
              Supports stdio &amp; SSE transports · Scoped secret env injection ·
              Structured JSON output for GitHub Actions
            </p>
          </div>

          <div className="md:col-span-6 rounded-lg border border-zinc-800 bg-[#09090b] overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2 text-xs font-mono text-zinc-400">
              <span>sword.json</span>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
              >
                {copiedConfig ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 font-mono text-[11.5px] leading-relaxed text-zinc-300 overflow-x-auto">
              {MCP_CONFIG_SNIPPET}
            </pre>
          </div>
        </article>
      </div>
    </section>
  );
}
