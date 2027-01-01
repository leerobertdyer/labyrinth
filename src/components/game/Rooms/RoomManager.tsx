import { getRoom } from "@/components/game/Rooms/roomRegistry";
import Room from "@/components/game/structure/Room";
import { Entity, IRoomObjects } from "@/components/game/types";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { STARTING_POINT } from "../../../app/constants";
import { useEffect, useRef, useState } from "react";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { useRoomStore } from "@/stores/useRoomStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import TriggerEvent from "@/components/game/TriggerEvent/TriggerEvent";
import { resolvePortal } from "@/components/game/Rooms/resolvePortal";
import Npc from "@/components/NPC/Npc";
import { BATTLE_ROOM } from "@/components/game/Rooms/constants";
import { generateRandomEnemy } from "@/components/game/combat/registry/enemies";

export default function RoomManager() {
  const { currentRoomId, transitionTo } = useRoomStore();
  const { teleportPlayer } = usePlayerStore();
  const [state, send, actor] = useGameMachine();
  const currentLevel = state.context.currentLevel;
  const room = getRoom(currentLevel, currentRoomId);
  const player = state.context.player;
  const [inBattleRoom, setInBattleRoom] = useState(false);

  const isTransitioningRef = useRef(false);

  const handleGateEnter = (to: string) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    setTimeout(() => {
      isTransitioningRef.current = false;
    }, 200);
    const destinationId = resolvePortal({
      level: currentLevel,
      from: currentRoomId,
      to,
      amnesia: player.amnesia,
    });
    if (!destinationId) return;
    if (destinationId === BATTLE_ROOM) {
      send({ type: "ENTER_COMBAT", encounter: { id: "RANDOM_BATTLE", encounterEnemies: [generateRandomEnemy()] } })
      setInBattleRoom((prev) => !prev)
    } else {
      send({ type: "CHANGE_ROOM", roomId: destinationId });
      transitionTo(destinationId);
    }
  };

  useEffect(() => {
    teleportPlayer(STARTING_POINT);
  }, [currentRoomId, teleportPlayer, inBattleRoom]);

  const completed = state.context.completed;
  const activeEntities = room?.entities.filter((e: Entity) => !completed.includes(e.id));

  useEffect(() => {
    const sub = actor.on("BATTLE_WON", ({ encounter }) => {
      const thisEncounter = activeEntities?.find((e) => e.id === encounter.id);
      if (thisEncounter && thisEncounter.afterPlayerVictory) {
        send(thisEncounter.afterPlayerVictory);
      }
    });
    return () => sub.unsubscribe();
  }, [actor, activeEntities, send]);

  useEffect(() => {
    const sub = actor.on("TELEPORT_PLAYER", ({ roomId }) => {
      const resolvedRoom = roomId ? roomId : "startingRoom";
      send({ type: "CHANGE_ROOM", roomId: resolvedRoom });
      transitionTo(resolvedRoom);
      setTimeout(() => teleportPlayer(STARTING_POINT), 0);
    });
    return () => sub.unsubscribe();
  }, [actor, transitionTo, teleportPlayer, send]);

  if (!room) return null;

  const edges = [room.edges.north, room.edges.east, room.edges.south, room.edges.west];
  const roomObjects = room.roomObjects;

  return (
    <group>
      {/* Floor collision: single cuboid so player doesn't fall through even when teleporting*/}
      <CuboidCollider args={[100, 0.5, 100]} position={[0, -0.5, 0]} friction={1.2} />

      <Room
        key={room.id}
        id={room.id}
        width={room.width}
        length={room.length}
        scale={room.scale}
        tileSize={room.tileSize ?? 1}
        showRoof={room.showRoof ?? true}
        edges={edges}
        onGateEnter={handleGateEnter}
      />
      {room.triggers &&
        room.triggers.map((t, i) => {
          return <TriggerEvent key={i} t={t} />;
        })}
      {roomObjects &&
        roomObjects.map((o: IRoomObjects, i) => {
          const Model = o.Model;
          return (
            <RigidBody key={`${room.id}-obj-${i}`} type="fixed" colliders={false}>
              <Model position={o.pos} scale={o.scale} rotation={o.rotation} {...o.props} />
            </RigidBody>
          );
        })}
      {activeEntities?.map((entity) => (
        <Npc key={entity.id} entity={entity} completed={completed} />
      ))}
    </group>
  );
}
