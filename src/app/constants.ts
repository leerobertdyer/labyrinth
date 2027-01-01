import { Player } from "@/components/game/combat/types";
import { Direction } from "@/components/game/types";
import { Vector3 } from "three";

export const explorationControls = [
  { name: "moveForward", keys: ["w", "W"] },
  { name: "moveBackward", keys: ["s", "S"] },
  { name: "strafeLeft", keys: ["a", "A"] },
  { name: "strafeRight", keys: ["d", "D"] },
  { name: "rotateLeft", keys: ["ArrowLeft", "j", "J"] },
  { name: "rotateRight", keys: ["ArrowRight", "l", "L"] },
  { name: "camUp", keys: ["ArrowUp", "i", "I"] },
  { name: "camDown", keys: ["ArrowDown", "k", "K"] },
  { name: "jump", keys: ["Space"] },
  { name: "pause", keys: ["p", "P"] },
];

export const playerRotateSpeed = 2;
export const playerCamRotateSpeed = 1.5;
export const playerCamRadius = 6;
export const STARTING_POINT = new Vector3(0, 0.1, -8);
export const BLUE = "#3983c4";
export const RED = "#b5040f";

export const JUMP_STRENGTH = 9;
export const GROUND_RAY_LENGTH = 0.35;
export const GROUND_RAY_ORIGIN_OFFSET = 0.05;

export const MOVEMENT_DISABLED_STATES = ["paused", "dead", "inCombat", "talking", "levelUp"] as const;
export const MAX_AMNESIA_AMOUNT = 100;
export const AMNESIA_ON_FLEE_AMOUNT = 15;
export const AMNESIA_ON_DEATH_AMOUNT = 25;
export const RANDOM_ROOM_ADDITIONAL_CHANCE = 0.05;

export const startingPlayer: Player = {
  health: 30,
  amnesia: 0,
  currency: 100,
  equipment: {},
  maxHealth: 30,
  experience: 0,
  attack: 50,
  speed: 17,
  defense: 1,
  image: "/sprites/Hero.png",
  isDefending: false,
  inventory: [],
  unspentPoints: 0,
};

export const MOVE_NPC = "MOVE_NPC";
export const REMOVE_NPC = "REMOVE_NPC";
export const SHOW_NPC = "SHOW_NPC";
export const GATE_OFFSET = .6;
export const LEVEL_THRESHOLDS = {
  1: 0,
  2: 1000,
  3: 2000,
  4: 5000,
  5: 12000,
  6: 20000,
  7: 50000,
  8: 75000,
  9: 110000,
};
