"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Environment } from "@react-three/drei";
import { BufferGeometry } from "three";
import { cadMeshToBufferGeometry } from "@/lib/cad/meshConverter";
import type { CADMeshData } from "@/lib/types";

function CADMesh({ meshData }: { meshData: CADMeshData }) {
  const { faceGeometry, edgeGeometry } = cadMeshToBufferGeometry(meshData);

  return (
    <group>
      {faceGeometry.attributes.position && (
        <mesh geometry={faceGeometry}>
          <meshStandardMaterial
            color="#6699cc"
            metalness={0.3}
            roughness={0.6}
            flatShading={false}
          />
        </mesh>
      )}
      {edgeGeometry.attributes.position && (
        <lineSegments geometry={edgeGeometry}>
          <lineBasicMaterial color="#333333" linewidth={1} />
        </lineSegments>
      )}
    </group>
  );
}

interface ViewportProps {
  meshes: CADMeshData[];
}

export default function Viewport({ meshes }: ViewportProps) {
  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [150, 150, 150], fov: 50, near: 0.1, far: 10000 }}
        style={{ background: "#1a1a2e" }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[100, 100, 100]} intensity={0.8} />
        <directionalLight position={[-100, -50, -100]} intensity={0.3} />

        <Grid
          args={[500, 500]}
          cellSize={10}
          cellThickness={0.5}
          cellColor="#404060"
          sectionSize={50}
          sectionThickness={1}
          sectionColor="#505080"
          fadeDistance={400}
          infiniteGrid
        />

        {meshes.map((mesh) => (
          <CADMesh key={mesh.id} meshData={mesh} />
        ))}

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.1}
          minDistance={10}
          maxDistance={2000}
        />
      </Canvas>
    </div>
  );
}
