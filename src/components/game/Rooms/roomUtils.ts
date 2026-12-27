import { IRoomObjects, Segment, SegmentRun, SlotType } from "@/components/game/types";
import { Vector3 } from "three";

export function wall(n: number): Segment {
  return {
    type: "wall",
    length: n,
  };
}

export function invisibleWall(n: number): Segment {
  return {
    type: "invisible",
    length: n,
  };
}

export function gate(n: number): Segment {
  return {
    type: "gate",
    length: n,
  };
}

export function noWall(n: number): Segment {
  return {
    type: "empty",
    length: n,
  };
}

export function resolveRuns(segments: Segment[], totalLength: number): SegmentRun[] {
  const segmentRunTotal = segments.reduce((acc, s) => s.length + acc, 0);
  if (segmentRunTotal < totalLength) {
    throw new Error("Run total must be >= totalLength of room!");
  }
  const runs: SegmentRun[] = [];
  let position = 0;
  for (const s of segments) {
    const prev = runs[runs.length - 1];
    if (prev && prev.type === s.type)
      prev.end += s.length; // merge neighbors of the same type
    else runs.push({ type: s.type, start: position, end: position + s.length });
    position += s.length;
  }
  return runs;
}

export function runsToSlots(runs: SegmentRun[]): SlotType[] {
  return runs.flatMap((r) => Array<SlotType>(r.end - r.start).fill(r.type));
}

export function placeObjects(base: Omit<IRoomObjects, "pos">, positions: Vector3[]): IRoomObjects[] {
  return positions.map((pos) => ({ ...base, pos }));
}

// DEPRECATE
export function allWalls(n: number): SlotType[] {
  return Array(n).fill("wall");
}

// DEPRECATE
export function wallsWithGate(n: number, from: number, to: number): SlotType[] {
  return Array(n)
    .fill("wall")
    .map((_: string, i: number) => (i >= from && i <= to ? "gate" : "wall"));
}

// DEPRECATE
export function oneGate(n: number) {
  return Array(n).fill("gate");
}
