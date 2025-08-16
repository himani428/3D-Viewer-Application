import React, { useEffect } from "react";
import ModelViewer from "./components/ModelViewer";
import Controls from "./components/Controls";
import ControlsPanel from "./components/ControlsPanel";
import CheckpointList from "./components/CheckpointList";
import { useAppStore } from "./store";
import checkpoints from "./checkpoints";
import "./App.css";

export default function App() {
  const setCheckpoints = useAppStore((s) => s.setCheckpoints);

  useEffect(() => {
    setCheckpoints(checkpoints);
  }, [setCheckpoints]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <ModelViewer />
      <CheckpointList />
      <ControlsPanel />
      <Controls />

      <div className="absolute bottom-3 right-3 text-xs text-gray-400 pointer-events-none">
        3D Checkpoints Viewer • PLY + (optional) SPLAT
      </div>
    </div>
  );
}
