"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BotanicalEmblem } from "@/components/BotanicalEmblem";

export function PreloaderCurtain() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      const id = window.setTimeout(() => setDone(true), 50);
      return () => window.clearTimeout(id);
    }

    const duration = 760;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setDone(true), 140);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          aria-hidden="true"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#061410] text-[#F7F5F0]"
        >
          <div className="flex flex-col items-center gap-6 px-6 text-center">
            <BotanicalEmblem light className="w-14 h-14" />
            <div className="space-y-1.5">
              <p className="font-serif text-3xl sm:text-4xl tracking-wide font-medium">
                HAYAL ECZANESİ
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#8DA698]">
                Yenimahalle · Ankara · 3D Deneyim
              </p>
            </div>
            <div className="w-48 space-y-2 pt-2">
              <div className="h-[1px] w-full bg-[#F7F5F0]/15 overflow-hidden">
                <div
                  className="h-full bg-[#C6A769] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#C6A769] tabular-nums">
                {String(progress).padStart(2, "0")}%
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
