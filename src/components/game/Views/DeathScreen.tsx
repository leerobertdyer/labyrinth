import { STARTING_POINT } from "@/app/constants";
import { STARTING_ROOM } from "@/components/game/Rooms/constants";
import { RoomId } from "@/components/game/Rooms/resolvePortal";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { usePlayerStore } from "@/stores/usePlayerStore";
import { useRoomStore } from "@/stores/useRoomStore";

interface IDeathScreen {
  room: RoomId;
  gameOver: boolean;
}
export default function DeathScreen({ room = "startingRoom", gameOver }: IDeathScreen) {
  const [, send] = useGameMachine();
  const { currentRoomId, transitionTo } = useRoomStore();
  const { teleportPlayer } = usePlayerStore();

  function handleClick() {
    send(gameOver ? { type: "GAME_OVER" } : { type: "RESPAWN", room: currentRoomId });
    transitionTo(STARTING_ROOM);
    setTimeout(() => teleportPlayer(STARTING_POINT), 0);
  }

  return (
    <div
      className="absolute inset-0 z-1000 flex justify-center items-center"
      style={{
        backgroundImage: 'url("/images/backgrounds/dungeon.png")',
        backgroundSize: "cover",
        backgroundPositionX: "-200px",
      }}
    >
      <div
        style={{
          backgroundImage: 'url("/images/skull.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        className="m-auto text-red-500 w-[50vw] h-[60vh] flex flex-col items-center justify-center rounded-2xl overflow-hidden"
      >
        <div className="bg-black/80 p-6 flex flex-col items-center justify-around gap-4 w-full h-full">
          <h1 className="text-amber-100">{gameOver ? "You have lost your way..." : "You have been slain... but then again perhaps it was a dream..."}</h1>
          <button onClick={handleClick} className="border-amber-100 border-2 rounded-md p-4 bg-black cursor-pointer hover:bg-amber-100 hover:text-black">
            {gameOver ? "Start Over" : "Wake Up"}
          </button>
        </div>
      </div>
    </div>
  );
}
