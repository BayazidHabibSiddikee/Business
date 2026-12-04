"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal as TerminalIcon, Send, Shield, Swords, Sparkles, RefreshCw, Trophy, Skull, History, Clock } from "lucide-react";
import type { PlayerStats, SwordItem, TerminalLine } from "./types";

interface CombatRecord {
  id: string;
  target: string;
  result: "victory" | "defeat";
  reward: string;
  timestamp: string;
}

export function TerminalEmulator({ swordsState, setSwordsState, playerStats, setPlayerStats }: {
  swordsState: SwordItem[];
  setSwordsState: React.Dispatch<React.SetStateAction<SwordItem[]>>;
  playerStats: PlayerStats;
  setPlayerStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
}) {
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: "1", text: "Welcome to SwordCLI v2.4.0 (x86_64-terminal-combat)", type: "system" },
    { id: "2", text: "Type 'help' to see available commands or 'duel goblin' to start your first battle.", type: "warning" },
    { id: "3", text: "----------------------------------------------------------------", type: "system" },
  ]);
  const [combatHistory, setCombatHistory] = useState<CombatRecord[]>([
    { id: "h1", target: "Wild Goblin", result: "victory", reward: "+35 Gold", timestamp: "Just now" }
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  function appendLine(text: string, type: TerminalLine["type"] = "output") {
    setLines((prev) => [...prev, { id: Math.random().toString(), text, type }]);
  }

  function addBattleRecord(target: string, result: "victory" | "defeat", reward: string) {
    const newRecord: CombatRecord = {
      id: Math.random().toString(),
      target,
      result,
      reward,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setCombatHistory(prev => [newRecord, ...prev].slice(0, 5));
  }

  function handleCommand(e: React.FormEvent) {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;

    appendLine(`$ ${cmd}`, "input");
    setInput("");

    const parts = cmd.toLowerCase().split(" ");
    const command = parts[0];
    const arg = parts[1];

    switch (command) {
      case "help":
        appendLine("Available SwordCLI Commands:", "success");
        appendLine("  help             - Show this help menu");
        appendLine("  stats            - Display current player stats and level");
        appendLine("  inventory        - List your collected swords and weapons");
        appendLine("  duel [target]    - Fight enemies (e.g. 'duel goblin', 'duel knight', 'duel dragon')", "warning");
        appendLine("  train            - Train with wooden dummies to gain XP");
        appendLine("  shop             - Open the blacksmith blade emporium");
        appendLine("  buy [sword_id]   - Purchase a new sword from the shop");
        appendLine("  equip [sword_id] - Equip a sword from your inventory");
        appendLine("  arena            - Enter the ranked PvP combat queue");
        appendLine("  clear            - Clear terminal buffer");
        break;

      case "stats":
        appendLine(`=== PLAYER STATUS: ${playerStats.name} ===`, "success");
        appendLine(` Level:     ${playerStats.level} (XP: ${playerStats.xp}/${playerStats.maxXp})`);
        appendLine(` HP:        ${playerStats.hp}/${playerStats.maxHp}`);
        appendLine(` Attack:    ${playerStats.attack}`);
        appendLine(` Defense:   ${playerStats.defense}`);
        appendLine(` Gold:      🪙 ${playerStats.gold} gold`);
        appendLine(` Record:    ⚔️ ${playerStats.wins} Wins / 💀 ${playerStats.losses} Losses`);
        appendLine(` Equipped:  🗡️ ${playerStats.equippedSword}`);
        break;

      case "inventory":
        appendLine("=== YOUR SWORD ARSENAL ===", "success");
        swordsState.forEach((s) => {
          const equipped = s.name === playerStats.equippedSword ? " [EQUIPPED]" : "";
          const status = s.owned ? `[OWNED] - Atk: ${s.attack}` : `[Locked] - Price: 🪙 ${s.price}`;
          appendLine(` • ${s.name}${equipped} (${s.rarity.toUpperCase()}) -> ${status}`);
        });
        break;

      case "shop":
        appendLine("=== BLACKSMITH SHOP ===", "success");
        swordsState.filter(s => !s.owned).forEach((s) => {
          appendLine(` ID: ${s.id.padEnd(14)} | ${s.name.padEnd(25)} | Atk: ${s.attack} | 🪙 ${s.price}`);
        });
        appendLine("Type 'buy [id]' to purchase a weapon.");
        break;

      case "buy":
        if (!arg) {
          appendLine("Error: Specify a sword ID to buy (e.g. 'buy steel_broad')", "error");
          break;
        }
        const swordToBuy = swordsState.find(s => s.id === arg);
        if (!swordToBuy) {
          appendLine(`Error: Sword ID '${arg}' not found in shop. Type 'shop' to view items.`, "error");
          break;
        }
        if (swordToBuy.owned) {
          appendLine(`You already own the ${swordToBuy.name}!`, "warning");
          break;
        }
        if (playerStats.gold < swordToBuy.price) {
          appendLine(`Not enough gold! You need 🪙 ${swordToBuy.price}, but only have 🪙 ${playerStats.gold}.`, "error");
          break;
        }
        setPlayerStats(prev => ({ ...prev, gold: prev.gold - swordToBuy.price }));
        setSwordsState(prev => prev.map(s => s.id === arg ? { ...s, owned: true } : s));
        appendLine(`🎉 SUCCESS! Purchased ${swordToBuy.name}! Use 'equip ${swordToBuy.id}' to wield it.`, "success");
        break;

      case "equip":
        if (!arg) {
          appendLine("Error: Specify a sword ID to equip (e.g. 'equip katana_shadow')", "error");
          break;
        }
        const swordToEquip = swordsState.find(s => s.id === arg);
        if (!swordToEquip) {
          appendLine(`Error: Sword ID '${arg}' not found.`, "error");
          break;
        }
        if (!swordToEquip.owned) {
          appendLine(`You do not own ${swordToEquip.name} yet! Buy it in the shop first.`, "error");
          break;
        }
        setPlayerStats(prev => ({ ...prev, equippedSword: swordToEquip.name, attack: 15 + swordToEquip.attack }));
        appendLine(`⚔️ Equipped ${swordToEquip.name}! Your attack power is now ${15 + swordToEquip.attack}.`, "success");
        break;

      case "train":
        const xpGain = Math.floor(Math.random() * 30) + 20;
        const goldGain = Math.floor(Math.random() * 15) + 5;
        appendLine("🏋️ You practice sword forms against the wooden training dummy...", "warning");
        setTimeout(() => {
          setPlayerStats(prev => {
            const nextXp = prev.xp + xpGain;
            if (nextXp >= prev.maxXp) {
              appendLine(`✨ LEVEL UP! You reached Level ${prev.level + 1}! Max HP and Attack increased!`, "success");
              return {
                ...prev,
                level: prev.level + 1,
                xp: nextXp - prev.maxXp,
                maxXp: Math.floor(prev.maxXp * 1.5),
                maxHp: prev.maxHp + 20,
                hp: prev.maxHp + 20,
                attack: prev.attack + 5,
                gold: prev.gold + goldGain,
              };
            }
            return { ...prev, xp: nextXp, gold: prev.gold + goldGain };
          });
          appendLine(`Training complete! Gained +${xpGain} XP and +🪙 ${goldGain} gold.`, "success");
        }, 400);
        break;

      case "duel":
        const target = (arg || "goblin").toLowerCase();
        let enemyName = "Wild Goblin";
        let enemyHp = 45;
        let enemyAtk = 12;
        let rewardGold = 35;
        let rewardXp = 40;

        if (target === "knight") {
          enemyName = "Corrupted Realm Knight";
          enemyHp = 120;
          enemyAtk = 25;
          rewardGold = 150;
          rewardXp = 120;
        } else if (target === "dragon") {
          enemyName = "Infernal Elder Dragon";
          enemyHp = 300;
          enemyAtk = 50;
          rewardGold = 600;
          rewardXp = 500;
        }

        appendLine(`⚔️ ENTERING ARENA: You engage in fierce combat against ${enemyName}!`, "warning");
        
        let pHp = playerStats.hp;
        let eHp = enemyHp;
        let round = 1;

        while (pHp > 0 && eHp > 0 && round < 10) {
          const playerHit = Math.floor(Math.random() * playerStats.attack) + 10;
          const enemyHit = Math.floor(Math.random() * enemyAtk) + 5;
          eHp -= playerHit;
          appendLine(` [Round ${round}] You strike ${enemyName} with ${playerStats.equippedSword} for ${playerHit} damage! (Enemy HP: ${Math.max(0, eHp)})`);
          if (eHp <= 0) break;
          pHp -= enemyHit;
          appendLine(` [Round ${round}] ${enemyName} retaliates, striking you for ${enemyHit} damage! (Your HP: ${Math.max(0, pHp)})`, "error");
          round++;
        }

        if (eHp <= 0 || pHp > 0) {
          appendLine(`🏆 VICTORY! You defeated ${enemyName}!`, "success");
          appendLine(`Rewards collected: +🪙 ${rewardGold} gold, +${rewardXp} XP`, "success");
          setPlayerStats(prev => ({
            ...prev,
            gold: prev.gold + rewardGold,
            xp: prev.xp + rewardXp,
            wins: prev.wins + 1,
            hp: prev.maxHp,
          }));
          addBattleRecord(enemyName, "victory", `+🪙 ${rewardGold} Gold`);
        } else {
          appendLine(`💀 DEFEAT! You were cut down by ${enemyName}... Retreating to camp.`, "error");
          setPlayerStats(prev => ({
            ...prev,
            losses: prev.losses + 1,
            hp: prev.maxHp,
          }));
          addBattleRecord(enemyName, "defeat", "0 Gold");
        }
        break;

      case "arena":
        appendLine("🌐 Connecting to global SwordCLI matchmaking queue...", "system");
        setTimeout(() => {
          const opponents = ["ShadowBlade99", "KuroSaber", "VikingLord_X", "CodeNinja"];
          const opp = opponents[Math.floor(Math.random() * opponents.length)];
          appendLine(`⚔️ Match found! Opponent: @${opp} (Rank #42)`, "warning");
          const won = Math.random() > 0.3;
          if (won) {
            appendLine(`🎉 You parried @${opp}'s final strike and executed a flawless riposte! YOU WIN THE RANKED DUEL!`, "success");
            appendLine(`+🪙 250 gold earned.`, "success");
            setPlayerStats(prev => ({ ...prev, gold: prev.gold + 250, wins: prev.wins + 1 }));
            addBattleRecord(`@${opp} (PvP)`, "victory", "+🪙 250 Gold");
          } else {
            appendLine(`💀 @${opp} used an unblockable combo and defeated you in the arena.`, "error");
            setPlayerStats(prev => ({ ...prev, losses: prev.losses + 1 }));
            addBattleRecord(`@${opp} (PvP)`, "defeat", "0 Gold");
          }
        }, 600);
        break;

      case "clear":
        setLines([]);
        break;

      default:
        appendLine(`Command not recognized: '${command}'. Type 'help' for instructions.`, "error");
        break;
    }
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">SwordCLI Web Terminal</h1>
          <p className="mt-1 text-sm text-neutral-400">Play the terminal sword combat game directly in your browser.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-neutral-900 border border-neutral-800 px-3.5 py-2 text-xs font-mono text-amber-400">
            <span>🪙 {playerStats.gold} Gold</span>
            <span>•</span>
            <span>❤️ {playerStats.hp}/{playerStats.maxHp} HP</span>
          </div>
          <button
            onClick={() => setLines([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs font-medium text-neutral-300 hover:bg-neutral-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main Terminal Window */}
        <div className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl font-mono text-sm">
          {/* Terminal Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-900/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500" />
              <div className="h-3 w-3 rounded-full bg-amber-500" />
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span className="ml-2 text-xs text-neutral-400 font-mono">bash — swordcli --interactive</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-amber-500 font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Level {playerStats.level} Swordsman</span>
            </div>
          </div>

          {/* Terminal Body */}
          <div className="h-[480px] overflow-y-auto p-4 space-y-2 text-neutral-300">
            {lines.map((line) => {
              let colorClass = "text-neutral-300";
              if (line.type === "input") colorClass = "text-amber-400 font-semibold";
              if (line.type === "success") colorClass = "text-emerald-400 font-semibold";
              if (line.type === "error") colorClass = "text-red-400";
              if (line.type === "warning") colorClass = "text-cyan-400";
              if (line.type === "system") colorClass = "text-neutral-500";

              return (
                <div key={line.id} className={`${colorClass} whitespace-pre-wrap leading-relaxed`}>
                  {line.text}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Terminal Prompt Input */}
          <form onSubmit={handleCommand} className="flex items-center border-t border-neutral-800 bg-neutral-900/50 px-4 py-3">
            <span className="text-amber-500 font-bold mr-2">swordcli$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type 'help', 'duel goblin', 'train', 'shop', 'stats'..."
              className="flex-1 bg-transparent text-white outline-none font-mono text-sm placeholder:text-neutral-600"
              autoFocus
            />
            <button type="submit" className="ml-2 rounded-xl bg-amber-500 p-2 text-neutral-950 hover:bg-amber-400 transition-colors">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Combat History Section */}
        <div className="flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900/50 backdrop-blur-md p-5 shadow-xl">
          <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 mb-4">
            <History className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-white">Combat History</h2>
            <span className="ml-auto rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-mono text-neutral-400">Last 5</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 max-h-[460px] pr-1">
            {combatHistory.length === 0 ? (
              <p className="text-xs text-neutral-500 text-center py-8">No battles fought yet. Type 'duel goblin' in the terminal!</p>
            ) : (
              combatHistory.map((record) => (
                <div
                  key={record.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                    record.result === "victory"
                      ? "border-emerald-500/30 bg-emerald-950/10 text-emerald-300"
                      : "border-red-500/30 bg-red-950/10 text-red-300"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      record.result === "victory" ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                    }`}>
                      {record.result === "victory" ? <Trophy className="h-4 w-4" /> : <Skull className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-white truncate">{record.target}</p>
                      <p className="text-[11px] font-mono text-neutral-400 mt-0.5 flex items-center gap-1.5">
                        <Clock className="h-3 w-3" /> {record.timestamp}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                      record.result === "victory" ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                    }`}>
                      {record.result}
                    </span>
                    <span className="block text-[11px] font-mono text-amber-400 mt-1">{record.reward}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => { setInput("help"); }} className="rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:bg-neutral-800">
          $ help
        </button>
        <button onClick={() => { setInput("duel goblin"); }} className="rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:bg-neutral-800">
          $ duel goblin
        </button>
        <button onClick={() => { setInput("train"); }} className="rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:bg-neutral-800">
          $ train
        </button>
        <button onClick={() => { setInput("shop"); }} className="rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:bg-neutral-800">
          $ shop
        </button>
        <button onClick={() => { setInput("arena"); }} className="rounded-lg bg-neutral-900 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-300 hover:bg-neutral-800">
          $ arena
        </button>
      </div>
    </div>
  );
}
