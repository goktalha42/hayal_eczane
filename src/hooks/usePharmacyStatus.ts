"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getPharmacyLiveStatus,
  type PharmacyLiveStatus,
} from "@/lib/pharmacyStatus";

let currentSecond = Math.floor(Date.now() / 1000);
const listeners = new Set<() => void>();
let intervalId: number | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (intervalId === null && typeof window !== "undefined") {
    currentSecond = Math.floor(Date.now() / 1000);
    intervalId = window.setInterval(() => {
      currentSecond = Math.floor(Date.now() / 1000);
      listeners.forEach((cb) => cb());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getSnapshot(): number {
  return currentSecond;
}

function getServerSnapshot(): number | null {
  return null;
}

export function usePharmacyStatus(): {
  mounted: boolean;
  status: PharmacyLiveStatus | null;
} {
  const timestampSec = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const status = useMemo(() => {
    if (timestampSec === null) return null;
    return getPharmacyLiveStatus(new Date(timestampSec * 1000));
  }, [timestampSec]);

  return {
    mounted: timestampSec !== null,
    status,
  };
}
