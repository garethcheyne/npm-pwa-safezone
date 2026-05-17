"use client";

import { useViewportSnapshot } from "./useViewportSnapshot";
import type { DisplayMode } from "../../core/types";

export function useDisplayMode(): DisplayMode {
  return useViewportSnapshot().displayMode;
}

export function useIsStandalone(): boolean {
  const m = useDisplayMode();
  return m === "standalone" || m === "fullscreen";
}

export function useIsSecureContext(): boolean {
  return useViewportSnapshot().isSecureContext;
}
