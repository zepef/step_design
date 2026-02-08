import type Anthropic from "@anthropic-ai/sdk";

type Tool = Anthropic.Tool;

export const cadTools: Tool[] = [
  {
    name: "create_box",
    description:
      "Create a rectangular box/cuboid. Centered at the origin by default.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for this shape (e.g. 'box_1')",
        },
        name: {
          type: "string",
          description: "Human-readable name for the shape",
        },
        xLength: { type: "number", description: "Width in mm (X axis)" },
        yLength: { type: "number", description: "Depth in mm (Y axis)" },
        zLength: { type: "number", description: "Height in mm (Z axis)" },
      },
      required: ["id", "name", "xLength", "yLength", "zLength"],
    },
  },
  {
    name: "create_cylinder",
    description:
      "Create a cylinder centered at the origin, extending along the Z axis.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: { type: "string", description: "Unique identifier for this shape" },
        name: { type: "string", description: "Human-readable name" },
        radius: { type: "number", description: "Radius in mm" },
        height: { type: "number", description: "Height in mm (along Z)" },
      },
      required: ["id", "name", "radius", "height"],
    },
  },
  {
    name: "create_sphere",
    description: "Create a sphere centered at the origin.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: { type: "string", description: "Unique identifier for this shape" },
        name: { type: "string", description: "Human-readable name" },
        radius: { type: "number", description: "Radius in mm" },
      },
      required: ["id", "name", "radius"],
    },
  },
  {
    name: "boolean_union",
    description:
      "Combine two shapes into one (union). The target and tool shapes are consumed and replaced by the result.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name for result" },
        targetId: { type: "string", description: "ID of the first shape" },
        toolId: { type: "string", description: "ID of the second shape" },
      },
      required: ["id", "name", "targetId", "toolId"],
    },
  },
  {
    name: "boolean_subtract",
    description:
      "Subtract the tool shape from the target shape (cut). Both shapes are consumed. The result is the target with material removed where the tool was.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name for result" },
        targetId: {
          type: "string",
          description: "ID of the shape to cut from",
        },
        toolId: {
          type: "string",
          description: "ID of the shape used as the cutting tool",
        },
      },
      required: ["id", "name", "targetId", "toolId"],
    },
  },
  {
    name: "boolean_intersect",
    description:
      "Keep only the overlapping volume of two shapes (intersection). Both shapes are consumed.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name for result" },
        targetId: { type: "string", description: "ID of the first shape" },
        toolId: { type: "string", description: "ID of the second shape" },
      },
      required: ["id", "name", "targetId", "toolId"],
    },
  },
  {
    name: "fillet",
    description:
      "Round all edges of a shape with a given radius. The target shape is consumed.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name for result" },
        targetId: { type: "string", description: "ID of the shape to fillet" },
        radius: { type: "number", description: "Fillet radius in mm" },
      },
      required: ["id", "name", "targetId", "radius"],
    },
  },
  {
    name: "chamfer",
    description:
      "Chamfer (bevel) all edges of a shape. The target shape is consumed.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name for result" },
        targetId: { type: "string", description: "ID of the shape to chamfer" },
        distance: { type: "number", description: "Chamfer distance in mm" },
      },
      required: ["id", "name", "targetId", "distance"],
    },
  },
  {
    name: "translate",
    description: "Move a shape by an offset. Modifies the shape in place.",
    input_schema: {
      type: "object" as const,
      properties: {
        targetId: { type: "string", description: "ID of the shape to move" },
        x: { type: "number", description: "Offset in mm along X" },
        y: { type: "number", description: "Offset in mm along Y" },
        z: { type: "number", description: "Offset in mm along Z" },
      },
      required: ["targetId", "x", "y", "z"],
    },
  },
  {
    name: "rotate",
    description:
      "Rotate a shape around an axis through the origin. Modifies the shape in place.",
    input_schema: {
      type: "object" as const,
      properties: {
        targetId: { type: "string", description: "ID of the shape to rotate" },
        axisX: { type: "number", description: "X component of rotation axis" },
        axisY: { type: "number", description: "Y component of rotation axis" },
        axisZ: { type: "number", description: "Z component of rotation axis" },
        angleDegrees: {
          type: "number",
          description: "Rotation angle in degrees",
        },
      },
      required: ["targetId", "axisX", "axisY", "axisZ", "angleDegrees"],
    },
  },
  {
    name: "scale",
    description: "Uniformly scale a shape. Modifies the shape in place.",
    input_schema: {
      type: "object" as const,
      properties: {
        targetId: { type: "string", description: "ID of the shape to scale" },
        factor: { type: "number", description: "Scale factor (1.0 = no change)" },
      },
      required: ["targetId", "factor"],
    },
  },
  {
    name: "extrude_sketch",
    description:
      "Create a solid by extruding a 2D polygon along the Z axis. The polygon is defined by a list of [x,y] points on the XY plane.",
    input_schema: {
      type: "object" as const,
      properties: {
        id: {
          type: "string",
          description: "Unique identifier for the resulting shape",
        },
        name: { type: "string", description: "Human-readable name" },
        sketchPoints: {
          type: "array",
          items: {
            type: "array",
            items: { type: "number" },
            minItems: 2,
            maxItems: 2,
          },
          description: "Array of [x, y] coordinate pairs defining the polygon",
        },
        height: {
          type: "number",
          description: "Extrusion height in mm along Z",
        },
      },
      required: ["id", "name", "sketchPoints", "height"],
    },
  },
];
