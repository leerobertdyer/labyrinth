import { useRef } from "react";
import { RigidBody, CuboidCollider } from "@react-three/rapier";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { Vector3Tuple, EulerTuple, Vector3 } from "three";
import { GameEvent } from "@/machines/gameMachine/types";

type TriggerShape =
  | { shape: "cuboid"; args: [number, number, number]; position?: Vector3 } // half-extents: [w, h, d]
  | { shape: "plane"; args: [number, number] }; // half-extents: [w, d], height ~= 0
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

  const colliderArgs =
    t.collider.shape === "plane"
      ? [t.collider.args[0], 0.05, t.collider.args[1]] // thin cuboid acts as a plane
      : t.collider.args;
  const colliderPos = t.collider.shape === "plane" ? new Vector3(0) : t.collider.position;
  const matches = (other: { rigidBodyObject?: { userData?: { type?: string } } | null }) =>
    !t.filterType || other.rigidBodyObject?.userData?.type === t.filterType;

  return (
    <RigidBody
      type="fixed"
      sensor // <-- key: no physics response, just overlap events
      position={t.position}
      rotation={t.rotation}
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
      <CuboidCollider args={colliderArgs as [number, number, number]} position={colliderPos} />
      {t.children}
    </RigidBody>
  );
}

/* EXAMPLES

// Invisible room transition line
<TriggerEvent
  event={{ type: "ENTER_NEXT_ROOM", roomId: "dungeon-2" }} // TODO - perhaps this would be better than my store?
  position={[0, 1, -10]}
  collider={{ shape: "plane", args: [5, 2] }}
/>

// NPC bump-to-talk
<TriggerEvent
  event={{ type: "START_DIALOGUE", npcId: "merchant" }}
  position={npc.position}
  collider={{ shape: "cuboid", args: [0.8, 1, 0.8] }}
>
  <MerchantMesh />
</TriggerEvent>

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
