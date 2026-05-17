// Core (framework-agnostic)
export type {
  Insets,
  Edge,
  EdgeMode,
  EdgesProp,
  DisplayMode,
  ViewportSnapshot,
} from "./core/types";
export {
  detectDisplayMode,
  detectOrientation,
  measureViewportUnit,
  measureSafeAreaInset,
  measureSafeAreaInsets,
  measureFixedInsetRect,
  resolveCssLength,
} from "./core/measure";
export { takeSnapshot } from "./core/snapshot";

// React
export { SafeAreaProvider } from "./react/SafeAreaProvider";
export type { SafeAreaProviderProps } from "./react/SafeAreaProvider";
export { SafeAreaView } from "./react/SafeAreaView";
export type { SafeAreaViewProps } from "./react/SafeAreaView";
export { DynamicIslandZone } from "./react/DynamicIslandZone";
export type { DynamicIslandZoneProps } from "./react/DynamicIslandZone";
export { HomeIndicatorZone } from "./react/HomeIndicatorZone";
export type { HomeIndicatorZoneProps } from "./react/HomeIndicatorZone";
export { SafeShell } from "./react/SafeShell";
export type { SafeShellProps } from "./react/SafeShell";
export { ViewportMatrix } from "./react/ViewportMatrix";
export type { ViewportMatrixProps } from "./react/ViewportMatrix";

// Hooks
export { useSafeAreaInsets } from "./react/hooks/useSafeAreaInsets";
export { useSafeAreaFrame } from "./react/hooks/useSafeAreaFrame";
export { useViewportSnapshot } from "./react/hooks/useViewportSnapshot";
export { useDisplayMode, useIsStandalone, useIsSecureContext } from "./react/hooks/useDisplayMode";
