"use client";

import * as React from "react";
import type { Edge, EdgeMode, EdgesProp, Insets } from "../core/types";
import { DynamicIslandZone } from "./DynamicIslandZone";
import { HomeIndicatorZone } from "./HomeIndicatorZone";

const ALL_EDGES: Edge[] = ["top", "right", "bottom", "left"];

export interface SafeShellProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /**
   * Which edges to inset your content away from. Defaults to all four
   * (Dynamic Island + side notches + home-indicator).
   */
  edges?: EdgesProp;
  /** Background painted edge-to-edge behind everything (incl. the strips). */
  background?: string;
  /** Paint a colored strip into the Dynamic Island / notch zone. */
  islandBackground?: string;
  /** Paint a colored strip into the home-indicator zone. */
  homeIndicatorBackground?: string;
  /**
   * Source for the home-indicator strip — `lvh-svh` is the iOS PWA
   * "below the layout viewport" gap. `safe-bottom` is the env() value
   * (works in browser tabs too). Default `lvh-svh`.
   */
  homeIndicatorSource?: "lvh-svh" | "safe-bottom";
  /** z-index of the shell. Default 0 — sits in normal flow. */
  zIndex?: number;
  /** Pass-through style applied to the content layer. */
  style?: React.CSSProperties;
  /** Optional fixed extra padding (in px) added on top of the safe-area inset. */
  extraPadding?: Partial<Insets>;
  /** Render as a different element. Default `div`. */
  as?: keyof React.JSX.IntrinsicElements;
  children?: React.ReactNode;
}

function normaliseEdges(edges: EdgesProp | undefined): Record<Edge, EdgeMode> {
  const out: Record<Edge, EdgeMode> = {
    top: "additive",
    right: "additive",
    bottom: "additive",
    left: "additive",
  };
  if (!edges) return out;
  if (Array.isArray(edges)) {
    for (const e of ALL_EDGES) out[e] = edges.includes(e) ? "additive" : "off";
    return out;
  }
  const obj = edges as Partial<Record<Edge, EdgeMode>>;
  for (const e of ALL_EDGES) out[e] = obj[e] ?? "off";
  return out;
}

/**
 * **The simple handle.** Drop this around your app shell and forget the
 * iOS-PWA viewport mess.
 *
 * - Anchors to the *real* device edges (top:0; left:0; width:100vw;
 *   height:100lvh) — works around the iOS PWA bug where
 *   `position:fixed; inset:0` lands inside a scaled-down layout viewport.
 * - Pads its children away from the Dynamic Island, the side notches,
 *   and the home-indicator zone using `env(safe-area-inset-*)`.
 * - Optionally paints those zones with a theme color so they blend with
 *   the app shell instead of showing the page background.
 *
 * Usage:
 *
 * ```tsx
 * <SafeShell background="black" islandBackground="black" homeIndicatorBackground="black">
 *   <YourApp />
 * </SafeShell>
 * ```
 *
 * If you want the shell to *contain* a scrolling area (the usual case in
 * an installed PWA), wrap your children in an element with
 * `overflow:auto; height:100%`. The shell itself is the scroll container's
 * containing block.
 */
export function SafeShell({
  edges,
  background,
  islandBackground,
  homeIndicatorBackground,
  homeIndicatorSource = "lvh-svh",
  zIndex,
  style,
  extraPadding,
  as,
  children,
  ...rest
}: SafeShellProps) {
  const map = normaliseEdges(edges);
  const extra: Insets = {
    top: extraPadding?.top ?? 0,
    right: extraPadding?.right ?? 0,
    bottom: extraPadding?.bottom ?? 0,
    left: extraPadding?.left ?? 0,
  };
  const pad = (edge: Edge): string => {
    if (map[edge] === "off") return `${extra[edge]}px`;
    const safe = `env(safe-area-inset-${edge}, 0px)`;
    if (map[edge] === "maximum") return `max(${safe}, ${extra[edge]}px)`;
    return `calc(${safe} + ${extra[edge]}px)`;
  };

  // The shell itself: anchor with top/left + size with 100vw/100lvh so we
  // hit the *device* edges on iOS PWA. NEVER use right:0 / bottom:0 / inset:0
  // here — that's what triggers the layout-viewport-detach bug.
  const shellStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100lvh",
    background,
    zIndex,
    overflow: "hidden",
  };

  const contentStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100lvh",
    paddingTop: pad("top"),
    paddingRight: pad("right"),
    paddingBottom: pad("bottom"),
    paddingLeft: pad("left"),
    boxSizing: "border-box",
    ...style,
  };

  const Tag = (as ?? "div") as keyof React.JSX.IntrinsicElements;

  return React.createElement(
    Tag,
    { ...rest, style: shellStyle },
    <>
      {islandBackground ? (
        <DynamicIslandZone background={islandBackground} />
      ) : null}
      {homeIndicatorBackground ? (
        <HomeIndicatorZone
          source={homeIndicatorSource}
          background={homeIndicatorBackground}
        />
      ) : null}
      <div style={contentStyle}>{children}</div>
    </>
  );
}
