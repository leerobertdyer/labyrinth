import { MIDDLE_ROOM, HALLWAY_TWO } from "@/components/game/Rooms/constants";
import { allWalls, gate, resolveRuns, wall, wallsWithGate } from "@/components/game/Rooms/roomUtils";
import { RoomConfig } from "@/components/game/types";
import { Vector3 } from "three";

const roomLength = 30;
const roomWidth = 10;

export const hallwayTwo: RoomConfig = {
  id: HALLWAY_TWO,
  width: roomWidth,
  length: roomLength,
  tileSize: 1,
  scale: new Vector3(1.7, 8, 4.5),
  edges: {
    north: {
      direction: "north",
      runs: resolveRuns([wall(2), gate(4), wall(4)], roomWidth),
    },
    south: {
      direction: "south",
      runs: resolveRuns([wall(2), gate(4), wall(4)], roomWidth),
    },
    east: {
      direction: "east",
      runs: resolveRuns([wall(roomLength)], roomLength)
    },
    west: {
      direction: "west",
      runs: resolveRuns([wall(roomLength)], roomLength)
    },
  },
  roomObjects: [],
  encounters: [],
  entities: [],
  connections: {
    south: MIDDLE_ROOM,
    north: HALLWAY_TWO,
  },
};
