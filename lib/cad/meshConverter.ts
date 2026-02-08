import { BufferGeometry, Float32BufferAttribute, BufferAttribute } from "three";
import type { CADMeshData } from "@/lib/types";

export function cadMeshToBufferGeometry(mesh: CADMeshData): {
  faceGeometry: BufferGeometry;
  edgeGeometry: BufferGeometry;
} {
  const faceGeometry = new BufferGeometry();

  if (mesh.faces.vertices.length > 0) {
    faceGeometry.setAttribute(
      "position",
      new Float32BufferAttribute(mesh.faces.vertices, 3)
    );
    if (mesh.faces.normals.length > 0) {
      faceGeometry.setAttribute(
        "normal",
        new Float32BufferAttribute(mesh.faces.normals, 3)
      );
    }
    if (mesh.faces.indices.length > 0) {
      faceGeometry.setIndex(new BufferAttribute(mesh.faces.indices, 1));
    }
  }

  const edgeGeometry = new BufferGeometry();
  if (mesh.edges.vertices.length > 0) {
    edgeGeometry.setAttribute(
      "position",
      new Float32BufferAttribute(mesh.edges.vertices, 3)
    );
  }

  return { faceGeometry, edgeGeometry };
}
