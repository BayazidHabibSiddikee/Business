"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUpRight, Check, Copy, GitPullRequest, Send } from "lucide-react";
import { Navbar } from "@/components/swordcli/Navbar";
import { AgentPlayground } from "@/components/swordcli/AgentPlayground";
import { CapabilitiesSection } from "@/components/swordcli/CapabilitiesSection";
import { CommandReference } from "@/components/swordcli/CommandReference";
import { ComparisonSection } from "@/components/swordcli/ComparisonSection";
import { InstallSection } from "@/components/swordcli/InstallSection";
import { CommunityForum } from "@/components/swordcli/CommunityForum";
import { COMMUNITY_LINKS, INSTALL_METHODS } from "@/components/swordcli/data";

export default function HomePage() {
  const [heroPkgId, setHeroPkgId] = useState(INSTALL_METHODS[0].id);
  const [copiedHero, setCopiedHero] = useState(false);
  const [externalCommand, setExternalCommand] = useState<{
    text: string;
    nonce: number;
  } | null>(null);

  const heroMethod =
    INSTALL_METHODS.find((m) => m.id === heroPkgId) ?? INSTALL_METHODS[0];
  const heroPrompt = heroMethod.id === "windows" ? "PS>" : "$";

  const handleCopyHero = async () => {
    try {
      await navigator.clipboard.writeText(heroMethod.command);
    } catch {
      // Fallback for clipboard-restricted preview frames
    }
    setCopiedHero(true);
    window.setTimeout(() => setCopiedHero(false), 1800);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleRunInPlayground = (prompt: string) => {
    setExternalCommand({ text: prompt, nonce: Date.now() });
    scrollToSection("playground");
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <Navbar onInstallClick={() => scrollToSection("install")} />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-16 pb-14 lg:pt-24 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-zinc-400">
                <span>Autonomous Terminal Coding Agent</span>
                <span aria-hidden="true">·</span>
                <span>MIT Open Source</span>
                <span aria-hidden="true">·</span>
                <span>macOS, Windows &amp; Linux</span>
              </div>

              <h1 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-zinc-50 max-w-2xl">
                Ship whole-repo changes directly from your terminal.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-zinc-400 max-w-xl">
                SwordCLI is an autonomous command-line coding agent built in the
                lineage of Claude Code, Antigravity, and Codex CLI. It maps your
                repository, plans multi-file patches, runs tests in an isolated
                sandbox, and works with any frontier or local model.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection("playground")}
                  className="inline-flex min-h-11 items-center gap-2 px-5 py-2.5 text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
                >
                  Open Live Playground
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={COMMUNITY_LINKS.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-zinc-100 underline underline-offset-4 decoration-zinc-700 hover:decoration-zinc-400 transition-colors whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Daily Status on Telegram
                </a>
              </div>
            </div>

            {/* Right Column: OS-Aware Quick Install Card (macOS, Windows, Linux, npm) */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-zinc-800/80 bg-[#111114] p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                  <span className="text-xs font-medium text-zinc-400">
                    Quick Install
                  </span>
                  <div className="flex items-center gap-1">
                    {INSTALL_METHODS.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setHeroPkgId(method.id)}
                        className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          heroPkgId === method.id
                            ? "bg-zinc-800 text-zinc-100"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-[#09090b] px-4 py-3.5">
                  <code className="font-mono text-xs sm:text-sm text-zinc-100 overflow-x-auto whitespace-nowrap">
                    <span className="text-amber-400 select-none mr-2">
                      {heroPrompt}
                    </span>
                    {heroMethod.command}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyHero}
                    aria-label="Copy install command"
                    className="inline-flex min-h-8 items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-900 border border-zinc-800 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedHero ? (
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

                <p className="text-xs text-zinc-500 leading-relaxed">
                  {heroMethod.shellLabel} · {heroMethod.note}
                </p>
              </div>

              <div className="border-t border-zinc-800/80 pt-4 space-y-2 font-mono text-xs">
                <p className="text-zinc-500">First session in any repo:</p>
                <div className="text-zinc-300 space-y-1">
                  <p>
                    <span className="text-zinc-500 select-none mr-2">
                      {heroPrompt}
                    </span>
                    sword &quot;migrate auth cookies to SameSite=Lax and run tests&quot;
                  </p>
                  <p className="text-emerald-400/90">
                    ✓ 3 files patched · 18/18 tests passed · checkpoint #a41f saved
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Engineering Proof Strip */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-zinc-800/80 py-6">
            <div>
              <p className="font-mono text-xl font-semibold text-zinc-100 tabular-nums">
                macOS &amp; Win
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Native Homebrew, PowerShell, WinGet, and Linux builds
              </p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-zinc-100 tabular-nums">
                4+ Providers
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Claude, Gemini, GPT-5 Codex, and local Ollama
              </p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-zinc-100 tabular-nums">
                Per-Turn /undo
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Atomic edit checkpoints separate from your Git index
              </p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-zinc-100 tabular-nums">
                Native MCP
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Postgres, GitHub, Linear, Sentry, and custom tools
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Agent Playground */}
        <AgentPlayground externalCommand={externalCommand} />

        {/* Architecture & Capabilities */}
        <CapabilitiesSection />

        {/* Interactive CLI & Slash Command Reference */}
        <CommandReference onRunInPlayground={handleRunInPlayground} />

        {/* Transparent Comparison Matrix */}
        <ComparisonSection />

        {/* OS Installation (macOS / Windows / Linux) & Telegram Daily Status */}
        <InstallSection />

        {/* Live Persistent Community Forum */}
        <CommunityForum />

        {/* Open Source & Pull Requests — Built Yourself Callout */}
        <section
          id="contribute"
          className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
        >
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono text-amber-400">
                Open Source · Pull Requests Welcome
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100">
                Want a feature or fix? Build it yourself and send a PR.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-zinc-400">
                SwordCLI is built in the open without VC funding or a paid
                company behind it. The builder is tired of building everything
                alone without money—so if SwordCLI is missing a provider, a
                Windows edge-case fix, or a command you need, fork the
                repository and open a pull request on GitHub.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <a
                href={COMMUNITY_LINKS.githubPrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <GitPullRequest className="h-4 w-4" aria-hidden="true" />
                Open a Pull Request on GitHub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={COMMUNITY_LINKS.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:text-zinc-100 border border-zinc-800 hover:border-zinc-700 bg-[#09090b] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                View Repository on GitHub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#09090b]">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="font-display text-base font-bold text-zinc-100">
              SwordCLI
            </span>
            <p className="text-xs text-zinc-500">
              MIT License · Open-source coding agent built for terminal-native
              engineers
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs text-zinc-400"
          >
            <a href="#playground" className="hover:text-zinc-100 transition-colors">
              Playground
            </a>
            <a href="#install" className="hover:text-zinc-100 transition-colors">
              Install
            </a>
            <a href="#community" className="hover:text-zinc-100 transition-colors">
              Community
            </a>
            <a
              href={COMMUNITY_LINKS.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-100 transition-colors"
            >
              Telegram Status
            </a>
            <a
              href={COMMUNITY_LINKS.githubPrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-300 transition-colors font-medium text-zinc-200"
            >
              GitHub Pull Requests
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
