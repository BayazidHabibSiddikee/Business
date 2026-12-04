import React from "react";
import { Trophy, Swords, Medal } from "lucide-react";

const LEADERBOARD_USERS = [
  { rank: 1, name: "KuroSaber", level: 48, wins: 342, losses: 12, sword: "Excalibur.sh" },
  { rank: 2, name: "ShadowBlade99", level: 42, wins: 289, losses: 24, sword: "Sunfire Dragon Slayer" },
  { rank: 3, name: "TerminalKnight", level: 39, wins: 251, losses: 18, sword: "Muramasa Shadow Katana" },
  { rank: 4, name: "VikingLord_X", level: 35, wins: 198, losses: 45, sword: "Vanguard Steel Broadsword" },
  { rank: 5, name: "CodeNinja", level: 31, wins: 164, losses: 30, sword: "Muramasa Shadow Katana" },
];

export function Leaderboard() {
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white">Global SwordCLI Arena Leaderboard</h1>
        <p className="mt-1 text-sm text-neutral-400">Top ranked terminal swordsmen across all realms.</p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/50 backdrop-blur-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-900 text-xs font-mono uppercase tracking-wider text-neutral-400">
              <th className="px-6 py-4">Rank</th>
              <th className="px-6 py-4">Swordsman</th>
              <th className="px-6 py-4">Level</th>
              <th className="px-6 py-4">Record (W/L)</th>
              <th className="px-6 py-4">Equipped Blade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800 font-mono text-sm">
            {LEADERBOARD_USERS.map((user) => (
              <tr key={user.rank} className="hover:bg-neutral-800/50 transition-colors">
                <td className="px-6 py-4">
                  <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-bold text-xs ${
                    user.rank === 1 ? "bg-amber-500 text-neutral-950 shadow-lg shadow-amber-500/20" :
                    user.rank === 2 ? "bg-neutral-300 text-neutral-950" :
                    user.rank === 3 ? "bg-orange-700 text-white" : "bg-neutral-800 text-neutral-400"
                  }`}>
                    #{user.rank}
                  </span>
                </td>
                <td className="px-6 py-4 font-bold text-white font-sans">{user.name}</td>
                <td className="px-6 py-4 text-amber-400">Lv. {user.level}</td>
                <td className="px-6 py-4 text-neutral-300">
                  <span className="text-emerald-400 font-bold">{user.wins}W</span> / <span className="text-red-400">{user.losses}L</span>
                </td>
                <td className="px-6 py-4 text-neutral-400">🗡️ {user.sword}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
