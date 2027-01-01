import { useMemo } from "react";
import * as THREE from "three";

type MaterialRecord = Record<string, THREE.Material>;

export function useLitMaterials<T extends MaterialRecord>(
  materials: T,
  overrides?: Partial<THREE.MeshStandardMaterialParameters>,
): Record<keyof T, THREE.Material> {
  return useMemo(() => {
    const result = {} as Record<keyof T, THREE.Material>;

    for (const [key, mat] of Object.entries(materials) as [keyof T, THREE.Material][]) {
      if (mat instanceof THREE.MeshBasicMaterial) {
        result[key] = new THREE.MeshStandardMaterial({
          map: mat.map,
          color: mat.color,
          transparent: mat.transparent,
          opacity: mat.opacity,
          side: mat.side,
          roughness: 0.9,
          metalness: 0.0,
          ...overrides,
        });
      } else {
        // Already MeshStandardMaterial (like Bar), leave it as-is
        result[key] = mat;
      }
    }

    return result;
  }, [materials, overrides]);
}