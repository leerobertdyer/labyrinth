import { useKeyboardControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, CoefficientCombineRule, RigidBody, useRapier } from "@react-three/rapier";
import { useEffect, useMemo, useRef } from "react";
import { MainCharacter } from "@/components/game/models/mixamo/mainCharacter";
import { updateMovement, type MovementKeys } from "./Movement";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { MOVEMENT_DISABLED_STATES, playerCamRadius, STARTING_POINT } from "@/app/constants";
import { useDebugStore } from "@/stores/useDebugStore";
import { Group } from "three";
import { usePlayerStore } from "@/stores/usePlayerStore";

export default function Player() {
  const { ref, consumePendingTeleport } = usePlayerStore();
  const setPlayerPos = useDebugStore((s) => s.setPlayerPos);
  const meshRef = useRef<Group>(null);
  const [, get] = useKeyboardControls();
  const { camera } = useThree();
  const { world, rapier } = useRapier();
  const [state] = useGameMachine();

  const playerSpeed = state.context.player.speed;
  const playerFacingRef = useRef(0);
  const cameraAngleRef = useRef({ theta: Math.PI, phi: Math.PI / 3 });
  const startingPoint = useMemo(() => STARTING_POINT, []);
  const cameraRadiusRef = useRef(playerCamRadius);
  const movementDisabled = MOVEMENT_DISABLED_STATES.some((s) => state.matches({ playing: s }));

  useEffect(() => {
    usePlayerStore.getState().setResetView((yaw) => {
      playerFacingRef.current = yaw - Math.PI;
      cameraAngleRef.current.theta = yaw;
      if (meshRef.current) {
        meshRef.current.rotation.y = yaw - Math.PI;
      }
    });
    return () => usePlayerStore.getState().setResetView(null);
  }, []);

  useFrame((_, delta) => {
    const playingState = (state.value as { playing?: string }).playing;
    if (!ref.current || !playingState || !meshRef.current) return;
    const target = consumePendingTeleport();
    if (target) {
      console.log("BEFORE TELEPORT", ref.current.translation());
      ref.current.setTranslation(target, true);
      ref.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      ref.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
      ref.current.resetForces(true);
      console.log("AFTER TELEPORT", ref.current.translation());
      return;
    }
    if (movementDisabled) {
      ref.current.resetForces(false);
      ref.current.setLinvel({ x: 0, y: 0, z: 0 }, false);
      return;
    }
    const pos = ref.current.translation();
    setPlayerPos({
      x: Math.round(pos.x),
      y: Math.round(pos.y),
      z: Math.round(pos.z),
    });
    updateMovement({
      body: ref.current,
      mesh: meshRef.current,
      keys: get() as MovementKeys,
      world,
      rapier,
      camera,
      playerFacingRef,
      cameraAngleRef,
      delta,
      cameraRadiusRef,
      playerSpeed,
    });
  });

  useEffect(() => {
    if (ref.current && state.matches({ playing: "dead" })) {
      ref.current.setTranslation(startingPoint, false);
    }
  }, [ref, state, startingPoint]);

  return (
    <RigidBody ref={ref} position={startingPoint} ccd={true} colliders={false} lockRotations friction={0} mass={10} userData={{ type: "player" }}>
      <CapsuleCollider
        args={[0.5, 0.4]} // [half-height, radius]
        position={[0, 0.9, 0]}
        restitution={0}
        friction={0}
        frictionCombineRule={CoefficientCombineRule.Min}
      />
      <group ref={meshRef}>
        <MainCharacter />
      </group>
    </RigidBody>
  );
}
