import { RANDOM_ROOM_ADDITIONAL_CHANCE } from "@/app/constants";
import { RANDOM_ROOM, STAIRWAY_ONE, BATTLE_ROOM } from "@/components/game/Rooms/constants";
import { ROOMS } from "@/components/game/Rooms/roomRegistry";

export type RoomId = keyof typeof ROOMS;

interface IResolvePortal {
  level: string;
  from: RoomId;
  to: RoomId;
  amnesia?: number;
}

export function resolvePortal({ level, from, to, amnesia = 0 }: IResolvePortal): RoomId | undefined {
  const roomsInFloor = ROOMS[level];
  const intended = roomsInFloor.find((room) => room.id === to);
  // console.log("resolvePortal Debug:", { intended, level, from, to, amnesia, roomsInFloor });
  if (to === RANDOM_ROOM) return getRandomRoomId(level, [STAIRWAY_ONE, from]);
  if (to === BATTLE_ROOM) return BATTLE_ROOM;

  if (!intended) return undefined;
  const misfireChance = amnesia / 100; // Direct percent based on amnesia
  if (Math.random() + RANDOM_ROOM_ADDITIONAL_CHANCE >= misfireChance) return intended.id;

  return getRandomRoomId(level, [intended.id, from]) ?? intended.id;
}

export function getRandomRoomId(level: string, excluded: RoomId[]): RoomId {
  const ids = ROOMS[level].map((room) => room.id).filter((id) => !excluded.includes(id));
  return ids[Math.floor(Math.random() * ids.length)];
}
