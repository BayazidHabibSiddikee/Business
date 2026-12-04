"use client";

import React from "react";
import { Swords, Terminal as TerminalIcon, Star } from "lucide-react";

export function Navbar({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const navItems = [
    { id: "home", label: "Overview" },
    { id: "terminal", label: "Web Terminal" },
    { id: "arsenal", label: "Sword Arsenal" },
    { id: "leaderboard", label: "Leaderboard" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setActiveTab("home")}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-neutral-950 shadow-lg shadow-amber-500/20">
            <Swords className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-lg font-black tracking-wider text-white">
              SWORD<span className="text-amber-500">CLI</span>
            </span>
            <span className="block text-[10px] tracking-widest text-neutral-400 font-mono">
              v2.4.0 • TERMINAL COMBAT
            </span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-neutral-900/80 p-1 rounded-full border border-neutral-800">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === item.id
                  ? "bg-amber-500 text-neutral-950 font-semibold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <Star className="h-4 w-4 text-amber-400" />
            <span>Star on GitHub</span>
          </a>
          <button
            type="button"
            onClick={() => setActiveTab("terminal")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-bold text-neutral-950 shadow-lg shadow-amber-500/20 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <TerminalIcon className="h-4 w-4" />
            <span>Launch CLI</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-neutral-800/80 px-4 py-2 bg-neutral-950/90">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === item.id
                ? "bg-amber-500 text-neutral-950 font-semibold"
                : "text-neutral-400 hover:text-white bg-neutral-900"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
