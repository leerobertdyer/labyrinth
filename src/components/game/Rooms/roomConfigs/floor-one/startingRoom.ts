import { narrationStartingRoom, shopkeeperCharacter, startingRoomPrompt } from "@/components/game/characters/Shopkeeper/prompts";
import Shopkeeper from "@/components/game/characters/Shopkeeper/Shopkeeper";
import { generateEnemy, ShopKeeperOne } from "@/components/game/combat/registry/enemies";
import { BannerRed } from "@/components/game/models/kenney/fantasyTown/banner-red";
import { Barrels } from "@/components/game/models/kenney/retroMedieval/barrels";
import { TorchQ } from "@/components/game/models/quaternius/Torch";
import { HALLWAY_ONE, STARTING_ROOM } from "@/components/game/Rooms/constants";
import { gate, placeObjects, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Euler, Vector3 } from "three";

const roomLength = 40;
const roomWidth = 25;
const roomScale = new Vector3(1.7, 8, 4.5);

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
    new Vector3(-roomWidth / 2 + 1, 0.1, 0),
    new Vector3(-roomWidth / 2 + 1, 0.1, 3),
    new Vector3(-roomWidth / 2 + 1, 0.1, 6),
    new Vector3(-roomWidth / 2 + 1, 0.1, -3),
  ],
);

const banners = placeObjects(
  {
    rotation: new Euler(0, Math.PI / 2, 0),
    scale: new Vector3(4, 4, 4),
    Model: BannerRed,
  },
  [
    new Vector3(roomWidth / 2 - 1, 0.1, 0),
    new Vector3(roomWidth / 2 - 1, 0.1, 3),
    new Vector3(roomWidth / 2 - 1, 0.1, 6),
    new Vector3(roomWidth / 2 - 1, 0.1, 9),
    new Vector3(roomWidth / 2 - 1, 0.1, -3),
    new Vector3(-roomWidth / 2 + 1, 0.1, 0),
    new Vector3(-roomWidth / 2 + 1, 0.1, 3),
    new Vector3(-roomWidth / 2 + 1, 0.1, 6),
    new Vector3(-roomWidth / 2 + 1, 0.1, 9),
    new Vector3(-roomWidth / 2 + 1, 0.1, -3),
  ],
);

const torches = placeObjects(
  {
    rotation: new Euler(0, Math.PI / 2, 0),
    scale: new Vector3(2, 2, 2),
    Model: TorchQ,
  },
  [
    // North Wall
    new Vector3(roomWidth / 4 - 3, 0.1, roomLength / 2 - 1),
    new Vector3(-roomWidth / 4 + 5, 0.1, roomLength / 2 - 1),

    // Second Row
    new Vector3(-roomWidth / 2 + 1.5, 0.1, roomLength / 4),
    new Vector3(roomWidth / 2 - 1.5, 0.1, roomLength / 4),

    // Third Row
    new Vector3(-roomWidth / 2 + 1.5, 0.1, -roomLength / 2 + 12),
    new Vector3(roomWidth / 2 - 1.5, 0.1, -roomLength / 2 + 12),

    // South Wall
    new Vector3(-roomWidth / 2 + 3, 5, -roomLength / 2 + 1),
    new Vector3(roomWidth / 2 - 3, 5, -roomLength / 2 + 1),
  ],
);

const shopkeeperStartingPos = new Vector3(1, 0, 17);
const shopkeeperStartingRot = new Vector3(0, Math.PI, 0);
export const f1StartingRoomEncounterId = "F1_startingRoom_shopkeeper";

export const startingRoom: RoomConfig = {
  id: STARTING_ROOM,
  width: roomWidth,
  length: roomLength,
  tileSize: 1,
  scale: roomScale,
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(3), gate(5, { id: "F1_startingRoom_north", to: HALLWAY_ONE }), wall(17)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([wall(roomWidth)], roomWidth),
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
  roomObjects: [...barrels, ...banners, ...torches],
  triggers: [],
  entities: [
    {
      id: "shopkeeper",
      triggers: [
        {
          id: "F1_STARTING_ROOM_SHOPKEEPER",
          event: {
            type: "START_TALKING",
            conversation: {
              npcId: "shopkeeper",
              prompt: startingRoomPrompt,
              systemPrompt: shopkeeperCharacter,
              narration: narrationStartingRoom,
              encounter: {
                id: f1StartingRoomEncounterId,
                encounterEnemies: [generateEnemy(ShopKeeperOne)],
                position: [shopkeeperStartingPos.x, shopkeeperStartingPos.y, shopkeeperStartingPos.z],
                rotation: [shopkeeperStartingRot.x, shopkeeperStartingRot.y, shopkeeperStartingRot.z],
                entityId: "shopkeeper",
                afterPlayerDefeat: { type: "REMOVE_ENCOUNTER", encounterId: f1StartingRoomEncounterId },
                afterPlayerVictory: { type: "REMOVE_ENCOUNTER", encounterId: f1StartingRoomEncounterId },
              },
              shopItems: [
                { itemId: "heal-body", stock: 5, price: 5 },
                { itemId: "heal-mind", stock: 2, price: 5 },
              ],
            },
          },
          collider: { shape: "cuboid", args: [4, roomScale.y / 2, 4] },
          onlyOnce: false,
        },
      ],
      position: shopkeeperStartingPos,
      rotation: shopkeeperStartingRot,
      modelScale: 2.5,
      Model: Shopkeeper,
    },
  ],
};
