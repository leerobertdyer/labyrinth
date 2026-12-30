import EnemyEncounter from "@/components/game/characters/EnemyEncounter/EnemyEncounter";
import { getRoom, ROOMS } from "@/components/game/Rooms/roomRegistry";
import Room from "@/components/game/structure/Room";
import { Direction, EncounterConfig, IRoomObjects } from "@/components/game/types";
import { CuboidCollider } from "@react-three/rapier";
import { REMOVE_ENCOUNTER, MOVE_NPC, REMOVE_NPC, SHOW_NPC, STARTING_POINT } from "../../../app/constants";
import React, { Suspense, useEffect, useState } from "react";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { useRoomStore } from "@/stores/useRoomStore";
import { usePlayerStore } from "@/stores/usePlayerStore";
import TriggerEvent from "@/components/game/TriggerEvent/TriggerEvent";
import { resolvePortal } from "@/components/game/Rooms/resolvePortal";

export default function RoomManager() {
  const { currentRoomId, transitionTo } = useRoomStore();
  const { teleportPlayer } = usePlayerStore();
  const [state, , actor] = useGameMachine();
  const currentLevel = state.context.currentLevel;
  const room = getRoom(currentLevel, currentRoomId);
  const player = state.context.player;

  const handleGateEnter = (to: string) => {
    const destinationId = resolvePortal({
      level: currentLevel,
      from: currentRoomId,
      to,
      amnesia: player.amnesia,
    });
    console.log("handleGateEnter: ", { destinationId, currentLevel, currentRoomId, to, context: state.context });
    if (!destinationId) return;
    transitionTo(destinationId);
    setTimeout(() => teleportPlayer(STARTING_POINT), 0);
  };

  const [activeEncounters, setActiveEncounters] = useState<EncounterConfig[]>(room?.encounters ?? []);

  useEffect(() => {
    if (room) {
      // TODO: Fix this
      //eslint-disable-next-line
      setActiveEncounters(room?.encounters);
    }
  }, [currentRoomId, room]);

  function handleVictory(encounter: EncounterConfig) {
    const e = encounter.afterPlayerVictory;
    switch (e) {
      case REMOVE_ENCOUNTER:
        setActiveEncounters((prev) => prev.filter((e) => e.entityId !== encounter.entityId));
        break;
      case MOVE_NPC:
        break; // TODO
      case REMOVE_NPC:
        break; // TODO
      case SHOW_NPC:
        break; // TODO
    }
  }

  useEffect(() => {
    const sub = actor.on("BATTLE_WON", ({ encounter }) => {
      const thisEncounter = activeEncounters.find((e) => e.entityId === encounter.entityId);
      if (thisEncounter) handleVictory(thisEncounter);
    });
    return () => sub.unsubscribe();
  }, [activeEncounters, actor]);

  useEffect(() => {
    const sub = actor.on("TELEPORT_PLAYER", ({ roomId, level }) => {
      console.log("TRIGGERED ON frontend roommanager: ", { level, roomId });
      const resolvedRoom = roomId ? roomId : "startingRoom";
      transitionTo(resolvedRoom);
      setTimeout(() => teleportPlayer(STARTING_POINT), 0);
    });
    return () => sub.unsubscribe();
  }, [actor, transitionTo, teleportPlayer]);

  if (!room) return null;

  const edges = [room.edges.north, room.edges.east, room.edges.south, room.edges.west];

  const roomObjects = room.roomObjects;

  const encounterIds = room.encounters.map((e) => e.entityId);
  const nonEncounterEntities = room.entities.filter((e) => !encounterIds.includes(e.id));

  return (
    <group>
      <Room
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
          return <Model key={i} position={o.pos} scale={o.scale} rotation={o.rotation} />;
        })}
      {activeEncounters.map((e, i) => {
        const entity = room.entities.find((roomEntity) => roomEntity.id === e.entityId);
        const Model = entity?.Model;
        if (!Model || !e) return;
        return (
          <React.Fragment key={i}>
            <EnemyEncounter encounter={e}>
              <CuboidCollider args={[2, 3, 1.5]} />
            </EnemyEncounter>
            <Model position={entity.position} rotation={[entity.rotation.x, entity.rotation.y, entity.rotation.z]} scale={entity.modelScale} />
          </React.Fragment>
        );
      })}
      {nonEncounterEntities &&
        nonEncounterEntities.map((entity, i) => {
          const Model = entity.Model;
          return (
            <Suspense fallback={null} key={i}>
              <Model position={entity.position} rotation={[entity.rotation.x, entity.rotation.y, entity.rotation.z]} scale={entity.modelScale} />
            </Suspense>
          );
        })}
    </group>
  );
}
