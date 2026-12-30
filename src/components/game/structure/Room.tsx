import { WoodFloor } from "@/components/game/models/kenney/retroMedieval/wood-floor";
import FloorCeilingGrid from "@/components/game/structure/FloorCeilingGrid";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Euler, Vector3 } from "three";
import { Roof } from "@/components/game/models/kenney/retroMedieval/roof";
import { WallBDetailPainted } from "../models/kenney/retroUrban/wall-b-detail-painted";
import { Direction, IRoom, WallEdge } from "@/components/game/types";
import { resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { Gate } from "@/components/game/models/Gate";
import { useGameMachine } from "@/contexts/GameMachineContext";

const EDGE_ROTATIONS: Record<string, [number, number, number]> = {
  north: [0, 0, 0],
  south: [0, Math.PI, 0],
  east: [0, -Math.PI / 2, 0],
  west: [0, Math.PI / 2, 0],
};

interface IGetEdgePositions {
  direction: string;
  slotIndex: number;
  width: number;
  length: number;
  tileSize: number;
}
function getEdgePositions({ direction, slotIndex, width, length, tileSize }: IGetEdgePositions): [number, number, number] {
  const halfWidth = (width * tileSize) / 2;
  const halfLength = (length * tileSize) / 2;
  const widthOffset = slotIndex * tileSize - halfWidth + tileSize / 2;
  const lengthOffset = slotIndex * tileSize - halfLength + tileSize / 2;

  switch (direction) {
    case "north":
      return [widthOffset, 0, -halfLength];
    case "south":
      return [widthOffset, 0, halfLength];
    case "east":
      return [halfWidth, 0, lengthOffset];
    case "west":
      return [-halfWidth, 0, lengthOffset];
    default:
      return [0, 0, 0];
  }
}

const DEFAULT_SCALE = new Vector3(1.7, 5, 4.5);
const GATE_SENSOR_DEPTH = 2;

function offsetPastEdge(direction: Direction, depth: number): [number, number, number] {
  const [rx, ry, rz] = EDGE_ROTATIONS[direction];
  const v = new Vector3(0, 0, -depth).applyEuler(new Euler(rx, ry, rz));
  return [v.x, v.y, v.z];
}

export default function Room({
  id,
  width = 30, // east/west
  length = 30, // north/south
  tileSize = 1,
  edges,
  showRoof,
  scale = DEFAULT_SCALE,
  onGateEnter,
}: IRoom) {
  const [state] = useGameMachine();
  const lockedDoors = state.context.lockedDoors;

  const defaultLengthEdges: WallEdge[] = ["north", "south"].map((dir) => ({
    direction: dir as "north" | "south",
    runs: resolveRuns([wall(length)], length),
  }));
  const defaultWidthEdges: WallEdge[] = ["east", "west"].map((dir) => ({
    direction: dir as "east" | "west",
    runs: resolveRuns([wall(width)], width),
  }));
  const defaultEdges = [...defaultLengthEdges, ...defaultWidthEdges];

  const resolvedEdges = edges ?? defaultEdges;
  const halfWidth = (width * tileSize) / 2;
  const halfLength = (length * tileSize) / 2;

  const floorHeight = 0.1;
  const floorColliderY = -0.1 - floorHeight / 2;

  function calculateArgsAndPos(edge: WallEdge, start: number, end: number) {
    const isNS = edge.direction === "north" || edge.direction === "south";

    const runTiles = end - start;
    const half = isNS ? halfWidth : halfLength;
    const runCenter = start * tileSize + (runTiles * tileSize) / 2 - half;

    const position: [number, number, number] = isNS
      ? [runCenter, scale.y / 2, edge.direction === "north" ? -halfLength : halfLength]
      : [edge.direction === "east" ? halfWidth : -halfWidth, scale.y / 2, runCenter];

    const offset = -2.5;
    const args: [number, number, number] = isNS
      ? [(tileSize * runTiles) / 2, scale.y, scale.z + offset]
      : [scale.z + offset, scale.y, (tileSize * runTiles) / 2];
    return { args, position };
  }

  return (
    <RigidBody type="fixed" colliders={false}>
      {/* Floor collision: single cuboid so player doesn't fall through */}
      <CuboidCollider args={[halfWidth, floorHeight / 2, halfLength]} position={[0, floorColliderY, 0]} friction={1.2} />
      {/* Floor */}
      <FloorCeilingGrid width={width} length={length} tileSize={tileSize} Model={WoodFloor} type="floor" height={-0.1} />

      {/* Ceiling */}
      {showRoof && <FloorCeilingGrid width={width} length={length} tileSize={tileSize} Model={Roof} type="ceiling" height={scale.y} />}

      {/* Visual Wall Runs */}
      {resolvedEdges.map((edge) => {
        const rot = EDGE_ROTATIONS[edge.direction];
        const tilesToHeight = scale.y / tileSize;

        return edge.runs
          .filter((run) => run.type === "wall")
          .map((run) => (
            <group key={`${edge.direction}-wall-${run.start}`}>
              {Array.from({ length: run.end - run.start }).map((_, offset) => {
                const slotIndex = run.start + offset;
                const pos = getEdgePositions({
                  direction: edge.direction,
                  slotIndex,
                  width,
                  length,
                  tileSize,
                });

                return Array.from({ length: tilesToHeight }).map((_, j) => (
                  <WallBDetailPainted
                    key={`${edge.direction}-${slotIndex}-${j}`}
                    scale={[scale.x, scale.y / tilesToHeight, scale.z]}
                    position={[pos[0], pos[1] + j * tileSize, pos[2]]}
                    rotation={rot}
                  />
                ));
              })}
            </group>
          ));
      })}

      {/* Visual Gate Runs */}
      {resolvedEdges.map((edge) =>
        edge.runs
          .filter((run) => run.type === "gate")
          .map((run) => {
            const runLength = run.end - run.start;
            const pos = getEdgePositions({
              direction: edge.direction,
              slotIndex: (run.start + run.end - 1) / 2,
              width,
              length,
              tileSize,
            });

            return (
              <Gate
                key={`${edge.direction}-gate-${run.start}`}
                locked={!!run.id && lockedDoors.includes(run.id)}
                position={[pos[0], pos[1], pos[2]]}
                rotation={EDGE_ROTATIONS[edge.direction]}
                scale={[runLength + 1 * tileSize, scale.y, scale.z * 0.5]}
              />
            );
          }),
      )}

      {/* Physics Colliders */}
      {resolvedEdges.map((edge) =>
        edge.runs
          .filter((r) => r.type === "wall" || r.type === "invisible")
          .map(({ start, end }) => {
            const { args, position } = calculateArgsAndPos(edge, start, end);
            return <CuboidCollider key={`${edge.direction}-col-${start}`} args={args} position={position} />;
          }),
      )}

      {/* Gate sensor colliders */}
      {resolvedEdges.map((edge) => {
        return edge.runs
          .filter((e) => e.type === "gate")
          .map(({ start, end, to }) => {
            if (!to || !onGateEnter) return null;
            const { args, position } = calculateArgsAndPos(edge, start, end);
            const [ox, oy, oz] = offsetPastEdge(edge.direction, GATE_SENSOR_DEPTH);
            console.log("INside resolvedEdges for gate sensor in room", { edge, start, end, to, id });

            return (
              <RigidBody key={id} type="fixed" colliders={false} position={[position[0] + ox, position[1] + oy, position[2] + oz]}>
                <CuboidCollider args={args} sensor onIntersectionEnter={() => onGateEnter(to)} />
              </RigidBody>
            );
          });
      })}
    </RigidBody>
  );
}
