/**
 * Cross-cutting types for pwa-safezone.
 *
 * Names are intentionally familiar to react-native-safe-area-context users:
 * Insets / Edges / EdgeMode behave the same. We add the web-specific bits
 * (viewport units, display mode, secure context, the home-indicator gap)
 * on top.
 */

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type Edge = "top" | "right" | "bottom" | "left";

/**
 * - `off`: don't apply the safe-area inset on this edge.
 * - `additive` (default): final = safeArea + your padding/margin.
 * - `maximum`: final = max(safeArea, your padding/margin) — useful for "at
 *   least 24px or the safe-area, whichever is bigger" floating UI.
 */
export type EdgeMode = "off" | "additive" | "maximum";

export type EdgesProp =
  | ReadonlyArray<Edge>
  | { top?: EdgeMode; right?: EdgeMode; bottom?: EdgeMode; left?: EdgeMode };

export type DisplayMode =
  | "fullscreen"
  | "standalone"
  | "minimal-ui"
  | "browser"
  | "window-controls-overlay"
  | "unknown"
  | "ssr";

/**
 * Snapshot of everything the browser reports about its viewport. This is
 * what `<ViewportMatrix>` displays and what `useViewportSnapshot()`
 * returns. Stable shape so it can be serialised / shipped to a logger.
 */
export interface ViewportSnapshot {
  /** ISO timestamp of when this snapshot was taken. */
  takenAt: string;

  // Display context
  displayMode: DisplayMode;
  isSecureContext: boolean;
  userAgent: string;
  orientation: string;

  // Window
  innerWidth: number;
  innerHeight: number;
  outerWidth: number;
  outerHeight: number;
  devicePixelRatio: number;

  // Document
  docClientWidth: number;
  docClientHeight: number;
  docScrollWidth: number;
  docScrollHeight: number;

  // Viewport units (CSS px) — *measured*, not inferred.
  vh100: number;
  dvh100: number;
  lvh100: number;
  svh100: number;
  vw100: number;
  dvw100: number;
  lvw100: number;
  svw100: number;

  // Safe-area insets (env())
  insets: Insets;

  /**
   * The bounding rect of an element with `position:fixed; inset:0`.
   * If `top !== 0` or `bottom !== innerHeight` you have a layout-viewport
   * bug (typically `position:fixed` on `<html>` in iOS PWA).
   */
  fixed: { top: number; right: number; bottom: number; left: number };

  /**
   * `100lvh - 100svh` — the height of the area between where
   * `position:fixed; bottom:0` lands and the device's true bottom edge.
   * This is the strip iOS overlays the home-indicator pill into.
   */
  homeIndicatorZone: number;
}
