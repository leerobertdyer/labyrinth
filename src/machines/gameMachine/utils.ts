import { Player, ShopListing } from "@/components/game/combat/types";

export function buyItem(player: Player, items: ShopListing[], itemId: string): { player: Player; items: ShopListing[] } | null {
  const listing = items.find((l) => l.itemId === itemId);
  if (!listing || listing.stock <= 0 || player.currency < listing.price) return null;

  const owned = player.inventory.find((e) => e.itemId === itemId);
  const inventory = owned
    ? player.inventory.map((e) => (e.itemId === itemId ? { ...e, quantity: e.quantity + 1 } : e))
    : [...player.inventory, { itemId, quantity: 1 }];

  return {
    player: { ...player, currency: player.currency - listing.price, inventory },
    items: items.map((l) => (l.itemId === itemId ? { ...l, stock: l.stock - 1 } : l)),
  };
}
