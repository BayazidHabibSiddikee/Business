"use client";

import React, { useState } from "react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { COMMUNITY_LINKS, INSTALL_METHODS } from "./data";

export function InstallSection() {
  const [selectedInstall, setSelectedInstall] = useState(INSTALL_METHODS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeMethod =
    INSTALL_METHODS.find((m) => m.id === selectedInstall) ?? INSTALL_METHODS[0];

  const isWindows = activeMethod.id === "windows";
  const promptChar = isWindows ? "PS>" : "$";

  const quickstartSteps = [
    {
      index: "01.",
      title: `Install SwordCLI on ${activeMethod.label}`,
      detail: activeMethod.note,
      command: activeMethod.command,
    },
    {
      index: "02.",
      title: "Connect your preferred AI provider",
      detail:
        "Use your existing Anthropic, Google Gemini, OpenAI, or local Ollama key.",
      command: "sword auth login --provider anthropic",
    },
    {
      index: "03.",
      title: "Launch inside any Git repository",
      detail:
        "SwordCLI indexes your repository locally and opens an interactive coding session.",
      command: isWindows ? "cd .\\your-repo; sword" : "cd your-repo && sword",
    },
  ];

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback for restricted frames
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="install"
      className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: OS-Specific Installation (macOS, Windows, Linux, npm) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-medium text-zinc-400">
              Install · macOS, Windows &amp; Linux
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-100">
              Install SwordCLI on your machine in under a minute
            </h2>
            <p className="text-base leading-relaxed text-zinc-400">
              Native builds for macOS (Apple Silicon &amp; Intel), Windows 10/11
              (PowerShell, WinGet, WSL2), and Linux. No account lock-in and no
              remote code upload required.
            </p>
          </div>

          {/* OS Switcher Box */}
          <div className="rounded-xl border border-zinc-800/80 bg-[#111114] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
              <div
                role="tablist"
                aria-label="Operating system installer"
                className="flex flex-wrap items-center gap-1"
              >
                {INSTALL_METHODS.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedInstall === method.id}
                    onClick={() => setSelectedInstall(method.id)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedInstall === method.id
                        ? "bg-amber-400 text-zinc-950 font-semibold"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                    }`}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-zinc-500">
                {activeMethod.shellLabel}
              </span>
            </div>

            {/* Primary Install Command */}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-3">
              <code className="font-mono text-xs sm:text-sm text-zinc-100 overflow-x-auto whitespace-nowrap">
                <span className="text-amber-400 select-none mr-2">
                  {promptChar}
                </span>
                {activeMethod.command}
              </code>
              <button
                type="button"
                onClick={() =>
                  copyCommand(`pkg-${activeMethod.id}`, activeMethod.command)
                }
                className="inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-900 border border-zinc-800 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedId === `pkg-${activeMethod.id}` ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-400"
                      aria-hidden="true"
                    />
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

            {/* Secondary Alternative Command (e.g. WinGet on Windows / curl on macOS) */}
            {activeMethod.altCommand && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800/70 bg-[#0c0c0f] px-4 py-2.5">
                <div className="flex items-center gap-2.5 overflow-x-auto whitespace-nowrap">
                  <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                    {activeMethod.altLabel}:
                  </span>
                  <code className="font-mono text-xs text-zinc-300">
                    {activeMethod.altCommand}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyCommand(
                      `alt-${activeMethod.id}`,
                      activeMethod.altCommand!
                    )
                  }
                  className="text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === `alt-${activeMethod.id}` ? "Copied" : "Copy"}
                </button>
              </div>
            )}

            <p className="text-xs text-zinc-500">{activeMethod.note}</p>
          </div>

          {/* 3-Step Workflow */}
          <div className="divide-y divide-zinc-800/70 border-t border-zinc-800/70">
            {quickstartSteps.map((step) => (
              <div key={step.index} className="py-5 space-y-2.5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-amber-400 tabular-nums">
                    {step.index}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100">
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm text-zinc-400 pl-7">{step.detail}</p>
                <div className="pl-7 flex items-center justify-between gap-3">
                  <code className="font-mono text-xs text-zinc-200 bg-[#111114] border border-zinc-800/80 rounded px-3 py-1.5 overflow-x-auto whitespace-nowrap">
                    {promptChar} {step.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyCommand(step.index, step.command)}
                    className="text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === step.index ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Daily Status Updates via Telegram */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-zinc-800/80 bg-[#111114] p-7 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-zinc-400">
                Daily Build Log · Direct from the Builder
              </p>
              <h3 className="text-xl font-semibold text-zinc-100">
                Follow day-by-day SwordCLI status on Telegram
              </h3>
              <p className="text-sm leading-relaxed text-zinc-400">
                No marketing newsletter delays. I post daily progress updates,
                broken builds, shipping notes, new model tests, and binary
                releases directly to the official Telegram channel.
              </p>
            </div>

            <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80 text-xs">
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-zinc-400">Channel handle</span>
                <span className="font-mono text-zinc-100">
                  {COMMUNITY_LINKS.telegramHandle}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-zinc-400">Update cadence</span>
                <span className="text-zinc-200">Day-by-day build status</span>
              </div>
              <div className="py-3 flex items-center justify-between gap-3">
                <span className="text-zinc-400">What gets posted</span>
                <span className="text-zinc-200">
                  Releases, fixes &amp; roadmap notes
                </span>
              </div>
            </div>

            <a
              href={COMMUNITY_LINKS.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full min-h-11 items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 active:scale-[0.99] rounded-md transition-all duration-150"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Open Telegram Status Channel
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <p className="text-xs text-zinc-500 leading-relaxed">
              Want to suggest a change or report an OS install issue? Drop a
              thread in the community forum below or send a PR directly on
              GitHub.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
