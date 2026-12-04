"use client";

import React, { useMemo, useState } from "react";
import {
  Swords,
  Sparkles,
  CheckCircle2,
  ArrowUpCircle,
  Hammer,
  Flame,
  Plus,
  X,
  AlertCircle,
  Wand2,
} from "lucide-react";
import type { SwordItem, PlayerStats } from "./types";

interface ForgeSlotItem {
  slotKey: string;
  swordId: string;
  name: string;
  attack: number;
}

const RARE_CRAFT_POOL: Omit<SwordItem, "owned" | "quantity" | "upgradeLevel">[] = [
  {
    id: "steel_broad",
    name: "Vanguard Steel Broadsword",
    rarity: "rare",
    attack: 28,
    durability: 100,
    maxDurability: 100,
    price: 150,
    description: "Standard issue blade for elite realm guards.",
  },
  {
    id: "frostbite_longsword",
    name: "Frostbite Longsword",
    rarity: "rare",
    attack: 32,
    durability: 115,
    maxDurability: 115,
    price: 185,
    description: "Tempered in glacial spring water; chills enemies on impact.",
  },
  {
    id: "cobalt_runeblade",
    name: "Cobalt Runeblade",
    rarity: "rare",
    attack: 35,
    durability: 120,
    maxDurability: 120,
    price: 210,
    description: "Etched with shell-script runes that amplify every strike.",
  },
  {
    id: "stormforged_saber",
    name: "Stormforged Saber",
    rarity: "rare",
    attack: 34,
    durability: 110,
    maxDurability: 110,
    price: 195,
    description: "A curved rare-tier blade humming with static lightning.",
  },
];

export function SwordArsenal({
  swords,
  playerStats,
  setPlayerStats,
  setSwords,
}: {
  swords: SwordItem[];
  playerStats: PlayerStats;
  setPlayerStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  setSwords: React.Dispatch<React.SetStateAction<SwordItem[]>>;
}) {
  const [subTab, setSubTab] = useState<"arsenal" | "crafting">("arsenal");
  const [selectedSlots, setSelectedSlots] = useState<ForgeSlotItem[]>([]);
  const [lastForged, setLastForged] = useState<SwordItem | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function showNotice(type: "success" | "error", text: string) {
    setNotice({ type, text });
  }

  function getQuantity(sword: SwordItem): number {
    if (!sword.owned) return 0;
    return sword.quantity ?? 1;
  }

  function buySword(sword: SwordItem) {
    const isCommon = sword.rarity === "common";
    if (sword.owned && !isCommon) return;

    const cost = sword.price > 0 ? sword.price : 30;
    if (playerStats.gold < cost) {
      showNotice("error", `Not enough gold! You need 🪙 ${cost} gold.`);
      return;
    }

    setPlayerStats((prev) => ({ ...prev, gold: prev.gold - cost }));
    setSwords((prev) =>
      prev.map((s) => {
        if (s.id !== sword.id) return s;
        const currentQty = s.owned ? (s.quantity ?? 1) : 0;
        return {
          ...s,
          owned: true,
          quantity: currentQty + 1,
          upgradeLevel: s.upgradeLevel || 1,
        };
      })
    );
    showNotice(
      "success",
      sword.owned
        ? `Purchased another ${sword.name} for crafting!`
        : `Purchased ${sword.name}!`
    );
  }

  function equipSword(sword: SwordItem) {
    if (!sword.owned) return;
    const currentLevel = sword.upgradeLevel || 1;
    const effectiveAtk = Math.round(
      sword.attack * Math.pow(1.1, currentLevel - 1)
    );
    setPlayerStats((prev) => ({
      ...prev,
      equippedSword: sword.name,
      attack: 15 + effectiveAtk,
    }));
    showNotice(
      "success",
      `Equipped ${sword.name}! Attack power is now ${15 + effectiveAtk}.`
    );
  }

  function upgradeSword(sword: SwordItem) {
    if (!sword.owned) return;
    const currentLevel = sword.upgradeLevel || 1;
    const upgradeCost = Math.round((sword.price || 100) * 0.5 * currentLevel);

    if (playerStats.gold < upgradeCost) {
      showNotice(
        "error",
        `Not enough gold to upgrade! You need 🪙 ${upgradeCost} gold.`
      );
      return;
    }

    const nextLevel = currentLevel + 1;
    const nextEffectiveAtk = Math.round(
      sword.attack * Math.pow(1.1, nextLevel - 1)
    );

    setSwords((prev) =>
      prev.map((s) =>
        s.id === sword.id ? { ...s, upgradeLevel: nextLevel } : s
      )
    );

    setPlayerStats((prev) => ({
      ...prev,
      gold: prev.gold - upgradeCost,
      attack:
        sword.name === prev.equippedSword ? 15 + nextEffectiveAtk : prev.attack,
    }));

    showNotice(
      "success",
      `Upgraded ${sword.name} to Lv. ${nextLevel} (+${nextEffectiveAtk} Atk)!`
    );
  }

  // Expand owned common-tier swords into individual craftable blade instances
  const ownedCommonInstances = useMemo<ForgeSlotItem[]>(() => {
    const list: ForgeSlotItem[] = [];
    for (const sword of swords) {
      if (sword.rarity === "common" && sword.owned) {
        const qty = getQuantity(sword);
        const lvl = sword.upgradeLevel || 1;
        const effectiveAtk = Math.round(sword.attack * Math.pow(1.1, lvl - 1));
        for (let i = 0; i < qty; i++) {
          list.push({
            slotKey: `${sword.id}::${i}`,
            swordId: sword.id,
            name: sword.name,
            attack: effectiveAtk,
          });
        }
      }
    }
    return list;
  }, [swords]);

  // Keep selected slots synchronized with currently available common instances
  const validSelectedSlots = useMemo(() => {
    const availableKeys = new Set(ownedCommonInstances.map((i) => i.slotKey));
    return selectedSlots.filter((s) => availableKeys.has(s.slotKey));
  }, [selectedSlots, ownedCommonInstances]);

  const selectedKeySet = useMemo(
    () => new Set(validSelectedSlots.map((s) => s.slotKey)),
    [validSelectedSlots]
  );

  function toggleSlotItem(item: ForgeSlotItem) {
    if (selectedKeySet.has(item.slotKey)) {
      setSelectedSlots((prev) =>
        prev.filter((s) => s.slotKey !== item.slotKey)
      );
      return;
    }
    if (validSelectedSlots.length >= 3) {
      showNotice("error", "All 3 forge slots are full. Remove a sword or click Forge!");
      return;
    }
    setSelectedSlots((prev) => [...prev.filter((s) => s.slotKey !== item.slotKey), item]);
  }

  function autoFillCommonSwords() {
    if (ownedCommonInstances.length < 3) {
      showNotice(
        "error",
        `You need 3 common-tier swords to forge (currently have ${ownedCommonInstances.length}). Buy more common blades in the Arsenal tab!`
      );
      return;
    }
    setSelectedSlots(ownedCommonInstances.slice(0, 3));
    setNotice(null);
  }

  function forgeRareSword() {
    if (validSelectedSlots.length !== 3) {
      showNotice("error", "Select exactly 3 common-tier swords to forge a rare-tier sword.");
      return;
    }

    // Count how many of each common sword ID are consumed
    const consumeCounts = new Map<string, number>();
    for (const slot of validSelectedSlots) {
      consumeCounts.set(slot.swordId, (consumeCounts.get(slot.swordId) ?? 0) + 1);
    }

    // Pick a rare-tier sword to forge (prefer unowned rare blades first)
    const ownedIds = new Set(swords.filter((s) => s.owned).map((s) => s.id));
    const unownedRareTemplates = RARE_CRAFT_POOL.filter((t) => !ownedIds.has(t.id));
    const chosenTemplate =
      unownedRareTemplates.length > 0
        ? unownedRareTemplates[Math.floor(Math.random() * unownedRareTemplates.length)]
        : RARE_CRAFT_POOL[Math.floor(Math.random() * RARE_CRAFT_POOL.length)];

    let forgedResult: SwordItem | null = null;
    let equippedWasConsumed = false;

    const updatedSwords = swords.map((s) => {
      const toConsume = consumeCounts.get(s.id) ?? 0;
      if (toConsume > 0) {
        const currentQty = getQuantity(s);
        const remaining = Math.max(0, currentQty - toConsume);
        if (remaining === 0 && s.name === playerStats.equippedSword) {
          equippedWasConsumed = true;
        }
        return {
          ...s,
          owned: remaining > 0,
          quantity: remaining,
          upgradeLevel: remaining > 0 ? s.upgradeLevel || 1 : 1,
        };
      }
      return s;
    });

    const existingRareIndex = updatedSwords.findIndex(
      (s) => s.id === chosenTemplate.id
    );

    if (existingRareIndex >= 0) {
      const existing = updatedSwords[existingRareIndex];
      const nextQty = existing.owned ? (existing.quantity ?? 1) + 1 : 1;
      forgedResult = {
        ...existing,
        owned: true,
        quantity: nextQty,
        upgradeLevel: existing.upgradeLevel || 1,
      };
      updatedSwords[existingRareIndex] = forgedResult;
    } else {
      forgedResult = {
        ...chosenTemplate,
        owned: true,
        quantity: 1,
        upgradeLevel: 1,
      };
      // Insert right after rare swords for clean ordering
      const lastRareIdx = updatedSwords.reduce(
        (acc, item, idx) => (item.rarity === "rare" ? idx : acc),
        -1
      );
      if (lastRareIdx >= 0) {
        updatedSwords.splice(lastRareIdx + 1, 0, forgedResult);
      } else {
        updatedSwords.push(forgedResult);
      }
    }

    setSwords(updatedSwords);
    setSelectedSlots([]);
    setLastForged(forgedResult);

    if (equippedWasConsumed && forgedResult) {
      const lvl = forgedResult.upgradeLevel || 1;
      const effectiveAtk = Math.round(
        forgedResult.attack * Math.pow(1.1, lvl - 1)
      );
      setPlayerStats((prev) => ({
        ...prev,
        equippedSword: forgedResult!.name,
        attack: 15 + effectiveAtk,
      }));
    }

    showNotice(
      "success",
      `Forged rare-tier blade: ${forgedResult.name} (+${forgedResult.attack} Atk)!`
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      {/* Header & Tabs */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Sword Arsenal & Blacksmith
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Collect legendary blades, upgrade weapon tiers (+10% Atk per level), or forge 3 common swords into 1 rare blade.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs font-mono text-amber-400">
            <span>🪙 {playerStats.gold} Gold</span>
            <span className="text-neutral-600">•</span>
            <span className="text-neutral-300">
              Common Blades: <strong className="text-white">{ownedCommonInstances.length}</strong>
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Sword Arsenal Views"
            className="inline-flex items-center gap-1 rounded-2xl border border-neutral-800 bg-neutral-900 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === "arsenal"}
              onClick={() => setSubTab("arsenal")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                subTab === "arsenal"
                  ? "bg-amber-500 text-neutral-950 shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>Arsenal</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === "crafting"}
              onClick={() => setSubTab("crafting")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                subTab === "crafting"
                  ? "bg-blue-500 text-white shadow-sm shadow-blue-500/20"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>Crafting</span>
              {ownedCommonInstances.length >= 3 && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-mono">
                  Ready
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Feedback Notice */}
      {notice && (
        <div
          role="status"
          className={`mb-6 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
              : "border-red-500/30 bg-red-950/30 text-red-300"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notice.type === "success" ? (
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            )}
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ARSENAL TAB */}
      {subTab === "arsenal" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {swords.map((sword) => {
            const isEquipped = sword.name === playerStats.equippedSword && sword.owned;
            const level = sword.upgradeLevel || 1;
            const qty = getQuantity(sword);
            const effectiveAttack = Math.round(
              sword.attack * Math.pow(1.1, level - 1)
            );
            const upgradeCost = Math.round((sword.price || 100) * 0.5 * level);
            const buyCost = sword.price > 0 ? sword.price : 30;

            const rarityColors = {
              common: "border-neutral-700 bg-neutral-900/50 text-neutral-300",
              rare: "border-blue-500/50 bg-blue-950/20 text-blue-400",
              epic: "border-purple-500/50 bg-purple-950/20 text-purple-400",
              legendary: "border-amber-500/50 bg-amber-950/20 text-amber-400",
              mythic: "border-red-500/50 bg-red-950/20 text-red-400",
            }[sword.rarity];

            return (
              <div
                key={sword.id}
                className={`relative flex flex-col justify-between rounded-3xl border p-6 transition-all hover:scale-[1.01] ${rarityColors}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider">
                        {sword.rarity}
                      </span>
                      {sword.owned && (
                        <span className="rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-mono font-bold text-amber-400 border border-amber-500/30">
                          Lv. {level}
                        </span>
                      )}
                      {qty > 1 && (
                        <span className="rounded-full bg-neutral-800 px-2.5 py-1 text-xs font-mono font-bold text-neutral-200 border border-neutral-700">
                          x{qty}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-sm font-bold text-amber-400 shrink-0">
                      ⚔️ +{effectiveAttack} Atk
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-white">
                    {sword.name}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                    {sword.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <span className="block text-xs text-neutral-500">
                      Durability
                    </span>
                    <span className="font-mono text-sm font-semibold text-neutral-300">
                      {sword.durability}/{sword.maxDurability}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {sword.owned && sword.rarity === "common" && (
                      <button
                        type="button"
                        onClick={() => buySword(sword)}
                        className="inline-flex items-center gap-1 rounded-xl bg-neutral-800 border border-neutral-700 px-2.5 py-2 text-xs font-bold text-neutral-200 hover:bg-neutral-700 transition-colors cursor-pointer"
                        title={`Buy another ${sword.name} for crafting (🪙 ${buyCost})`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>🪙 {buyCost}</span>
                      </button>
                    )}

                    {sword.owned && (
                      <button
                        type="button"
                        onClick={() => upgradeSword(sword)}
                        className="inline-flex items-center gap-1 rounded-xl bg-neutral-800 border border-neutral-700 px-3 py-2 text-xs font-bold text-amber-400 hover:bg-neutral-700 transition-colors cursor-pointer"
                        title={`Upgrade (+10% Atk) for 🪙 ${upgradeCost}`}
                      >
                        <ArrowUpCircle className="h-3.5 w-3.5" />
                        <span>Upgrade (🪙 {upgradeCost})</span>
                      </button>
                    )}

                    {isEquipped ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="h-4 w-4" /> Equipped
                      </span>
                    ) : sword.owned ? (
                      <button
                        type="button"
                        onClick={() => equipSword(sword)}
                        className="rounded-xl bg-neutral-800 px-3 py-2 text-xs font-bold text-white hover:bg-neutral-700 transition-colors cursor-pointer"
                      >
                        Equip
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => buySword(sword)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 cursor-pointer"
                      >
                        <span>Buy 🪙 {buyCost}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CRAFTING TAB */}
      {subTab === "crafting" && (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left: Forge Anvil & Slots */}
          <div className="rounded-3xl border border-blue-500/30 bg-neutral-900/60 p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 border border-blue-500/30 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400">
                  <Flame className="h-3.5 w-3.5" />
                  <span>Tier Transmutation Recipe</span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-white">
                  3 Common Swords → 1 Rare Sword
                </h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Place any 3 common-tier blades from your inventory into the forge slots to smelt them into a powerful rare-tier weapon.
                </p>
              </div>
              <button
                type="button"
                onClick={autoFillCommonSwords}
                disabled={ownedCommonInstances.length < 3}
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 px-3.5 py-2 text-xs font-bold text-neutral-200 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5 text-amber-400" />
                <span>Auto-Fill 3</span>
              </button>
            </div>

            {/* 3 Input Slots */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((index) => {
                const slotted = validSelectedSlots[index];
                return (
                  <div
                    key={index}
                    className={`relative flex min-h-[124px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-4 text-center transition-all ${
                      slotted
                        ? "border-amber-500/60 bg-amber-500/10"
                        : "border-neutral-700 bg-neutral-950/60"
                    }`}
                  >
                    {slotted ? (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleSlotItem(slotted)}
                          aria-label={`Remove ${slotted.name} from slot ${index + 1}`}
                          className="absolute right-2.5 top-2.5 rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                          Common Slot #{index + 1}
                        </span>
                        <p className="mt-1.5 text-sm font-bold text-white">
                          {slotted.name}
                        </p>
                        <span className="mt-1 font-mono text-xs text-amber-400">
                          ⚔️ +{slotted.attack} Atk
                        </span>
                      </>
                    ) : (
                      <>
                        <Swords className="h-5 w-5 text-neutral-600 mb-2" />
                        <span className="text-xs font-mono text-neutral-500">
                          Common Slot #{index + 1}
                        </span>
                        <span className="mt-1 text-[11px] text-neutral-600">
                          Select a blade →
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Forge Output Preview & Action */}
            <div className="mt-6 rounded-2xl border border-blue-500/30 bg-blue-950/20 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-400">
                  Guaranteed Outcome
                </span>
                <p className="mt-1 text-base font-bold text-white">
                  1x Rare-Tier Sword (28–35 Base Atk)
                </p>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Prioritizes unlocking unowned rare blades from the forge pool.
                </p>
              </div>
              <button
                type="button"
                onClick={forgeRareSword}
                disabled={validSelectedSlots.length !== 3}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-neutral-950 shadow-lg shadow-blue-500/20 hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity cursor-pointer"
              >
                <Hammer className="h-4 w-4" />
                <span>Forge Rare Sword ({validSelectedSlots.length}/3)</span>
              </button>
            </div>

            {/* Newly Forged Result Showcase */}
            {lastForged && (
              <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Recently Forged
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-white">
                    {lastForged.name}
                  </h3>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    RARE • ⚔️ +{lastForged.attack} Base Atk • Durability{" "}
                    {lastForged.durability}/{lastForged.maxDurability}
                  </p>
                </div>
                {playerStats.equippedSword === lastForged.name ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="h-4 w-4" /> Equipped
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => equipSword(lastForged)}
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-emerald-400 transition-colors cursor-pointer"
                  >
                    Equip Forged Sword
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Owned Common Swords Selector */}
          <div className="flex flex-col rounded-3xl border border-neutral-800 bg-neutral-900/50 p-6">
            <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Your Common-Tier Swords
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Click blades to add or remove them from the forge.
                </p>
              </div>
              <span className="rounded-full bg-neutral-800 px-2.5 py-1 text-xs font-mono font-bold text-neutral-300">
                {ownedCommonInstances.length} Owned
              </span>
            </div>

            <div className="mt-4 flex-1 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {ownedCommonInstances.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/50 p-6 text-center">
                  <p className="text-sm font-medium text-neutral-300">
                    No common-tier swords available.
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Purchase affordable common blades in the Arsenal tab to craft rare weapons.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubTab("arsenal")}
                    className="mt-4 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    Go to Arsenal Shop
                  </button>
                </div>
              ) : (
                ownedCommonInstances.map((item) => {
                  const isSelected = selectedKeySet.has(item.slotKey);
                  return (
                    <button
                      key={item.slotKey}
                      type="button"
                      onClick={() => toggleSlotItem(item)}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-amber-500 bg-amber-500/15"
                          : "border-neutral-800 bg-neutral-950/60 hover:border-neutral-600"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] font-mono uppercase text-neutral-400">
                            Common
                          </span>
                          <span className="truncate text-sm font-bold text-white">
                            {item.name}
                          </span>
                        </div>
                        <span className="mt-1 block font-mono text-xs text-amber-400">
                          ⚔️ +{item.attack} Atk
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold ${
                          isSelected
                            ? "bg-amber-500 text-neutral-950"
                            : "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {isSelected ? "Selected" : "Select"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {ownedCommonInstances.length > 0 && ownedCommonInstances.length < 3 && (
              <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-3.5 text-xs text-amber-300 flex items-center justify-between gap-3">
                <span>
                  Need {3 - ownedCommonInstances.length} more common{" "}
                  {3 - ownedCommonInstances.length === 1 ? "sword" : "swords"} to forge.
                </span>
                <button
                  type="button"
                  onClick={() => setSubTab("arsenal")}
                  className="shrink-0 rounded-lg bg-amber-500 px-2.5 py-1.5 font-bold text-neutral-950 hover:bg-amber-400 cursor-pointer"
                >
                  Buy More
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
