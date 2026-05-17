"use client";

import * as React from "react";

export interface DynamicIslandZoneProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /** Background paint. Anything you can put in CSS `background:`. */
  background?: string;
  /** If true, allows pointer events (e.g. for a status pill). Default false. */
  interactive?: boolean;
  /** Optional explicit z-index. Default 9999. */
  zIndex?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Paints a themable strip into the iOS Dynamic Island / notch zone —
 * the area above the layout viewport reserved by `env(safe-area-inset-top)`.
 * Renders nothing visible when the inset is 0 (e.g. desktop browser tab).
 *
 * IMPORTANT: anchors with `top:0; left:0; width:100vw` (not `right:0`)
 * so that on iOS PWA the strip reaches the *real* device left and right
 * edges, not the (smaller) layout-viewport edges.
 */
export function DynamicIslandZone({
  background,
  interactive = false,
  zIndex = 9999,
  style,
  children,
  ...rest
}: DynamicIslandZoneProps) {
  const computed: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "env(safe-area-inset-top, 0px)",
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
