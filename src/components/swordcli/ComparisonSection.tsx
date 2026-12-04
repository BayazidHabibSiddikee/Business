import React from "react";
import { COMPARISON_ROWS } from "./data";

export function ComparisonSection() {
  return (
    <section
      id="compare"
      className="mx-auto max-w-6xl px-6 py-20 border-t border-zinc-800/70"
    >
      <div className="mb-10 max-w-2xl space-y-3">
        <p className="text-xs font-medium text-zinc-400">
          Ecosystem Comparison · Transparent Tradeoffs
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-100">
          How SwordCLI compares to Claude Code, Antigravity, and Codex CLI
        </h2>
        <p className="text-base leading-relaxed text-zinc-400">
          If you already love terminal-native coding agents, SwordCLI gives you
          the same autonomous edit-and-verify loop without locking your team
          into a single model vendor or proprietary workspace.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800/80 bg-[#111114]">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-800 bg-[#0d0d10] text-xs font-mono text-zinc-400">
              <th className="py-4 px-5 font-medium">Capability</th>
              <th className="py-4 px-5 font-semibold text-amber-300">
                SwordCLI
              </th>
              <th className="py-4 px-5 font-medium">Claude Code</th>
              <th className="py-4 px-5 font-medium">Antigravity (AGY)</th>
              <th className="py-4 px-5 font-medium">Codex CLI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70 text-sm">
            {COMPARISON_ROWS.map((row) => (
              <tr
                key={row.capability}
                className="hover:bg-zinc-900/40 transition-colors"
              >
                <td className="py-4 px-5 font-medium text-zinc-200 whitespace-nowrap">
                  {row.capability}
                </td>
                <td className="py-4 px-5 text-zinc-100 font-medium">
                  {row.swordcli}
                </td>
                <td className="py-4 px-5 text-zinc-400">{row.claudeCode}</td>
                <td className="py-4 px-5 text-zinc-400">{row.antigravity}</td>
                <td className="py-4 px-5 text-zinc-400">{row.codexCli}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
