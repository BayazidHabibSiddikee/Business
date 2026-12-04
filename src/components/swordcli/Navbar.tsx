"use client";

import React from "react";

interface NavbarProps {
  onInstallClick: () => void;
}

export function Navbar({ onInstallClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#"
          className="font-display text-lg font-bold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
        >
          SwordCLI
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#playground"
            className="hover:text-zinc-100 hover:underline underline-offset-4 decoration-zinc-600 transition-colors whitespace-nowrap shrink-0"
          >
            Playground
          </a>
          <a
            href="#capabilities"
            className="hover:text-zinc-100 hover:underline underline-offset-4 decoration-zinc-600 transition-colors whitespace-nowrap shrink-0"
          >
            Capabilities
          </a>
          <a
            href="#compare"
            className="hover:text-zinc-100 hover:underline underline-offset-4 decoration-zinc-600 transition-colors whitespace-nowrap shrink-0"
          >
            Compare
          </a>
          <a
            href="#install"
            className="hover:text-zinc-100 hover:underline underline-offset-4 decoration-zinc-600 transition-colors whitespace-nowrap shrink-0"
          >
            Install
          </a>
          <a
            href="#community"
            className="hover:text-zinc-100 hover:underline underline-offset-4 decoration-zinc-600 transition-colors whitespace-nowrap shrink-0"
          >
            Community
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onInstallClick}
            className="min-h-10 px-4 py-2 text-sm font-semibold text-zinc-950 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090b]"
          >
            Install CLI
          </button>
        </div>
      </div>
    </header>
  );
}
