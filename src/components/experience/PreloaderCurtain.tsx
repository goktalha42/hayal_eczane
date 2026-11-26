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

    const duration = 700;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setDone(true), 120);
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
          transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#F4F2EC] text-[#0F2920]"
        >
          <div className="flex flex-col items-center gap-6 px-6 text-center">
            <BotanicalEmblem className="w-14 h-14" />
            <div className="space-y-1.5">
              <p className="font-serif text-3xl sm:text-4xl tracking-wide font-medium">
                HAYAL ECZANESİ
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#466156]">
                Yenimahalle · Ankara · Sağlık Atölyesi
              </p>
            </div>
            <div className="w-48 space-y-2 pt-2">
              <div className="h-[1.5px] w-full bg-[#0F2920]/12 overflow-hidden">
                <div
                  className="h-full bg-[#0F5132] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="font-mono text-xs tracking-[0.22em] text-[#0F5132] tabular-nums">
                {String(progress).padStart(2, "0")}%
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
