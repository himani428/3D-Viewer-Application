import React from "react";
import { useAppStore } from "../store";

export default function CheckpointList() {
  const { checkpoints, index, setIndex } = useAppStore();

  return (
    <div className="absolute top-6 left-6 z-10 flex gap-2 flex-wrap">
      {checkpoints.map((cp, i) => (
        <button
          key={cp.name}
          onClick={() => setIndex(i)}
          className={`px-3 py-1 rounded-full text-sm transition border ${
            i === index
              ? "bg-white/30 text-white border-white/50"
              : "bg-white/10 text-gray-200 border-white/20 hover:bg-white/20"
          }`}
          title={cp.name}
        >
          {cp.name}
        </button>
      ))}
    </div>
  );
}
