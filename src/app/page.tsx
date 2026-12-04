"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/swordcli/Navbar";
import { TerminalEmulator } from "@/components/swordcli/TerminalEmulator";
import { SwordArsenal } from "@/components/swordcli/SwordArsenal";
import { Leaderboard } from "@/components/swordcli/Leaderboard";
import type { PlayerStats, SwordItem } from "@/components/swordcli/types";
import {
  Terminal,
  Swords,
  Shield,
  Trophy,
  ArrowRight,
  Flame,
  Check,
} from "lucide-react";

const INITIAL_SWORDS: SwordItem[] = [
  {
    id: "rust_blade",
    name: "Rusted Iron Dagger",
    rarity: "common",
    attack: 12,
    durability: 50,
    maxDurability: 50,
    price: 30,
    description: "A weathered starter blade found in the mud.",
    owned: true,
    quantity: 1,
    upgradeLevel: 1,
  },
  {
    id: "chipped_shortblade",
    name: "Chipped Iron Shortsword",
    rarity: "common",
    attack: 14,
    durability: 55,
    maxDurability: 55,
    price: 35,
    description: "A battered foot-soldier blade, ideal for forging steel.",
    owned: true,
    quantity: 1,
    upgradeLevel: 1,
  },
  {
    id: "scavenger_dirk",
    name: "Scavenger's Dirk",
    rarity: "common",
    attack: 15,
    durability: 60,
    maxDurability: 60,
    price: 40,
    description: "A lightweight scrap-metal dirk prized by terminal raiders.",
    owned: true,
    quantity: 1,
    upgradeLevel: 1,
  },
  {
    id: "militia_sabre",
    name: "Iron Militia Sabre",
    rarity: "common",
    attack: 16,
    durability: 65,
    maxDurability: 65,
    price: 45,
    description: "Mass-produced common iron blade great for smelting at the anvil.",
    owned: false,
    quantity: 0,
    upgradeLevel: 1,
  },
  {
    id: "steel_broad",
    name: "Vanguard Steel Broadsword",
    rarity: "rare",
    attack: 28,
    durability: 100,
    maxDurability: 100,
    price: 150,
    description: "Standard issue blade for elite realm guards.",
    owned: false,
    quantity: 0,
    upgradeLevel: 1,
  },
  {
    id: "katana_shadow",
    name: "Muramasa Shadow Katana",
    rarity: "epic",
    attack: 55,
    durability: 150,
    maxDurability: 150,
    price: 450,
    description: "Folds forged 1,000 times in demonic flames.",
    owned: false,
    quantity: 0,
    upgradeLevel: 1,
  },
  {
    id: "dragon_slayer",
    name: "Sunfire Dragon Slayer",
    rarity: "legendary",
    attack: 95,
    durability: 250,
    maxDurability: 250,
    price: 1200,
    description: "Carved from the spine of an ancient celestial wyrm.",
    owned: false,
    quantity: 0,
    upgradeLevel: 1,
  },
  {
    id: "excalibur_cli",
    name: "Excalibur.sh",
    rarity: "mythic",
    attack: 150,
    durability: 500,
    maxDurability: 500,
    price: 5000,
    description: "The legendary terminal blade capable of splitting commits.",
    owned: false,
    quantity: 0,
    upgradeLevel: 1,
  },
];

export default function SwordCliHomePage() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [swordsState, setSwordsState] = useState<SwordItem[]>(INITIAL_SWORDS);
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    name: "Developer",
    level: 1,
    xp: 0,
    maxXp: 100,
    hp: 100,
    maxHp: 100,
    attack: 27,
    defense: 10,
    gold: 200,
    wins: 0,
    losses: 0,
    equippedSword: "Rusted Iron Dagger",
  });

  function copyInstallCmd(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    navigator.clipboard?.writeText("npm i -g swordcli");
    setCopiedInstall(true);
    setTimeout(() => setCopiedInstall(false), 2000);
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-amber-500 selection:text-neutral-950">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === "home" && (
        <main>
          {/* Hero Section */}
          <section className="relative overflow-hidden py-20 lg:py-32">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.08)_0,transparent_70%)]" />
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="mx-auto max-w-3xl text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-mono font-bold text-amber-400 mb-8 shadow-inner">
                  <Flame className="h-4 w-4" />
                  <span>THE ULTIMATE TERMINAL COMBAT & CLI ENGINE</span>
                </div>

                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white">
                  Master the Blade in Your{" "}
                  <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
                    Terminal
                  </span>
                </h1>

                <p className="mt-6 text-lg sm:text-xl text-neutral-400 leading-relaxed">
                  SwordCLI is an open-source command line sword combat simulator,
                  training arena, and RPG engine built for developers and
                  terminal warriors.
                </p>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("terminal")}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-4 text-base font-bold text-neutral-950 shadow-xl shadow-amber-500/20 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Terminal className="h-5 w-5" />
                    <span>Launch Web CLI</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>

                  <a
                    href="#install"
                    onClick={copyInstallCmd}
                    className="inline-flex items-center gap-2 rounded-2xl border border-neutral-800 bg-neutral-900 px-8 py-4 text-base font-mono font-medium text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
                  >
                    {copiedInstall ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <code>npm i -g swordcli</code>
                    )}
                  </a>
                </div>
              </div>

              {/* Terminal Preview Card */}
              <div className="mt-16 mx-auto max-w-4xl rounded-3xl border border-neutral-800 bg-neutral-900/80 p-4 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4 px-2">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <div className="h-3 w-3 rounded-full bg-amber-500" />
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="text-xs text-neutral-500 font-mono ml-2">
                      bash — swordcli duel dragon
                    </span>
                  </div>
                  <span className="text-xs font-mono text-amber-400">
                    ACTIVE SESSION
                  </span>
                </div>
                <div className="font-mono text-sm text-neutral-300 space-y-2 p-2 bg-neutral-950 rounded-2xl">
                  <p className="text-amber-400">
                    $ swordcli duel dragon --weapon=excalibur
                  </p>
                  <p className="text-neutral-500">
                    [System] Initializing combat matrix against Infernal Elder
                    Dragon...
                  </p>
                  <p className="text-emerald-400">
                    ⚡ Critical Strike! You cleaved the dragon&apos;s scale for
                    145 damage!
                  </p>
                  <p className="text-emerald-400 font-bold">
                    🏆 VICTORY! +600 Gold | +500 XP | Legendary item unlocked.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Features Grid */}
          <section className="border-t border-neutral-900 py-24 bg-neutral-900/30">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <h2 className="text-3xl font-bold text-white">
                  Engineered for CLI Enthusiasts
                </h2>
                <p className="mt-3 text-neutral-400">
                  Everything you need for epic terminal battles and sword
                  progression.
                </p>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 mb-6">
                    <Swords className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Turn-Based Duels
                  </h3>
                  <p className="mt-2 text-neutral-400 text-sm leading-relaxed">
                    Fight goblins, knights, and legendary dragons with dynamic
                    combat mechanics right from your shell.
                  </p>
                </div>

                <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 mb-6">
                    <Shield className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Legendary Arsenal & Forge
                  </h3>
                  <p className="mt-2 text-neutral-400 text-sm leading-relaxed">
                    Collect common blades, craft 3 common swords into rare
                    weapons, upgrade damage, and wield mythic artifacts.
                  </p>
                </div>

                <div className="rounded-3xl border border-neutral-800 bg-neutral-900/50 p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 mb-6">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Global Leaderboard
                  </h3>
                  <p className="mt-2 text-neutral-400 text-sm leading-relaxed">
                    Climb the global ranks, compete in matchmaking arena queues,
                    and prove your swordsmanship.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {activeTab === "terminal" && (
        <TerminalEmulator
          swordsState={swordsState}
          setSwordsState={setSwordsState}
          playerStats={playerStats}
          setPlayerStats={setPlayerStats}
        />
      )}

      {activeTab === "arsenal" && (
        <SwordArsenal
          swords={swordsState}
          playerStats={playerStats}
          setPlayerStats={setPlayerStats}
          setSwords={setSwordsState}
        />
      )}

      {activeTab === "leaderboard" && <Leaderboard />}

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-12 text-center text-sm text-neutral-500">
        <p>SwordCLI v2.4.0 • Built for terminal warriors and developers.</p>
      </footer>
    </div>
  );
}
