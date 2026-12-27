import { BannerRed } from "@/components/game/models/kenney/fantasyTown/banner-red";
import { Barrels } from "@/components/game/models/kenney/retroMedieval/barrels";
import { FloorStairs } from "@/components/game/models/kenney/retroMedieval/floor-stairs";
import { TorchQ } from "@/components/game/models/quaternius/Torch";
import { STAIRWAY_ONE, THE_INN_BETWEEN } from "@/components/game/Rooms/constants";
import { invisibleWall, noWall, placeObjects, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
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

const stairs = placeObjects(
  {
    rotation: new Euler(0, Math.PI, 0),
    scale: new Vector3(roomWidth / 4, 10, 20),
    Model: FloorStairs,
  },
  [
    new Vector3(-roomWidth / 4 - 3.25, -3.5, roomLength - 15.5),
    new Vector3(-roomWidth / 4 + 3, -3.5, roomLength - 15.5),
    new Vector3(roomWidth / 4 - 3.25, -3.5, roomLength - 15.5),
    new Vector3(roomWidth / 4 + 3, -3.5, roomLength - 15.5),

    new Vector3(-roomWidth / 4 - 3.25, -6.5, roomLength + 4.5),
    new Vector3(-roomWidth / 4 + 3, -6.5, roomLength + 4.5),
    new Vector3(roomWidth / 4 - 3.25, -6.5, roomLength + 4.5),
    new Vector3(roomWidth / 4 + 3, -6.5, roomLength + 4.5),

    new Vector3(-roomWidth / 4 - 3.25, -9.5, roomLength + 24.5),
    new Vector3(-roomWidth / 4 + 3, -9.5, roomLength + 24.5),
    new Vector3(roomWidth / 4 - 3.25, -9.5, roomLength + 24.5),
    new Vector3(roomWidth / 4 + 3, -9.5, roomLength + 24.5),
  ],
);

const torches = placeObjects(
  {
    rotation: new Euler(0, Math.PI / 2, 0),
    scale: new Vector3(2, 2, 2),
    Model: TorchQ,
  },
  [new Vector3(roomWidth / 4 + 4, 0.1, roomLength / 2 - 1), new Vector3(-roomWidth / 4 - 4, 0.1, roomLength / 2 - 1)],
);

export const stairwayOne: RoomConfig = {
  id: STAIRWAY_ONE,
  width: roomWidth,
  length: roomLength,
  tileSize: 1,
  scale: roomScale,
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(roomWidth)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([noWall(roomWidth)], roomWidth),
    },
    east: {
      direction: "east",
      runs: resolveRuns([wall(roomLength), invisibleWall(roomLength*2)], roomLength),
    },
    west: {
      direction: "west",
      runs: resolveRuns([wall(roomLength), invisibleWall(roomLength*2)], roomLength),
    },
  },
  roomObjects: [...barrels, ...banners, ...torches, ...stairs],
  triggers: [
    {
      id: "STAIRWAY_ONE",
      event: {
        type: "DESCEND_LEVEL",
        level: "floorTwo",
      },
      collider: { shape: "cuboid", args: [roomWidth * 0.5, roomScale.y, 1] },
      position: [0, 0, 10],
      rotation: [0, 0, 0],
      onlyOnce: true,
    },
  ],
  encounters: [],
  entities: [],
  connections: {
    down: THE_INN_BETWEEN,
  },
};
