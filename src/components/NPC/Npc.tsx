import TriggerEvent from "@/components/game/TriggerEvent/TriggerEvent";
import { Entity } from "@/components/game/types";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Suspense } from "react";
import { Vector3 } from "three";

export default function Npc({ entity, completed }: { entity: Entity; completed: string[] }) {
  const Model = entity.Model;
  const zeroPos = new Vector3(0)
  const { x, y, z } = entity.rotation;
  return (
    <RigidBody type="fixed" colliders={false} position={entity.position} rotation={[x, y, z]}>
      <CuboidCollider args={[2, 3, 1.5]} />
      {entity.triggers && entity.triggers
        .filter((t) => !completed.includes(t.id))
        .map((t) => <TriggerEvent key={t.id} t={t} />)}
      <Suspense fallback={null}>
        <Model scale={entity.modelScale} position={zeroPos} rotation={[0, 0, 0]} />
      </Suspense>
    </RigidBody>
  );
}