import React from "react";
import { createRoot } from "react-dom/client";
import "pwa-safezone/css";
import {
  SafeAreaProvider,
  DynamicIslandZone,
  HomeIndicatorZone,
  ViewportMatrix,
} from "pwa-safezone";

function App() {
  return (
    <SafeAreaProvider>
      {/* Faint translucent fills + outlines so the ViewportMatrix
          reference strips (red border, green safe-area rect, fuchsia
          home-indicator gap) stay visible underneath. In real apps
          you'd use an opaque colour matching your nav bar. */}
      <DynamicIslandZone
        background="rgba(79, 70, 229, 0.25)"
        style={{ outline: "1px dashed #818cf8", outlineOffset: -1 }}
      />
      <ViewportMatrix
        title="pwa-safezone playground"
        version={`dev ${new Date().toLocaleTimeString()}`}
        showReferenceStrips
      />
      <HomeIndicatorZone
        background="rgba(255, 140, 0, 0.25)"
        style={{ outline: "1px dashed #fb923c", outlineOffset: -1 }}
      />
    </SafeAreaProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
