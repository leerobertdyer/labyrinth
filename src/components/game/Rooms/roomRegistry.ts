import { RoomConfig } from "@/components/game/types";
import { floorOne } from "@/components/game/Rooms/roomConfigs/floor-one";
import { floorTwo } from "@/components/game/Rooms/roomConfigs/floor-two";

export const ROOMS: Record<string, RoomConfig[]> = {
  floorOne,
  floorTwo
};

export function getRoom(level: string, roomId: string) {
  return ROOMS[level].find((room) => room.id === roomId)
}