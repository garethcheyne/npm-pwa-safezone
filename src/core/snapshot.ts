import type { ViewportSnapshot } from "./types";
import {
  detectDisplayMode,
  detectOrientation,
  measureFixedInsetRect,
  measureSafeAreaInsets,
  measureViewportUnit,
} from "./measure";

/**
 * Capture a complete snapshot of viewport metrics. Safe to call on the
 * server — it returns a zero-filled snapshot so consumers don't crash
 * during SSR / static rendering. The first real values arrive after
 * mount.
 */
export function takeSnapshot(): ViewportSnapshot {
  const takenAt = new Date().toISOString();

  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      takenAt,
      displayMode: "ssr",
      isSecureContext: false,
      userAgent: "",
      orientation: "unknown",
      innerWidth: 0,
      innerHeight: 0,
      outerWidth: 0,
      outerHeight: 0,
      devicePixelRatio: 1,
      docClientWidth: 0,
      docClientHeight: 0,
      docScrollWidth: 0,
      docScrollHeight: 0,
      vh100: 0,
      dvh100: 0,
      lvh100: 0,
      svh100: 0,
      vw100: 0,
      dvw100: 0,
      lvw100: 0,
      svw100: 0,
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
      fixed: { top: 0, right: 0, bottom: 0, left: 0 },
      homeIndicatorZone: 0,
    };
  }

  const lvh = measureViewportUnit("height", "100lvh");
  const svh = measureViewportUnit("height", "100svh");

  return {
    takenAt,
    displayMode: detectDisplayMode(),
    isSecureContext: window.isSecureContext,
    userAgent: navigator.userAgent,
    orientation: detectOrientation(),

    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    outerWidth: window.outerWidth,
    outerHeight: window.outerHeight,
    devicePixelRatio: window.devicePixelRatio,

    docClientWidth: document.documentElement.clientWidth,
    docClientHeight: document.documentElement.clientHeight,
    docScrollWidth: document.documentElement.scrollWidth,
    docScrollHeight: document.documentElement.scrollHeight,

    vh100: measureViewportUnit("height", "100vh"),
    dvh100: measureViewportUnit("height", "100dvh"),
    lvh100: lvh,
    svh100: svh,
    vw100: measureViewportUnit("width", "100vw"),
    dvw100: measureViewportUnit("width", "100dvw"),
    lvw100: measureViewportUnit("width", "100lvw"),
    svw100: measureViewportUnit("width", "100svw"),

    insets: measureSafeAreaInsets(),
    fixed: measureFixedInsetRect(),

    homeIndicatorZone: Math.max(0, lvh - svh),
  };
}
