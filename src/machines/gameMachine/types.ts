import { Player, ShopListing } from "@/components/game/combat/types";
import { RoomId } from "@/components/game/Rooms/resolvePortal";
import { EncounterConfig } from "@/components/game/types";

export type MemoryPiles = Record<RoomId, number>;

export type GameContext = {
  player: Player;
  room: string; // roomId
  memoryPiles?: MemoryPiles;
  lockedDoors: string[];
  encounter: EncounterConfig;
  triggeredEvents: string[];
  conversation: ConversationTrigger;
  shopListings: ShopListing[];
  currentLevel: string;
  canDescend: boolean;
  completed: string[]; // encounterIds | triggerIds | ...
};

export type GameEvent =
  | { type: "LEVEL_UP"; level: number }
  | { type: "CONFIRM_STATS"; player: Player }
  | { type: "NEW_GAME" }
  | { type: "TRIGGER_FIRED"; id: string }
  | { type: "PLAYER_HIT"; damage: number }
  | { type: "ENTER_COMBAT"; encounter: EncounterConfig, roomId?: RoomId }
  | { type: "LEAVE_COMBAT"; player: Player }
  | { type: "ADD_ENCOUNTERS"; encounters: string[] }
  | { type: "REMOVE_ENCOUNTER"; encounterId: string }
  | { type: "VICTORY"; player: Player }
  | { type: "DEFEAT" }
  | { type: "DESCEND_LEVEL"; level: string }
  | { type: "PAUSE" }
  | { type: "UNPAUSE" }
  | { type: "RESPAWN"; room: string }
  | { type: "FLASH_SCREEN"; color: string; intensity: number }
  | { type: "START_TALKING"; conversation: ConversationTrigger }
  | { type: "FINISH_TALKING" }
  | { type: "OFFER_SHOP" }
  | { type: "EXIT_SHOP" }
  | { type: "BUY_ITEM"; itemId: string }
  | { type: "COMBAT_LOST" }
  | { type: "CHANGE_ROOM"; roomId: RoomId }
  | { type: "GAME_OVER" };

export type GameEmit =
  | { type: "FLASH_SCREEN"; color: string; intensity: number }
  | { type: "TELEPORT_PLAYER"; level: string; roomId?: string }
  | { type: "BATTLE_WON"; encounter: EncounterConfig }
  | { type: "BATTLE_LOST"; encounter: EncounterConfig };

export type ConversationTrigger = {
  npcId: string;
  prompt: string; // Immediate prompt for npc to begin talking
  systemPrompt: string; // NPC character and background
  encounter?: EncounterConfig;
  greeting?: string; // optional hardcoded first line before AI takes over
  narration?: string; // optional setup text for story (also useful for buying time for model response)
  shopItems?: ShopListing[];
};
