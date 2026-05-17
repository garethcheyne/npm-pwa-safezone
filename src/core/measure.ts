/**
 * DOM-based measurement helpers. All probes are appended to `<body>`
 * with `visibility:hidden; pointer-events:none` and removed immediately
 * after measuring — they never affect layout or hit-testing.
 *
 * Every function returns 0 / sensible defaults on the server so callers
 * don't have to guard `typeof window`.
 */
import type { DisplayMode, Insets } from "./types";

const isBrowser = typeof window !== "undefined" && typeof document !== "undefined";

/**
 * Build a hidden probe element, attach it, call back to read whatever you
 * need, then detach. Prevents leaks on early returns / exceptions.
 */
function withProbe<T>(cssText: string, read: (el: HTMLDivElement) => T): T {
  if (!isBrowser) {
    // SSR fallback — callers should not depend on this value.
    return 0 as unknown as T;
  }
  const el = document.createElement("div");
  el.style.cssText = `position:fixed;top:0;left:0;visibility:hidden;pointer-events:none;${cssText}`;
  document.body.appendChild(el);
  try {
    return read(el);
  } finally {
    el.remove();
  }
}

export function detectDisplayMode(): DisplayMode {
  if (!isBrowser) return "ssr";
  const modes: DisplayMode[] = [
    "fullscreen",
    "standalone",
    "minimal-ui",
    "browser",
    "window-controls-overlay",
  ];
  for (const mode of modes) {
    if (window.matchMedia(`(display-mode: ${mode})`).matches) return mode;
  }
  return "unknown";
}

export function detectOrientation(): string {
  if (!isBrowser) return "unknown";
  const t = (window.screen as Screen & { orientation?: { type?: string } })?.orientation?.type;
  if (typeof t === "string") return t;
  return window.matchMedia("(orientation: portrait)").matches ? "portrait" : "landscape";
}

/**
 * Measure a single viewport-unit value (`100vh`, `100dvh`, etc.) in CSS
 * pixels by attaching a probe sized to that value.
 */
export function measureViewportUnit(prop: "height" | "width", value: string): number {
  return withProbe(`${prop}:${value};${prop === "height" ? "width:0" : "height:0"}`, (el) => {
    return prop === "height" ? el.offsetHeight : el.offsetWidth;
  });
}

/**
 * Measure a single safe-area inset by reading the resolved padding on a
 * probe whose padding is set to `env(safe-area-inset-<side>)`.
 */
export function measureSafeAreaInset(side: "top" | "right" | "bottom" | "left"): number {
  return withProbe(`width:0;height:0;padding-${side}:env(safe-area-inset-${side},0px)`, (el) => {
    const v = parseFloat(getComputedStyle(el).getPropertyValue(`padding-${side}`));
    return Number.isFinite(v) ? v : 0;
  });
}

export function measureSafeAreaInsets(): Insets {
  return {
    top: measureSafeAreaInset("top"),
    right: measureSafeAreaInset("right"),
    bottom: measureSafeAreaInset("bottom"),
    left: measureSafeAreaInset("left"),
  };
}

export function measureFixedInsetRect(): { top: number; right: number; bottom: number; left: number } {
  return withProbe(`inset:0`, (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, right: r.right, bottom: r.bottom, left: r.left };
  });
}

/**
 * Resolve an arbitrary CSS length expression (e.g.
 * `max(calc(env(safe-area-inset-top) + 1.125rem), 2rem)`) to pixels by
 * setting it as `padding-top` on a probe and reading back.
 */
export function resolveCssLength(expression: string): number {
  return withProbe(`width:0;padding-top:${expression}`, (el) => {
    const v = parseFloat(getComputedStyle(el).paddingTop);
    return Number.isFinite(v) ? v : 0;
  });
}
