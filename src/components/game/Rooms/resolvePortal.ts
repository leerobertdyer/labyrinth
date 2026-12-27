import { RANDOM_ROOM_ADDITIONAL_CHANCE } from "@/app/constants";
import { ROOMS } from "@/components/game/Rooms/roomRegistry";
import { Direction } from "@/components/game/types";

export type RoomId = keyof typeof ROOMS;

interface IResolvePortal {
  from: RoomId;
  exit: Direction;
  amnesia?: number;
}

export function resolvePortal({ from, exit, amnesia = 0 }: IResolvePortal): RoomId | undefined {
  const intended = ROOMS[from].connections?.[exit];
  if (!intended) return undefined;

  const misfireChance = amnesia / 100; // Direct percent based on amnesia
  if (Math.random() + RANDOM_ROOM_ADDITIONAL_CHANCE >= misfireChance) return intended;
 
  return getRandomRoomId([intended, from]) ?? intended;
}

function getRandomRoomId(excluded: RoomId[]): RoomId | undefined {
  const ids = (Object.keys(ROOMS) as RoomId[]).filter((id) => !excluded.includes(id));
  return ids[Math.floor(Math.random() * ids.length)];
}
