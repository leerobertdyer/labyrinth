import { TorchQ } from "@/components/game/models/quaternius/Torch";
import { MIDDLE_ROOM, HALLWAY_TWO, RANDOM_ROOM } from "@/components/game/Rooms/constants";
import { gate, placeObjects, resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Euler, Vector3 } from "three";

const roomLength = 30;
const roomWidth = 10;

const torches = placeObjects(
  {
    rotation: new Euler(0, Math.PI / 2, 0),
    scale: new Vector3(2, 2, 2),
    Model: TorchQ,
  },
  [new Vector3(4, 3.1, roomLength / 2 - 4.5), new Vector3(-4, 3.1, roomLength / 2 - 4.5)],
);

export const hallwayTwo: RoomConfig = {
  id: HALLWAY_TWO,
  width: roomWidth,
  length: roomLength,
  tileSize: 1,
  scale: new Vector3(1.7, 8, 4.5),
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(2), gate(6, { id: "F1_hallwayTwo_north", to: MIDDLE_ROOM }), wall(2)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([wall(2), gate(5, { id: "F1_hallwayTwo_south", to: RANDOM_ROOM }), wall(3)], roomWidth),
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
  roomObjects: [...torches],
  entities: [],
};
