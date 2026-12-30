import { MAX_AMNESIA_AMOUNT } from "@/app/constants";
import { Consumable, Player } from "@/components/game/combat/types";

export function applyExperienceGain(player: Player, gainedXp: number): Player {
  const currentPlayerLevel = getPlayerLevel(player.experience);
  const newXp = player.experience + gainedXp;
  const nextPlayerLevel = getPlayerLevel(newXp);
  if (nextPlayerLevel > currentPlayerLevel) player = levelUp(player);

  return {
    ...player,
    experience: newXp,
  };
}

export function getPlayerLevel(totalXp: number): number {
  if (totalXp >= 2500) return 4;
  if (totalXp >= 1200) return 3;
  if (totalXp >= 500) return 2;
  return 1;
}

export function levelUp(p: Player) {
  p.health += 5;
  p.unspentPoints += 3;
  return p;
}

export function handleConsumeItem(i: Consumable, p: Player): Player {
  const inventory = p.inventory
    .map((e) => (e.itemId === i.id ? { ...e, quantity: e.quantity - 1 } : e))
    .filter((e) => e.quantity > 0);

  switch (i.effect.type) {
    case "HEAL": {
      const newTotal = p.health + i.effect.amount;
      return newTotal > p.maxHealth ? { ...p, health: p.maxHealth, inventory } : { ...p, health: newTotal, inventory };
    }
    case "AMNESIA_DOWN": {
      const newTotal = p.amnesia + i.effect.amount;
      return newTotal > MAX_AMNESIA_AMOUNT
        ? { ...p, amnesia: MAX_AMNESIA_AMOUNT, inventory }
        : { ...p, amnesia: newTotal, inventory };
    }
  }
}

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
