"use client";

import { useSafeAreaContextOrNull } from "../SafeAreaProvider";

export function useSafeAreaFrame(): { x: number; y: number; width: number; height: number } {
  const ctx = useSafeAreaContextOrNull();
  const s = ctx?.snapshot;
  return {
    x: 0,
    y: 0,
    width: s?.innerWidth ?? 0,
    height: s?.innerHeight ?? 0,
  };
}
