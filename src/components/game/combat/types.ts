// ---------- Combat ----------

import { RoomId } from "@/components/game/Rooms/resolvePortal";

export type BattleStats = {
  health: number;
  maxHealth: number;
  experience: number; // player: how much they have | enemy: how much they give
  attack: number;
  speed: number;
  defense: number;
  // charisma, intimidation, accuracy, evasion, critical, statusEffects,
  // skills, spells, abilities, traits: add as they get built
};

export type Enemy = BattleStats & {
  id: string;
  image: string;
  name: string;
  selected: boolean;
  enemyType: string;
  chattiness: number;
  systemPrompt: string;
};

export type CombatViews = "PLAYER" | "ENEMY" | "CHAT";

// ---------- Items: definitions (static catalog, never mutated) ----------

export type Item = {
  id: string;
  name: string;
  description: string;
  image: string;
  value: number;
  weight: number;
};

export type ConsumableEffect =
  | { type: "HEAL"; amount: number }
  | { type: "AMNESIA_DOWN"; amount: number }

export type Consumable = Item & {
  kind: "CONSUMABLE";
  effect: ConsumableEffect;
};

export type ArmorLocation = "HEAD" | "CHEST" | "ARMS" | "LEGS" | "FEET" | "HANDS";

export type Armor = Item & {
  kind: "ARMOR";
  def: number;
  location: ArmorLocation;
};

export type Weapon = Item & {
  kind: "WEAPON";
  att: number;
  accuracy: number;
  hands: 1 | 2;
};

export type AnyItem = Weapon | Armor | Consumable;

// ---------- Items: instances (what a player owns) ----------

export type InventoryEntry = {
  itemId: string;
  quantity: number;
};

export type EquipmentSlot = ArmorLocation | "MAIN_HAND" | "OFF_HAND";

// slot -> itemId
export type Equipment = Partial<Record<EquipmentSlot, string>>;

// ---------- Shops ----------

export type ShopListing = {
  itemId: string;
  price: number;
  stock: number;
};

// ---------- Player ----------

export type Player = BattleStats & {
  image: string;
  isDefending: boolean;
  inventory: InventoryEntry[];
  equipment: Equipment;
  currency: number;
  unspentPoints: number;
  amnesia: number;
};