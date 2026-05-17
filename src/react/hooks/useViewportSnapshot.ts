"use client";

import { useSafeAreaContextOrNull } from "../SafeAreaProvider";
import { takeSnapshot } from "../../core/snapshot";
import type { ViewportSnapshot } from "../../core/types";

export function useViewportSnapshot(): ViewportSnapshot {
  const ctx = useSafeAreaContextOrNull();
  return ctx?.snapshot ?? takeSnapshot();
}
