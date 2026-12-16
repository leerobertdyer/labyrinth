import { Player, ShopListing } from "@/components/game/combat/types";


type ICalculateDamage = {
  player: Player;
  isPlayerDefending: boolean;
  rawDamage: number;
};

export function calculateIncomingDamage({ player, isPlayerDefending, rawDamage }: ICalculateDamage): number {
  const defenseMultiplier = 4;
  const defenseBuffer = player.defense * (isPlayerDefending ? defenseMultiplier : 1);
  console.log({ defenseBuffer, defenseMultiplier, player });
  return Math.max(0, rawDamage - defenseBuffer);
}

export function buyItem(player: Player, items: ShopListing[], itemId: string) {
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
