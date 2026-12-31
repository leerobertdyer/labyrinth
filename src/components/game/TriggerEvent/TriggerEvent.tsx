import { useRef } from "react";
import { RigidBody, CuboidCollider, CollisionTarget } from "@react-three/rapier";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { Vector3Tuple, EulerTuple } from "three";
import { GameEvent } from "@/machines/gameMachine/types";

type TriggerShape = { shape: "cuboid"; args: Vector3Tuple };
// TODO add more shapes?

export type TriggerEventProps = {
  id: string;
  event: GameEvent;
  position?: Vector3Tuple;
  rotation?: EulerTuple;
  collider: TriggerShape;
  onlyOnce?: boolean;
  filterType?: string; // userData.type that must match, e.g. "player"
  children?: React.ReactNode; // optional visible mesh
};

export default function TriggerEvent({ t }: { t: TriggerEventProps }) {
  const [, send, actor] = useGameMachine();
  const isInContactRef = useRef(false);
  const matches = (other: CollisionTarget) => !t.filterType || other.rigidBodyObject?.userData?.type === t.filterType;

  return (
    <RigidBody
      type="fixed"
      sensor
      position={t.position ?? [0, 0, 0]}
      rotation={t.rotation ?? [0, 0, 0]}
      onIntersectionEnter={({ other }) => {
        if (!matches(other) || isInContactRef.current) return;
        if (t.onlyOnce && actor.getSnapshot().context.triggeredEvents.includes(t.id)) return;
        isInContactRef.current = true;
        if (t.onlyOnce) send({ type: "TRIGGER_FIRED", id: t.id });
        send(t.event);
      }}
      onIntersectionExit={({ other }) => {
        if (matches(other)) isInContactRef.current = false;
      }}
    >
      <CuboidCollider args={t.collider.args} position={[0, 0, 0]} />
      {t.children}
    </RigidBody>
  );
}

/* EXAMPLES

// NPC use it for bump to talk:

<Model ... >
  <TriggerEvent
  event={{ type: "START_TALKING", conversation: state.context.conversation}}
  position={{[0, 0, 0]}}

// Auto-pickup item
<TriggerEvent
  event={{ type: "PICKUP_ITEM", itemId: "health-mushroom" }}
  position={item.position}
  collider={{ shape: "cuboid", args: [0.4, 0.4, 0.4] }}
  onlyOnce
>
  <MushroomMesh />
</TriggerEvent>


*/
