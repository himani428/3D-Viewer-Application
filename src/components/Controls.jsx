import React from "react";
import { motion } from "framer-motion";
import { useAppStore } from "../store";

export default function Controls() {
  const prev = useAppStore((s) => s.prevCheckpoint);
  const next = useAppStore((s) => s.nextCheckpoint);

  return (
    <motion.div
      className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 z-10"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <button
        onClick={prev}
        className="px-5 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white font-medium hover:bg-white/25 transition"
      >
        Prev
      </button>
      <button
        onClick={next}
        className="px-5 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white font-medium hover:bg-white/25 transition"
      >
        Next
      </button>
    </motion.div>
  );
}
