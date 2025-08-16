import React, { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Html } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store";
import PLYModel from "./PLYModel";
import * as GaussianSplats3D from "@mkkellogg/gaussian-splats-3d";

// ---------------- Camera Animator ----------------
function CameraAnimator({ checkpoint }) {
  const controls = useRef();
  const { camera } = useThree();

  useEffect(() => {
    if (!checkpoint) return;
    const startPos = camera.position.clone();
    const startTarget = controls.current.target.clone();
    const endPos = new THREE.Vector3(...checkpoint.pos);
    const endTarget = new THREE.Vector3(...checkpoint.target);

    const dur = 950;
    const t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
    let raf;
    const step = () => {
      const t = Math.min(1, (performance.now() - t0) / dur);
      const k = ease(t);
      camera.position.lerpVectors(startPos, endPos, k);
      controls.current.target.lerpVectors(startTarget, endTarget, k);
      controls.current.update();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [checkpoint, camera]);

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      makeDefault
    />
  );
}

// ---------------- Idle Rotate ----------------
function IdleRotate({ children }) {
  const ref = useRef();
  const idle = useRef(0);
  const interacting = useRef(false);
  const { gl } = useThree();

  useEffect(() => {
    const down = () => (interacting.current = true);
    const up = () => {
      interacting.current = false;
      idle.current = 0;
    };
    gl.domElement.addEventListener("pointerdown", down);
    gl.domElement.addEventListener("pointerup", up);
    return () => {
      gl.domElement.removeEventListener("pointerdown", down);
      gl.domElement.removeEventListener("pointerup", up);
    };
  }, [gl]);

  useFrame((_, dt) => {
    if (!interacting.current) {
      idle.current += dt;
      if (idle.current > 2.5 && ref.current) ref.current.rotation.y += dt * 0.2;
    }
  });

  return <group ref={ref}>{children}</group>;
}

// ---------------- HTML Loader ----------------
function HtmlLoader({ text = "Loading model..." }) {
  return (
    <Html center>
      <div className="px-4 py-2 bg-white rounded-lg shadow-lg text-sm font-medium">
        {text}
      </div>
    </Html>
  );
}

// ---------------- Splat Viewer ----------------
function SplatViewer({ url }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let viewer = new GaussianSplats3D.Viewer({
      domElement: containerRef.current,
      cameraUp: [0, -1, -0.6],
      initialCameraPosition: [1.2, 0.8, 1.2],
      initialCameraLookAt: [0, 0, 0],
      sharedMemoryForWorkers: true,
    });

    let disposed = false;

    viewer
      .addSplatScene(url, {
        splatAlphaRemovalThreshold: 5,
        showLoadingUI: true,
        position: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        scale: [1, 1, 1],
      })
      .then(() => {
        if (!disposed) viewer.start();
      })
      .catch((err) => {
        if (!disposed) console.error("Failed to load SPLAT:", err);
      });

    return () => {
      disposed = true;
      if (viewer) {
        try {
          viewer.dispose();
        } catch (e) {
          console.warn("Viewer already disposed", e);
        }
      }
      viewer = null;
    };
  }, [url]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
      }}
    />
  );
}

// ---------------- Main ModelViewer ----------------
export default function ModelViewer({
  plyUrl = "/models/chair.ply",
  splatUrl = "/models/dino.splat",
}) {
  const { checkpoints, index, format } = useAppStore();
  const checkpoint = checkpoints[index];

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden", // kills scrollbars
      }}
    >
      {/* Soft gradient bg */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-900 via-indigo-950 to-black" />

      {format === "ply" && (
        <Canvas
          camera={{ position: [1.2, 0.8, 1.2], near: 0.01, far: 100 }}
          shadows
        >
          <ambientLight intensity={0.5} />
          <directionalLight intensity={0.7} position={[4, 6, 8]} castShadow />
          <Environment preset="city" />

          <Suspense fallback={<HtmlLoader />}>
            <IdleRotate>
              <PLYModel url={plyUrl} />
            </IdleRotate>
          </Suspense>

          <CameraAnimator checkpoint={checkpoint} />
        </Canvas>
      )}
      {format === "splat" && (
        <SplatViewer url={splatUrl} />
        )}

      {/* Animated checkpoint label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={checkpoint?.name || "none"}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35 }}
          className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg"
        >
          {checkpoint?.name}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
