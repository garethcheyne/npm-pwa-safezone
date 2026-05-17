"use client";

import * as React from "react";

export interface HomeIndicatorZoneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /**
   * Which height source to use:
   * - `lvh-svh` (default): the strip iOS overlays the home-indicator pill
   *   into, computed as `calc(100lvh - 100svh)`.
   * - `safe-bottom`: `env(safe-area-inset-bottom)` — works in regular
   *   browser tabs too.
   */
  source?: "lvh-svh" | "safe-bottom";
  background?: string;
  interactive?: boolean;
  zIndex?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Paints a themable strip into the iOS bottom safe-area zone — the
 * space between where `position:fixed; bottom:0` lands and the true
 * device edge. Perfect place for tinting under the home-indicator pill
 * or extending a bottom-nav background to the edge of the screen.
 */
export function HomeIndicatorZone({
  source = "lvh-svh",
  background,
  interactive = false,
  zIndex = 9999,
  style,
  children,
  ...rest
}: HomeIndicatorZoneProps) {
  const height =
    source === "safe-bottom"
      ? "env(safe-area-inset-bottom, 0px)"
      : "calc(100lvh - 100svh)";
  // Anchor with top + 100lvh math, never `bottom:0`/`right:0`. On iOS PWA
  // those land at the layout-viewport edges (innerHeight/innerWidth),
  // which is *not* the device edge — the matrix would show a gap.
  const computed: React.CSSProperties = {
    position: "fixed",
    top: `calc(100lvh - ${height})`,
    left: 0,
    width: "100vw",
    height,
    pointerEvents: interactive ? "auto" : "none",
    background,
    zIndex,
    ...style,
  };
  return (
    <div {...rest} style={computed}>
      {children}
    </div>
  );
}
