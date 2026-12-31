import {} from "@/app/constants";
import { generateEnemy, skeleton } from "@/components/game/combat/registry/enemies";
import { Barrels } from "@/components/game/models/kenney/retroMedieval/barrels";
import { Skeleton } from "@/components/game/models/ldyer/Skeleton";
import { HALLWAY_ONE, HALLWAY_TWO, STAIRWAY_ONE } from "@/components/game/Rooms/constants";
import { gate, placeObjects, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Euler, Vector3 } from "three";

const roomLength = 30;
const roomWidth = 13;

const barrels = placeObjects(
  {
    rotation: new Euler(0, Math.PI / 2, 0),
    scale: new Vector3(4, 4, 4),
    Model: Barrels,
  },
  [
    new Vector3(roomWidth / 2 - 1, 0.1, 0),
    new Vector3(roomWidth / 2 - 1, 0.1, 3),
    new Vector3(roomWidth / 2 - 1, 0.1, 6),
    new Vector3(roomWidth / 2 - 1, 0.1, -3),
  ],
);

const skeletonStartingPos = new Vector3(0, 0.1, roomWidth);
const skeletonStartingRot = new Vector3(0, Math.PI, 0);
const encounterId = "F1_hallwayOne_skeleton";

export const hallwayOne: RoomConfig = {
  id: HALLWAY_ONE,
  width: roomWidth,
  length: roomLength,
  tileSize: 1,
  scale: new Vector3(1.7, 8, 4.5),
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(roomWidth)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([wall(3), gate(7, { id: "F1_hallwayOne_south", to: STAIRWAY_ONE }), wall(3)], roomWidth),
    },
    east: {
      direction: "east",
      runs: resolveRuns([wall(roomLength)], roomLength),
    },
    west: {
      direction: "west",
      runs: resolveRuns([wall(12), gate(5, { id: "F1_hallwayOne_west", to: HALLWAY_TWO }), wall(13)], roomLength),
    },
  },
  roomObjects: [...barrels],

  entities: [
    {
      id: "Skeleton",
      position: skeletonStartingPos,
      rotation: skeletonStartingRot,
      triggers: [
        {
          id: "F1_STARTING_ROOM_SHOPKEEPER",
          event: {
            type: "START_TALKING",
            conversation: {
              npcId: "skeleton",
              prompt: "Disparage this intruder. Let them know you guard the gate and will never let them past.",
              systemPrompt: skeleton.systemPrompt,
              narration: "A skeleton. Perhaps, a skeleton key, but maybe more is needed to unbar the way.",
              encounter: {
                id: encounterId,
                encounterEnemies: [generateEnemy(skeleton)],
                position: [skeletonStartingPos.x + 1, skeletonStartingPos.y + 1, skeletonStartingPos.z + 1],
                rotation: [skeletonStartingRot.x, skeletonStartingRot.y, skeletonStartingRot.z],
                entityId: "Skeleton",
                afterPlayerVictory: { type: "REMOVE_ENCOUNTER", encounterId: encounterId },
              },
              shopItems: [],
            },
          },
          collider: { shape: "cuboid", args: [4, 4, 4] },
          onlyOnce: false,
        },
      ],
      modelScale: 1.5,
      Model: Skeleton,
    },
  ],
};
