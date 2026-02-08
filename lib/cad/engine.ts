import {
  makeBaseBox,
  makeCylinder,
  makeSphere,
  exportSTEP,
  Sketcher,
} from "replicad";
import type { Solid } from "replicad";
import type { CADCommand, CADMeshData } from "@/lib/types";

// Shape storage: id → replicad Solid
const shapes = new Map<string, Solid>();

// Pending ID mapping: pending_N → real_id
const pendingMap = new Map<string, string>();

function resolveId(id: string): string {
  return pendingMap.get(id) ?? id;
}

function getShape(id: string): Solid {
  const resolved = resolveId(id);
  const shape = shapes.get(resolved);
  if (!shape) throw new Error(`Shape not found: ${id} (resolved: ${resolved})`);
  return shape;
}

function storeShape(id: string, shape: Solid): void {
  shapes.set(id, shape);
}

export function executeCommand(command: CADCommand): void {
  switch (command.type) {
    case "create_box": {
      const box = makeBaseBox(command.xLength, command.yLength, command.zLength);
      storeShape(command.id, box as unknown as Solid);
      break;
    }
    case "create_cylinder": {
      const cyl = makeCylinder(command.radius, command.height);
      storeShape(command.id, cyl as unknown as Solid);
      break;
    }
    case "create_sphere": {
      const sph = makeSphere(command.radius);
      storeShape(command.id, sph as unknown as Solid);
      break;
    }
    case "boolean_union": {
      const target = getShape(command.targetId);
      const tool = getShape(command.toolId);
      const result = target.fuse(tool) as unknown as Solid;
      storeShape(command.id, result);
      // Remove consumed shapes
      shapes.delete(resolveId(command.targetId));
      shapes.delete(resolveId(command.toolId));
      break;
    }
    case "boolean_subtract": {
      const target = getShape(command.targetId);
      const tool = getShape(command.toolId);
      const result = target.cut(tool) as unknown as Solid;
      storeShape(command.id, result);
      shapes.delete(resolveId(command.targetId));
      shapes.delete(resolveId(command.toolId));
      break;
    }
    case "boolean_intersect": {
      const target = getShape(command.targetId);
      const tool = getShape(command.toolId);
      const result = target.intersect(tool) as unknown as Solid;
      storeShape(command.id, result);
      shapes.delete(resolveId(command.targetId));
      shapes.delete(resolveId(command.toolId));
      break;
    }
    case "fillet": {
      const target = getShape(command.targetId);
      const result = (target as any).fillet(command.radius) as Solid;
      storeShape(command.id, result);
      shapes.delete(resolveId(command.targetId));
      break;
    }
    case "chamfer": {
      const target = getShape(command.targetId);
      const result = (target as any).chamfer(command.distance) as Solid;
      storeShape(command.id, result);
      shapes.delete(resolveId(command.targetId));
      break;
    }
    case "translate": {
      const target = getShape(command.targetId);
      const result = target.translate([command.x, command.y, command.z]) as unknown as Solid;
      shapes.set(resolveId(command.targetId), result);
      break;
    }
    case "rotate": {
      const target = getShape(command.targetId);
      const result = target.rotate(
        command.angleDegrees,
        [0, 0, 0],
        [command.axisX, command.axisY, command.axisZ]
      ) as unknown as Solid;
      shapes.set(resolveId(command.targetId), result);
      break;
    }
    case "scale": {
      const target = getShape(command.targetId);
      const result = (target as any).scale(command.factor) as Solid;
      shapes.set(resolveId(command.targetId), result);
      break;
    }
    case "extrude_sketch": {
      const points = command.sketchPoints;
      if (points.length >= 2) {
        const sketcher = new Sketcher("XY");
        sketcher.movePointerTo(points[0] as [number, number]);
        for (let i = 1; i < points.length; i++) {
          sketcher.lineTo(points[i] as [number, number]);
        }
        const sketch = sketcher.close();
        const solid = sketch.extrude(command.height) as unknown as Solid;
        storeShape(command.id, solid);
      }
      break;
    }
  }
}

export function executeCommands(
  commands: CADCommand[],
  idMapping?: Map<string, string>
): void {
  if (idMapping) {
    for (const [pending, real] of idMapping) {
      pendingMap.set(pending, real);
    }
  }
  for (const cmd of commands) {
    executeCommand(cmd);
  }
}

export function getMeshData(id: string): CADMeshData | null {
  const shape = shapes.get(id);
  if (!shape) return null;

  const meshData = (shape as any).mesh({ tolerance: 0.1, angularTolerance: 0.5 });
  const edgeData = (shape as any).meshEdges({ tolerance: 0.1, angularTolerance: 0.5 });

  return {
    id,
    name: id,
    faces: {
      vertices: new Float32Array(meshData.vertices),
      normals: new Float32Array(meshData.normals),
      indices: new Uint32Array(meshData.triangles),
    },
    edges: {
      vertices: new Float32Array(edgeData?.lines ?? []),
    },
  };
}

export function getAllMeshData(): CADMeshData[] {
  const meshes: CADMeshData[] = [];
  for (const id of shapes.keys()) {
    const mesh = getMeshData(id);
    if (mesh) meshes.push(mesh);
  }
  return meshes;
}

export function getShapeIds(): string[] {
  return Array.from(shapes.keys());
}

export function clearScene(): void {
  shapes.clear();
  pendingMap.clear();
}

export async function exportSceneSTEP(): Promise<Blob> {
  const shapeArray = Array.from(shapes.entries()).map(([name, shape]) => ({
    shape: shape as any,
    name,
  }));
  return exportSTEP(shapeArray, { unit: "MM" });
}
