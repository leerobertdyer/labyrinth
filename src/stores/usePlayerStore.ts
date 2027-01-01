import { RapierRigidBody } from "@react-three/rapier";
import { RefObject, createRef } from "react";
import { Vector3 } from "three";
import { create } from "zustand";

type ResetViewFn = (yaw: number) => void;

interface PlayerStore {
  ref: RefObject<RapierRigidBody | null>;
  resetView: ResetViewFn | null;
  setResetView: (fn: ResetViewFn | null) => void;
  teleportPlayer: (spawnPoint: Vector3) => void;
  pendingTeleport: RefObject<Vector3 | null>;
  consumePendingTeleport: () => Vector3 | null;
}

const ref = createRef<RapierRigidBody>();
const pendingTeleport = createRef<Vector3 | null>();

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  ref,
  resetView: null,
  pendingTeleport,
  consumePendingTeleport: () => {
    const target = pendingTeleport.current;
    pendingTeleport.current = null;
    return target;
  },
  setResetView: (fn) => set({ resetView: fn }),
  teleportPlayer: (spawnPoint, yaw = Math.PI) => {
    console.log("QUEUEING TELEPORT", { spawnPoint, yaw });
    pendingTeleport.current = spawnPoint.clone();
    get().resetView?.(yaw);
  },
}));
