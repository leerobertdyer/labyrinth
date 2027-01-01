import { RapierRigidBody } from "@react-three/rapier";
import { RefObject, createRef } from "react";
import { Vector3 } from "three";
import { create } from "zustand";

type ResetViewFn = (yaw: number) => void;

interface PlayerStore {
  ref: RefObject<RapierRigidBody | null>;
  resetView: ResetViewFn | null;
  setResetView: (fn: ResetViewFn | null) => void;
  teleportPlayer: (spawnPoint: Vector3, yaw?: number) => void;
}

const ref = createRef<RapierRigidBody>();

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  ref,
  resetView: null,
  setResetView: (fn) => set({ resetView: fn }),
  teleportPlayer: (spawnPoint, yaw = Math.PI) => {
    const body = ref.current;
    if (!body) return;

    body.setTranslation(spawnPoint, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);

    get().resetView?.(yaw);
  },
}));