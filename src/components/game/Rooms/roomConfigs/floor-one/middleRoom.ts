import { lostSoul2Character, lostSoul2Prompt, lostSoulNarration } from "@/components/game/characters/Shopkeeper/prompts";
import { LostSoul } from "@/components/game/models/mixamo/LostSoul";
import { MIDDLE_ROOM, HALLWAY_TWO, STARTING_ROOM } from "@/components/game/Rooms/constants";
import { gate, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Vector3 } from "three";

const roomLength = 30;
const roomWidth = 40;

const lostSoulStartingPos = new Vector3(0, 0.1, 3);
const lostSoulStartingRot = new Vector3(0, Math.PI, 0);

export const middleRoom: RoomConfig = {
  id: MIDDLE_ROOM,
  width: roomWidth,
  length: roomLength,
  showRoof: false,
  tileSize: 1,
  scale: new Vector3(1.7, 8, 4.5),
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(2), gate(5, { id: "", to: STARTING_ROOM }), wall(33)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([wall(2), gate(5, { id: "", to: HALLWAY_TWO }), wall(33)], roomWidth),
    },
    east: {
      direction: "east",
      runs: resolveRuns([wall(roomLength)], roomLength),
    },
    west: {
      direction: "west",
      runs: resolveRuns([wall(roomLength)], roomLength),
    },
  },
  roomObjects: [],
  encounters: [
    // { // TODO: Make this only activate from conversation battle trigger not by stepping into them
    //   encounterEnemies: [generateEnemy(lostSoul)],
    //   position: [lostSoulStartingPos.x + 1, lostSoulStartingPos.y + 1, lostSoulStartingPos.z + 1],
    //   rotation: [lostSoulStartingRot.x, lostSoulStartingRot.y, lostSoulStartingRot.z],
    //   entityId: "LostSoul2",
    //   afterPlayerVictory: REMOVE_ENCOUNTER,
    // },
  ],
  entities: [
    {
      id: "LostSoul2",
      position: lostSoulStartingPos,
      rotation: lostSoulStartingRot,
      modelScale: 1.5,
      Model: LostSoul,
    },
  ],
  triggers: [
    {
      id: "STAR_RIDDLE_ONE",
      event: {
        type: "START_TALKING",
        conversation: {
          npcId: "lostSoul2",
          prompt: lostSoul2Prompt,
          systemPrompt: lostSoul2Character,
          narration: lostSoulNarration,
        },
      },
      collider: { shape: "cuboid", args: [1, 4, 0.5], position: lostSoulStartingPos },
      position: [lostSoulStartingPos.x, lostSoulStartingPos.y, lostSoulStartingPos.z],
      rotation: [lostSoulStartingRot.x, lostSoulStartingRot.y, lostSoulStartingRot.z],
      onlyOnce: false,
    },
  ],
};
