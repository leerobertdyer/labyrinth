import { RANDOM_ROOM_ADDITIONAL_CHANCE } from "@/app/constants";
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
  if (!intended) return undefined;

  const misfireChance = amnesia / 100; // Direct percent based on amnesia
  if (Math.random() + RANDOM_ROOM_ADDITIONAL_CHANCE >= misfireChance) return intended.id;

  return getRandomRoomId([intended.id, from]) ?? intended.id;
}

function getRandomRoomId(excluded: RoomId[]): RoomId | undefined {
  const ids = (Object.keys(ROOMS) as RoomId[]).filter((id) => !excluded.includes(id));
  return ids[Math.floor(Math.random() * ids.length)];
}
