"use client";

import { useSafeAreaContextOrNull } from "../SafeAreaProvider";
import type { Insets } from "../../core/types";

const ZERO: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/**
 * Returns the current safe-area insets in CSS pixels.
 * If no <SafeAreaProvider> is mounted, returns zeros (so consumer code
 * doesn't crash during SSR or in tests).
 */
export function useSafeAreaInsets(): Insets {
  const ctx = useSafeAreaContextOrNull();
  return ctx?.insets ?? ZERO;
}
