export interface PlayerStats {
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  gold: number;
  wins: number;
  losses: number;
  equippedSword: string;
}

export interface SwordItem {
  id: string;
  name: string;
  rarity: "common" | "rare" | "epic" | "legendary" | "mythic";
  attack: number;
  durability: number;
  maxDurability: number;
  price: number;
  description: string;
  owned: boolean;
  quantity?: number;
  upgradeLevel?: number;
}

export interface TerminalLine {
  id: string;
  text: string;
  type: "input" | "output" | "success" | "error" | "warning" | "system";
}
