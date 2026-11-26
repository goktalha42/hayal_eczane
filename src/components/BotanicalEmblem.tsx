"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BotanicalEmblemProps {
  className?: string;
  light?: boolean;
}

export function BotanicalEmblem({
  className,
  light = false,
}: BotanicalEmblemProps) {
  const strokePrimary = light ? "#F7F5F0" : "#0F3D2E";
  const strokeAccent = "#C6A769";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("w-9 h-9", className)}
    >
      <motion.circle
        cx="24"
        cy="24"
        r="21"
        stroke={strokeAccent}
        strokeWidth="1.1"
        strokeOpacity="0.65"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M24 12V36M12 24H36"
        stroke={strokePrimary}
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M24 24C24 17.5 29 14 34.5 14C34.5 19.5 31 24 24 24Z"
        stroke={strokeAccent}
        strokeWidth="1.25"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M24 24C24 30.5 19 34 13.5 34C13.5 28.5 17 24 24 24Z"
        stroke={strokePrimary}
        strokeWidth="1.25"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
