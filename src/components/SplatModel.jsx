// components/SplatModel.jsx
import React, { useEffect, useRef } from "react";
import * as GaussianSplats3D from "@mkkellogg/gaussian-splats-3d";

export default function SplatViewer({ url }) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Be resilient to hosts that are NOT cross-origin isolated
    const canUseShared =
      typeof SharedArrayBuffer !== "undefined" && self.crossOriginIsolated === true;

    // Clean up any previous viewer
    if (viewerRef.current) {
      try { viewerRef.current.dispose(); } catch {}
      viewerRef.current = null;
    }

    const viewer = new GaussianSplats3D.Viewer({
      domElement: el,
      // Use shared memory + GPU-accelerated sort only when allowed
      sharedMemoryForWorkers: canUseShared,
      gpuAcceleratedSort: canUseShared,
      // A sane camera default; we’ll also auto-fit after load
      cameraUp: [0, -1, -0.6],
      initialCameraPosition: [1.8, 1.2, 1.8],
      initialCameraLookAt: [0, 0, 0],
      logLevel: GaussianSplats3D.LogLevel.Warn,
    });
    viewerRef.current = viewer;

    let disposed = false;

    (async () => {
      try {
        await viewer.addSplatScene(url, {
          // If your file extension is .splat this is auto-detected, but forcing is harmless:
          // format: GaussianSplats3D.SceneFormat.Splat,
          progressiveLoad: true,
          splatAlphaRemovalThreshold: 5,
          position: [0, 0, 0],
          rotation: [0, 0, 0, 1],
          scale: [1, 1, 1],
        });

        if (disposed) return;

        // Make sure the model is actually in view regardless of its native scale/center
        try { viewer.fitCameraToScene({ padding: 1.15 }); } catch {}

        viewer.start();

        if (!canUseShared) {
          // Not cross-origin isolated -> slower path but it will render instead of silently failing
          console.warn(
            "[SplatViewer] crossOriginIsolated=false: running without SharedArrayBuffer. " +
            "Add COOP/COEP headers in production for best perf."
          );
        }
      } catch (err) {
        console.error("[SplatViewer] Failed to load SPLAT:", err);
      }
    })();

    // Keep the canvas in sync with container size
    const ro = new ResizeObserver(() => {
      try { viewer.resize?.(); } catch {}
    });
    ro.observe(el);

    return () => {
      disposed = true;
      ro.disconnect();
      try { viewer.dispose(); } catch {}
      viewerRef.current = null;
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
        zIndex: 0,          // UI overlays can sit above this
        pointerEvents: "auto",
      }}
    />
  );
}
