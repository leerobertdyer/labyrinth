import { AnyItem } from "./types";

export const ITEMS: Record<string, AnyItem> = {
  "heal-body": {
    id: "heal-body", kind: "CONSUMABLE", name: "Heal Your Body",
    description: "Close rents in flesh and bone", image: "", value: 10, weight: 0,
    effect: { type: "HEAL", amount: 25 },
  },
  "heal-mind": {
    id: "heal-mind", kind: "CONSUMABLE", name: "Heal Your Mind",
    description: "Clear the fog that wraps your thoughts", image: "", value: 10, weight: 0,
    effect: { type: "AMNESIA_DOWN", amount: 10 },
  },
};

export function getItem(itemId: string): AnyItem {
  const item = ITEMS[itemId];
  if (!item) throw new Error(`Unknown item: ${itemId}`);
  return item;
}