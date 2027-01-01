import { lostSoul2Character, lostSoul2Prompt, lostSoulNarration } from "@/components/game/characters/Shopkeeper/prompts";
import { generateEnemy, lostSoul } from "@/components/game/combat/registry/enemies";
import { LostSoul } from "@/components/game/models/mixamo/LostSoul";
import { TorchQ } from "@/components/game/models/quaternius/Torch";
import { MIDDLE_ROOM, HALLWAY_TWO, STARTING_ROOM, RANDOM_ROOM, BATTLE_ROOM } from "@/components/game/Rooms/constants";
import { gate, placeObjects, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Euler, Vector3 } from "three";

const roomLength = 30;
const roomWidth = 40;

const lostSoulStartingPos = new Vector3(0, 0.1, 3);
const lostSoulStartingRot = new Vector3(0, Math.PI, 0);
const encounterId = "F1_LOST_SOUL_ENCOUNTER";

const torches = placeObjects({
  scale: new Vector3(1, 1, 1),
  rotation: new Euler(0, 0, 0),
  Model: TorchQ,
},
[
  new Vector3(0, 1,4),
  new Vector3(2, 1,4),
  new Vector3(-2, 1,4),
])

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
      runs: resolveRuns(
        [
          wall(2),
          gate(5, { id: "F1_middleRoom_northWest", to: HALLWAY_TWO }),
          wall(8),
          gate(10, { id: "F1_middleRoom_north", to: BATTLE_ROOM }),
          wall(8),
          gate(5, { id: "F1_middleRoom_northEast", to: HALLWAY_TWO }),
          wall(2),
        ],
        roomWidth,
      ),
    },
    south: {
      direction: "south",
      runs: resolveRuns(
        [wall(2), gate(5, { id: "F1_middleRoom_south", to: STARTING_ROOM }), wall(26), gate(5, { id: "F1_middleRoom_southWest", to: RANDOM_ROOM }), wall(2)],
        roomWidth,
      ),
    },
    east: {
      direction: "east",
      runs: resolveRuns([wall(10), gate(10, { id: "F1_middleRoom_east", to: RANDOM_ROOM }), wall(10)], roomLength),
    },
    west: {
      direction: "west",
      runs: resolveRuns(
        [
          wall(2),
          gate(5, { id: "F1_middleRoom_westSouth", to: RANDOM_ROOM }),
          wall(3),
          gate(5, { id: "F1_middleRoom_west", to: BATTLE_ROOM }),
          wall(2),
          gate(5, { id: "F1_middleRoom_westNorth", to: RANDOM_ROOM }),
          wall(8),
        ],
        roomLength,
      ),
    },
  },
  roomObjects: [...torches],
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
          encounter: {
            id: encounterId,
            encounterEnemies: [generateEnemy(lostSoul)],
            position: [lostSoulStartingPos.x + 1, lostSoulStartingPos.y + 1, lostSoulStartingPos.z + 1],
            rotation: [lostSoulStartingRot.x, lostSoulStartingRot.y, lostSoulStartingRot.z],
            entityId: "LostSoul2",
            afterPlayerVictory: { type: "REMOVE_ENCOUNTER", encounterId: encounterId },
          },
        },
      },
      collider: { shape: "cuboid", args: [2, 4, 2] },
      position: [lostSoulStartingPos.x, lostSoulStartingPos.y, lostSoulStartingPos.z],
      rotation: [lostSoulStartingRot.x, lostSoulStartingRot.y, lostSoulStartingRot.z],
      onlyOnce: false,
    },
  ],
};
