import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { PLYLoader } from "three-stdlib";
import * as THREE from "three";
import { useSpring, a } from "@react-spring/three";

export default function PLYModel({ url }) {
  const geometry = useLoader(PLYLoader, url);

  const scale = useMemo(() => {
    geometry.computeVertexNormals?.();
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);
    geometry.translate(-center.x, -center.y, -center.z);
    const maxSide = Math.max(size.x, size.y, size.z) || 1;
    return 1.2 / maxSide;
  }, [geometry]);

  const spring = useSpring({
    scale,
    from: { scale: 0 },
    config: { mass: 1, tension: 170, friction: 20 }
  });

  return (
    <a.mesh
      geometry={geometry}
      scale={spring.scale}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial metalness={0.05} roughness={0.6} />
    </a.mesh>
  );
}
