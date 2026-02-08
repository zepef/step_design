// ── CAD Command Types ────────────────────────────────────────────────

export interface CreateBoxCommand {
  type: "create_box";
  id: string;
  name: string;
  xLength: number;
  yLength: number;
  zLength: number;
}

export interface CreateCylinderCommand {
  type: "create_cylinder";
  id: string;
  name: string;
  radius: number;
  height: number;
}

export interface CreateSphereCommand {
  type: "create_sphere";
  id: string;
  name: string;
  radius: number;
}

export interface BooleanUnionCommand {
  type: "boolean_union";
  id: string;
  name: string;
  targetId: string;
  toolId: string;
}

export interface BooleanSubtractCommand {
  type: "boolean_subtract";
  id: string;
  name: string;
  targetId: string;
  toolId: string;
}

export interface BooleanIntersectCommand {
  type: "boolean_intersect";
  id: string;
  name: string;
  targetId: string;
  toolId: string;
}

export interface FilletCommand {
  type: "fillet";
  id: string;
  name: string;
  targetId: string;
  radius: number;
}

export interface ChamferCommand {
  type: "chamfer";
  id: string;
  name: string;
  targetId: string;
  distance: number;
}

export interface TranslateCommand {
  type: "translate";
  targetId: string;
  x: number;
  y: number;
  z: number;
}

export interface RotateCommand {
  type: "rotate";
  targetId: string;
  axisX: number;
  axisY: number;
  axisZ: number;
  angleDegrees: number;
}

export interface ScaleCommand {
  type: "scale";
  targetId: string;
  factor: number;
}

export interface ExtrudeSketchCommand {
  type: "extrude_sketch";
  id: string;
  name: string;
  sketchPoints: [number, number][];
  height: number;
}

export type CADCommand =
  | CreateBoxCommand
  | CreateCylinderCommand
  | CreateSphereCommand
  | BooleanUnionCommand
  | BooleanSubtractCommand
  | BooleanIntersectCommand
  | FilletCommand
  | ChamferCommand
  | TranslateCommand
  | RotateCommand
  | ScaleCommand
  | ExtrudeSketchCommand;

// ── Scene Types ─────────────────────────────────────────────────────

export interface SceneObject {
  id: string;
  name: string;
  type: string;
  visible: boolean;
}

export interface SceneState {
  objects: SceneObject[];
}

// ── Chat Types ──────────────────────────────────────────────────────

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  commands?: CADCommand[];
}

export interface ChatRequest {
  messages: ChatMessage[];
  sceneState: SceneState;
}

export interface ChatResponse {
  message: string;
  commands: CADCommand[];
}

// ── Mesh Types ──────────────────────────────────────────────────────

export interface CADMeshData {
  id: string;
  name: string;
  faces: {
    vertices: Float32Array;
    normals: Float32Array;
    indices: Uint32Array;
  };
  edges: {
    vertices: Float32Array;
  };
}
