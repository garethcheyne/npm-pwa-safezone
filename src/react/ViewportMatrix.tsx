"use client";

import * as React from "react";
import { takeSnapshot } from "../core/snapshot";
import type { ViewportSnapshot } from "../core/types";

export interface ViewportMatrixProps {
  /** Page label shown in the header. */
  title?: string;
  /** Free-form version tag — bump this so you can verify hot-reloads on a phone. */
  version?: string;
  /** Show the coloured fixed reference strips (red/green/amber/fuchsia). */
  showReferenceStrips?: boolean;
  /** Replace the body background with bright yellow to see html-vs-body gaps. */
  yellowBodyBackground?: boolean;
  /** Optional CSS expression to live-evaluate (e.g. a header's padding-top). */
  expressionUnderTest?: { label: string; css: string };
  className?: string;
  style?: React.CSSProperties;
}

const LOADED_AT = new Date().toISOString();

function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return "—";
  return Math.round(n * 10 ** digits) / 10 ** digits + "";
}

function Row({ label, value, mono = true }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "4px 0",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        fontFamily: mono ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit",
        fontSize: 12,
      }}
    >
      <span style={{ opacity: 0.7 }}>{label}</span>
      <span style={{ textAlign: "right", wordBreak: "break-all" }}>{value}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 16 }}>
      <h2
        style={{
          fontSize: 11,
          letterSpacing: 1,
          textTransform: "uppercase",
          opacity: 0.6,
          margin: "0 0 6px",
        }}
      >
        {title}
      </h2>
      <div style={{ display: "flex", flexDirection: "column" }}>{children}</div>
    </section>
  );
}

/**
 * A diagnostic panel that renders every value the browser could be
 * reporting about its viewport, plus optional coloured reference strips
 * (red = fixed inset:0, green = safe area, fuchsia = home-indicator gap)
 * so you can SEE where the layout-viewport actually lives.
 *
 * Drop on a route in any web app to debug PWA / iOS Safari layout bugs.
 */
export function ViewportMatrix({
  title = "Viewport Matrix",
  version,
  showReferenceStrips = true,
  yellowBodyBackground = false,
  expressionUnderTest,
  className,
  style,
}: ViewportMatrixProps) {
  const [snap, setSnap] = React.useState<ViewportSnapshot>(() => takeSnapshot());
  const [expressionPx, setExpressionPx] = React.useState<number | null>(null);

  React.useEffect(() => {
    const refresh = () => {
      setSnap(takeSnapshot());
      if (expressionUnderTest?.css) {
        const probe = document.createElement("div");
        probe.style.cssText = `position:fixed;top:0;left:0;width:0;visibility:hidden;padding-top:${expressionUnderTest.css}`;
        document.body.appendChild(probe);
        const v = parseFloat(getComputedStyle(probe).paddingTop);
        probe.remove();
        setExpressionPx(Number.isFinite(v) ? v : null);
      }
    };
    refresh();
    window.addEventListener("resize", refresh);
    window.addEventListener("orientationchange", refresh);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", refresh);
    vv?.addEventListener("scroll", refresh);
    return () => {
      window.removeEventListener("resize", refresh);
      window.removeEventListener("orientationchange", refresh);
      vv?.removeEventListener("resize", refresh);
      vv?.removeEventListener("scroll", refresh);
    };
  }, [expressionUnderTest?.css]);

  React.useEffect(() => {
    if (!yellowBodyBackground) return;
    const prev = document.body.style.background;
    document.body.style.background = "#ffff00";
    return () => {
      document.body.style.background = prev;
    };
  }, [yellowBodyBackground]);

  const copyJson = React.useCallback(() => {
    navigator.clipboard?.writeText(JSON.stringify(snap, null, 2));
  }, [snap]);

  return (
    <div
      className={className}
      style={{
        position: "relative",
        minHeight: "100dvh",
        color: "#fff",
        background: "#0a0a0a",
        padding: "16px",
        boxSizing: "border-box",
        ...style,
      }}
    >
      {showReferenceStrips && (
        <>
          {/* Red: where position:fixed; inset:0 actually lands. On iOS PWA
              this lands at the LAYOUT viewport edges (innerHeight/Width),
              not the device edges — that's the whole reason we have lvh. */}
          <div
            style={{
              position: "fixed",
              inset: 0,
              border: "2px solid red",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
          {/* Green: the safe-area rectangle, sized off the LARGEST viewport
              (100lvh / 100lvw) so the bottom edge lands at the real device
              edge minus env-bottom on iOS PWA. The previous version used
              `bottom: env(safe-area-inset-bottom)` — which is measured from
              the LAYOUT viewport (innerHeight), so on devices where iOS
              under-reports env-bottom (HTTP PWA etc.) the rectangle would
              terminate at the wrong place. */}
          <div
            style={{
              position: "fixed",
              top: "env(safe-area-inset-top)",
              left: "env(safe-area-inset-left)",
              width:
                "calc(100lvw - env(safe-area-inset-left) - env(safe-area-inset-right))",
              height:
                "calc(100lvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))",
              border: "2px solid #00ff66",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
          {/* Fuchsia: the lvh-svh home-indicator gap. Anchored with
              `top: 100svh` (== 100lvh − home-indicator-zone) so the strip
              ALWAYS lands on the actual home-indicator pill, even when
              `bottom: 0` would have landed at innerHeight instead. */}
          <div
            style={{
              position: "fixed",
              left: 0,
              top: "100svh",
              width: "100vw",
              height: "calc(100lvh - 100svh)",
              background: "rgba(255, 0, 255, 0.5)",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
          {/* Amber: live expression-under-test height, anchored at top. */}
          {expressionUnderTest && (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                height: expressionUnderTest.css,
                background: "rgba(255, 191, 0, 0.45)",
                pointerEvents: "none",
                zIndex: 1,
              }}
            />
          )}
        </>
      )}

      <div style={{ position: "relative", zIndex: 2, maxWidth: 720, margin: "0 auto" }}>
        <header style={{ marginBottom: 16 }}>
          <h1 style={{ margin: 0, fontSize: 18 }}>
            {title} {version && <span style={{ opacity: 0.5, fontWeight: 400 }}>{version}</span>}
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 11, opacity: 0.5 }}>
            Bundle loaded: {LOADED_AT}
          </p>
          <button
            type="button"
            onClick={copyJson}
            style={{
              marginTop: 8,
              padding: "6px 10px",
              fontSize: 12,
              background: "#222",
              color: "#fff",
              border: "1px solid #444",
              borderRadius: 4,
              cursor: "pointer",
            }}
          >
            Copy snapshot JSON
          </button>
        </header>

        <Section title="Display">
          <Row label="display-mode" value={snap.displayMode} />
          <Row label="isSecureContext" value={String(snap.isSecureContext)} />
          <Row label="orientation" value={snap.orientation} />
          <Row label="userAgent" value={snap.userAgent} />
        </Section>

        <Section title="Window">
          <Row label="innerWidth × innerHeight" value={`${snap.innerWidth} × ${snap.innerHeight}`} />
          <Row label="outerWidth × outerHeight" value={`${snap.outerWidth} × ${snap.outerHeight}`} />
          <Row label="devicePixelRatio" value={fmt(snap.devicePixelRatio, 3)} />
        </Section>

        <Section title="Document">
          <Row label="client (w × h)" value={`${snap.docClientWidth} × ${snap.docClientHeight}`} />
          <Row label="scroll (w × h)" value={`${snap.docScrollWidth} × ${snap.docScrollHeight}`} />
        </Section>

        <Section title="Viewport units (heights)">
          <Row label="100vh" value={fmt(snap.vh100)} />
          <Row label="100dvh" value={fmt(snap.dvh100)} />
          <Row label="100lvh" value={fmt(snap.lvh100)} />
          <Row label="100svh" value={fmt(snap.svh100)} />
          <Row label="100lvh − 100svh (home-indicator zone)" value={fmt(snap.homeIndicatorZone)} />
        </Section>

        <Section title="Viewport units (widths)">
          <Row label="100vw" value={fmt(snap.vw100)} />
          <Row label="100dvw" value={fmt(snap.dvw100)} />
          <Row label="100lvw" value={fmt(snap.lvw100)} />
          <Row label="100svw" value={fmt(snap.svw100)} />
        </Section>

        <Section title="Safe-area insets (env)">
          <Row label="top" value={fmt(snap.insets.top)} />
          <Row label="right" value={fmt(snap.insets.right)} />
          <Row label="bottom" value={fmt(snap.insets.bottom)} />
          <Row label="left" value={fmt(snap.insets.left)} />
        </Section>

        <Section title="position:fixed; inset:0 rect">
          <Row label="top / right / bottom / left" value={`${fmt(snap.fixed.top)} / ${fmt(snap.fixed.right)} / ${fmt(snap.fixed.bottom)} / ${fmt(snap.fixed.left)}`} />
          <Row label="matches innerHeight?" value={String(Math.abs(snap.fixed.bottom - snap.innerHeight) < 0.5 && snap.fixed.top === 0)} />
        </Section>

        {/* Cross-references the four numbers that *could* describe the bottom
            unsafe area so you can see at a glance which one your browser
            is actually reporting (and which ones disagree). The disagreement
            row is the smoking gun for the iOS HTTP-PWA bug where
            env(safe-area-inset-bottom) is silently 0. */}
        <Section title="Bottom unsafe area">
          <Row label="env(safe-area-inset-bottom)" value={fmt(snap.insets.bottom)} />
          <Row label="100lvh − 100svh (home-indicator zone)" value={fmt(snap.homeIndicatorZone)} />
          <Row label="100lvh − 100dvh (UA chrome zone)" value={fmt(Math.max(0, snap.lvh100 - snap.dvh100))} />
          <Row label="100lvh − innerHeight (layout vs device)" value={fmt(Math.max(0, snap.lvh100 - snap.innerHeight))} />
          <Row
            label="recommended bottom inset = max(env, lvh−svh)"
            value={fmt(Math.max(snap.insets.bottom, snap.homeIndicatorZone))}
          />
          <Row
            label="env disagrees with lvh−svh?"
            value={String(Math.abs(snap.insets.bottom - snap.homeIndicatorZone) >= 0.5)}
          />
        </Section>

        {expressionUnderTest && (
          <Section title={`Expression: ${expressionUnderTest.label}`}>
            <Row label="css" value={expressionUnderTest.css} mono />
            <Row label="resolves to (px)" value={expressionPx == null ? "—" : fmt(expressionPx)} />
          </Section>
        )}
      </div>
    </div>
  );
}
