import { WoodFloor } from "@/components/game/models/kenney/retroMedieval/wood-floor";
import FloorCeilingGrid from "@/components/game/structure/FloorCeilingGrid";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Vector3 } from "three";
import { Roof } from "@/components/game/models/kenney/retroMedieval/roof";
import { WallBDetailPainted } from "../models/kenney/retroUrban/wall-b-detail-painted";
import { Direction, IRoom, WallEdge } from "@/components/game/types";
import { resolveRuns, wall } from "@/components/game/Rooms/roomUtils";
import { Gate } from "@/components/game/models/Gate";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { GATE_OFFSET } from "@/app/constants";

const DEFAULT_SCALE = new Vector3(1.7, 5, 4.5);
const GATE_SENSOR_DEPTH = 2;

export const EDGE_FRAMES: Record<Direction, { yaw: number }> = {
  north: { yaw: Math.PI }, // faces +Z (player faces this way on start)
  south: { yaw: 0 }, // faces -Z (player's 180 degrees on start)
  east: { yaw: Math.PI / 2 }, // faces -X (player right when facing +Z)
  west: { yaw: -Math.PI / 2 }, // faces +X (player left when facing +Z)
};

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

  const floorRoofThickness = 2;
  const floorColliderY = 0.1 - floorRoofThickness / 2; // top stays at y = 0.1, bottom goes down to -1.9

  const roofColliderY = scale.y - 0.1;

  return (
    <RigidBody type="fixed" colliders={false}>
      {/* Floor */}
      <FloorCeilingGrid width={width} length={length} tileSize={tileSize} Model={WoodFloor} type="floor" height={-0.1} />
      {/* Floor collision: single cuboid so player doesn't fall through */}
      <CuboidCollider args={[halfWidth, floorRoofThickness / 2, halfLength]} position={[0, floorColliderY, 0]} friction={1.2} />
      {/* Roof */}
      {showRoof && <FloorCeilingGrid width={width} length={length} tileSize={tileSize} Model={Roof} type="ceiling" height={scale.y} />}
      {/* Roof collision: single cuboid so player doesn't fall through */}
      <CuboidCollider args={[halfWidth, floorRoofThickness / 2, halfLength]} position={[0, roofColliderY, 0]} friction={1.2} />

      {resolvedEdges.map((edge) => {
        const { yaw } = EDGE_FRAMES[edge.direction];
        const isNS = edge.direction === "north" || edge.direction === "south";
        const edgeLen = isNS ? width : length;

        const EDGE_POSITION: Record<Direction, [number, number, number]> = {
          north: [0, 0, halfLength],
          south: [0, 0, -halfLength],
          east: [-halfWidth, 0, 0],
          west: [halfWidth, 0, 0],
        };

        // Wall/gate groups are centered on the middle of the wall
        // Similar to audio panning: L -1 | C 0 | R +1
        // localX gets the position based on this concept
        const localX = (tilesFromStart: number) => {
          const wallLength = edgeLen * tileSize;
          const distFromStart = tilesFromStart * tileSize;
          return distFromStart - wallLength / 2;
        };

        return (
          <group key={edge.direction} position={EDGE_POSITION[edge.direction]} rotation={[0, yaw, 0]}>
            {edge.runs.map((run) => {
              const center = (run.start + run.end) / 2;
              const runTiles = run.end - run.start;
              const tilesToHeight = scale.y / tileSize;

              if (run.type === "wall")
                return Array.from({ length: runTiles }).map((_, lengthIndex) =>
                  Array.from({ length: tilesToHeight }).map((_, heightIndex) => (
                    <WallBDetailPainted
                      key={`${id}-${edge.direction}-${run.start + lengthIndex}-${heightIndex}`}
                      position={[localX(run.start + lengthIndex + 0.5), heightIndex * tileSize, 0]}
                      scale={[scale.x, scale.y / tilesToHeight, scale.z]}
                    />
                  )),
                );

              if (run.type === "gate")
                return (
                  <Gate
                    key={run.id}
                    position={[localX(center), 0, GATE_OFFSET]}
                    scale={[(runTiles + 1) * tileSize, scale.y, scale.z * 0.5]}
                    locked={!!run.id && lockedDoors.includes(run.id)}
                  />
                );
              return null;
            })}

            {/* solid colliders */}
            {edge.runs
              .filter((r) => r.type === "wall" || r.type === "invisible")
              .map((r) => (
                <CuboidCollider
                  friction={0}
                  key={`col-${r.start}`}
                  position={[localX((r.start + r.end) / 2), scale.y / 2, 0]}
                  args={[((r.end - r.start) * tileSize) / 2, scale.y, scale.z - 3.5]}
                />
              ))}

            {/* gate sensors, just outside the wall: local -z */}
            {edge.runs
              .filter((r) => r.type === "gate" && r.to)
              .map((r) => (
                <CuboidCollider
                  key={`sensor-${r.id}`}
                  sensor
                  position={[localX((r.start + r.end) / 2), scale.y / 2, -GATE_SENSOR_DEPTH]}
                  args={[((r.end - r.start) * tileSize) / 2, scale.y, scale.z - 2.5]}
                  onIntersectionEnter={() => onGateEnter?.(r.to!)}
                />
              ))}
          </group>
        );
      })}
    </RigidBody>
  );
}
