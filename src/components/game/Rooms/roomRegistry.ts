import { startingRoom } from "@/components/game/Rooms/roomConfigs/floor-one/startingRoom";
import { hallwayOne } from "@/components/game/Rooms/roomConfigs/floor-one/hallwayOne";
import { RoomConfig } from "@/components/game/types";
import { hallwayTwo } from "@/components/game/Rooms/roomConfigs/floor-one/hallwayTwo";
import { middleRoom } from "@/components/game/Rooms/roomConfigs/floor-one/middleRoom";
import { stairwayOne } from "@/components/game/Rooms/roomConfigs/floor-one/stairwayOne";

export const ROOMS: Record<string, RoomConfig> = {
  startingRoom,
  hallwayOne,
  hallwayTwo,
  middleRoom,
  stairwayOne
};