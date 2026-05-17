"use client";

import * as React from "react";
import type { Edge, EdgeMode, EdgesProp, Insets } from "../core/types";
import { useSafeAreaInsets } from "./hooks/useSafeAreaInsets";

const ALL_EDGES: Edge[] = ["top", "right", "bottom", "left"];

export interface SafeAreaViewProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "style"> {
  /** Which edges to inset. Defaults to all four. */
  edges?: EdgesProp;
  /** Whether the inset is applied as padding (default) or margin. */
  mode?: "padding" | "margin";
  /** Optional fixed padding/margin added to the safe-area amount. */
  padding?: Partial<Insets>;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  /** Render as a different element (default: div). */
  as?: keyof React.JSX.IntrinsicElements;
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

function combine(mode: EdgeMode, safe: number, base: number): number {
  if (mode === "off") return base;
  if (mode === "maximum") return Math.max(safe, base);
  return safe + base; // additive
}

export function SafeAreaView({
  edges,
  mode = "padding",
  padding,
  style,
  children,
  as,
  ...rest
}: SafeAreaViewProps) {
  const insets = useSafeAreaInsets();
  const map = normaliseEdges(edges);
  const base: Insets = {
    top: padding?.top ?? 0,
    right: padding?.right ?? 0,
    bottom: padding?.bottom ?? 0,
    left: padding?.left ?? 0,
  };
  const values: Insets = {
    top: combine(map.top, insets.top, base.top),
    right: combine(map.right, insets.right, base.right),
    bottom: combine(map.bottom, insets.bottom, base.bottom),
    left: combine(map.left, insets.left, base.left),
  };

  const prefix = mode === "margin" ? "margin" : "padding";
  const computed: React.CSSProperties = {
    [`${prefix}Top`]: values.top,
    [`${prefix}Right`]: values.right,
    [`${prefix}Bottom`]: values.bottom,
    [`${prefix}Left`]: values.left,
    ...style,
  };

  const Tag = (as ?? "div") as keyof React.JSX.IntrinsicElements;
  return React.createElement(Tag, { ...rest, style: computed }, children);
}
