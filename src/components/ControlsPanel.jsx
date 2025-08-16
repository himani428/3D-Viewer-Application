import React from "react";
import { useAppStore } from "../store";

export default function ControlsPanel() {
  const format = useAppStore((s) => s.format);
  const setFormat = useAppStore((s) => s.setFormat);

  return (
    <div className="absolute top-6 right-6 z-10">
      <div className="p-3 bg-white/15 backdrop-blur-md rounded-xl border border-white/25 text-white flex items-center gap-3">
        <label className="text-sm">Format</label>
        <select
          className="bg-transparent border border-white/30 rounded px-2 py-1 text-sm"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="ply">PLY</option>
          <option value="splat">SPLAT</option>
        </select>
        <a
          href="/models/license.txt"
          target="_blank"
          rel="noreferrer"
          className="text-xs opacity-80 hover:opacity-100 underline"
          title="Model License"
        >
          License
        </a>
      </div>
    </div>
  );
}
