"use client";

import * as React from "react";
import type { Insets, ViewportSnapshot } from "../core/types";
import { takeSnapshot } from "../core/snapshot";

interface SafeAreaContextValue {
  insets: Insets;
  snapshot: ViewportSnapshot;
  /** Force a re-measure. Normally not needed — resize/orientation/visualViewport listeners do this. */
  refresh: () => void;
}

const ZERO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

const SafeAreaContext = React.createContext<SafeAreaContextValue | null>(null);

export interface SafeAreaProviderProps {
  children: React.ReactNode;
  /**
   * Pre-rendered metrics used for the very first render (SSR / static
   * export). Equivalent to react-native-safe-area-context's
   * `initialMetrics`. Updated to real values after mount.
   */
  initialMetrics?: { insets?: Partial<Insets>; snapshot?: Partial<ViewportSnapshot> };
}

function mergeSnapshot(base: ViewportSnapshot, partial?: Partial<ViewportSnapshot>): ViewportSnapshot {
  if (!partial) return base;
  return { ...base, ...partial, insets: { ...base.insets, ...(partial.insets ?? {}) } };
}

export function SafeAreaProvider({ children, initialMetrics }: SafeAreaProviderProps) {
  const [snapshot, setSnapshot] = React.useState<ViewportSnapshot>(() => {
    const ssr = takeSnapshot(); // zero-filled on the server
    return mergeSnapshot(ssr, initialMetrics?.snapshot);
  });

  const refresh = React.useCallback(() => {
    setSnapshot(takeSnapshot());
  }, []);

  React.useEffect(() => {
    // Initial measurement post-mount.
    refresh();

    const handler = () => refresh();
    window.addEventListener("resize", handler);
    window.addEventListener("orientationchange", handler);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", handler);
    vv?.addEventListener("scroll", handler);

    // Display-mode changes (install / launch as PWA).
    const mqls = ["fullscreen", "standalone", "minimal-ui", "browser"].map((m) =>
      window.matchMedia(`(display-mode: ${m})`)
    );
    mqls.forEach((mql) => mql.addEventListener?.("change", handler));

    return () => {
      window.removeEventListener("resize", handler);
      window.removeEventListener("orientationchange", handler);
      vv?.removeEventListener("resize", handler);
      vv?.removeEventListener("scroll", handler);
      mqls.forEach((mql) => mql.removeEventListener?.("change", handler));
    };
  }, [refresh]);

  const insets = React.useMemo<Insets>(() => {
    const i = snapshot.insets ?? ZERO_INSETS;
    const init = initialMetrics?.insets;
    return init ? { ...i, ...init, ...snapshot.insets } : i;
  }, [snapshot.insets, initialMetrics?.insets]);

  const value = React.useMemo<SafeAreaContextValue>(
    () => ({ insets, snapshot, refresh }),
    [insets, snapshot, refresh]
  );

  return <SafeAreaContext.Provider value={value}>{children}</SafeAreaContext.Provider>;
}

/** Internal — used by hooks. Returns null when there is no provider. */
export function useSafeAreaContextOrNull(): SafeAreaContextValue | null {
  return React.useContext(SafeAreaContext);
}
