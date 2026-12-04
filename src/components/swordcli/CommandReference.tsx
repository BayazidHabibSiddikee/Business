"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CLI_COMMANDS } from "./data";
import type { CliCommandDoc } from "./types";

interface CommandReferenceProps {
  onRunInPlayground: (prompt: string) => void;
}

const CATEGORIES: ("All" | CliCommandDoc["category"])[] = [
  "All",
  "Session",
  "Code & Diff",
  "Tools & MCP",
  "Safety",
];

export function CommandReference({ onRunInPlayground }: CommandReferenceProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CliCommandDoc["category"]
  >("All");

  const filtered =
    selectedCategory === "All"
      ? CLI_COMMANDS
      : CLI_COMMANDS.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="commands"
      className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
    >
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl space-y-3">
          <p className="text-xs font-medium text-zinc-400">
            CLI &amp; Slash Commands · Interactive Reference
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-100">
            Keyboard-first controls built for terminal muscle memory
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter CLI commands by category"
          className="inline-flex flex-wrap items-center gap-1 rounded-md border border-zinc-800 bg-[#111114] p-1"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === category
                  ? "bg-zinc-800 text-zinc-100"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80">
        {filtered.map((item) => (
          <div
            key={item.command}
            className="grid grid-cols-1 md:grid-cols-12 gap-4 py-5 items-center hover:bg-zinc-900/40 transition-colors px-2"
          >
            <div className="md:col-span-3 space-y-1">
              <div className="font-mono text-sm font-semibold text-amber-300">
                {item.command}
              </div>
              <div className="text-xs text-zinc-500">{item.category}</div>
            </div>

            <div className="md:col-span-6 space-y-1.5">
              <p className="text-sm text-zinc-200 leading-relaxed">
                {item.summary}
              </p>
              <p className="font-mono text-xs text-zinc-500 truncate">
                {item.example}
              </p>
            </div>

            <div className="md:col-span-3 flex md:justify-end">
              <button
                type="button"
                onClick={() => onRunInPlayground(item.playgroundPrompt)}
                className="inline-flex min-h-9 items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-amber-300 border border-zinc-800 hover:border-zinc-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try in Playground
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
