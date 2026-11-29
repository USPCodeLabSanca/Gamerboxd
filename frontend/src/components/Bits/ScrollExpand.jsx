"use client";

import { useCallback, useEffect, useRef } from "react";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

export default function ScrollExpand({
  src = "",
  mediaType = "image",
  poster = "",
  alt = "",
  title = "",
  scrollHint = "",
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  endZoom = 1,
  parallaxDistance = 15,
  parallaxTextDistance = -10,
  parallaxOpacity = 0.3,
  foreground = null,
  foregroundDistance = 35,
  foregroundHorizontal = 0,
  foregroundZoom = 1.2,
  foregroundOpacity = 1,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  useWindowScroll = false,
  enabled = true,
  children,
  className = "",
  style,
  ...rest
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const foregroundRef = useRef(null);
  const titleRef = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);

  const propsRef = useRef({});
  propsRef.current = {
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    endZoom,
    parallaxDistance,
    parallaxTextDistance,
    parallaxOpacity,
    foregroundDistance,
    foregroundHorizontal,
    foregroundZoom,
    foregroundOpacity,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
  };

  const applyProgress = useCallback((p) => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const c = propsRef.current;

    // Etapa 1: expansão; etapa 2: parallax.
    const expansion = clamp(p, 0, 1);
    const e = smoothstep(0, 1, expansion);
    const range =
      Math.max(0, c.holdDistance) / Math.max(0.01, c.scrollDistance);
    const parallax = range > 0 ? clamp((p - 1) / range, 0, 1) : 0;

    const w = c.startWidth + (100 - c.startWidth) * e;
    const h = c.startHeight + (100 - c.startHeight) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = c.startRadius + (c.endRadius - c.startRadius) * e;
    frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;

    // Fundo: zoom adaptativo para evitar bordas vazias.
    const zoom = c.mediaZoom + (c.endZoom - c.mediaZoom) * e;
    const translateY = c.parallaxDistance * parallax;
    const safeZoom = Math.max(zoom, 1 + (2 * Math.abs(translateY)) / 100);
    media.style.transform = `translate3d(0, ${translateY}%, 0) scale(${safeZoom})`;
    media.style.opacity = `${1 - (1 - c.parallaxOpacity) * parallax}`;

    // Primeiro plano: revelação durante a expansão e movimento independente.
    if (foregroundRef.current) {
      const fgY = c.foregroundDistance * parallax;
      const fgX = c.foregroundHorizontal * parallax;
      foregroundRef.current.style.transform = `translate3d(${fgX}%, ${fgY}%, 0) scale(${c.foregroundZoom})`;
      foregroundRef.current.style.opacity = `${c.foregroundOpacity * smoothstep(0.4, 1, expansion)}`;
    }

    if (scrimRef.current) {
      scrimRef.current.style.opacity = `${c.overlayScrim * e}`;
    }
    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, expansion);
      titleRef.current.style.opacity = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`;
    }
    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, expansion);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`;
    }
    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, expansion);
      const textY = c.parallaxTextDistance * parallax;
      overlayRef.current.style.opacity = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, calc(${18 * (1 - inn)}px + ${textY}%), 0)`;
      overlayRef.current.style.pointerEvents = inn > 0.95 ? "auto" : "none";
      overlayRef.current.inert = inn <= 0.95;
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let lastTime = 0;

    const measure = () => {
      const c = propsRef.current;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      const animate = c.enabled && !motionPreference.matches;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (animate ? 1 + Math.max(0.01, c.scrollDistance) + Math.max(0, c.holdDistance) : 1)}px`;
      stage.style.setProperty(
        "--se-title-size",
        `${clamp((root.clientWidth || stageH) * 0.075, 20, 84)}px`,
      );
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled || motionPreference.matches) return 1;
      const distance = Math.max(0.01, c.scrollDistance);
      const span = stageH * distance;
      if (span <= 0) return 0;
      const maxProgress = 1 + Math.max(0, c.holdDistance) / distance;
      const offset = c.useWindowScroll
        ? -track.getBoundingClientRect().top
        : root.scrollTop;
      return clamp(offset / span, 0, maxProgress);
    };

    const tick = (now) => {
      raf = 0;
      const c = propsRef.current;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-dt / c.smoothing);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) current = target;
      applyProgress(current);
      if (current !== target) raf = requestAnimationFrame(tick);
      else lastTime = 0;
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
    };

    const onScroll = () => {
      target = readProgress();
      if (
        propsRef.current.smoothing <= 0 ||
        motionPreference.matches ||
        !propsRef.current.enabled
      ) {
        stop();
        current = target;
        applyProgress(current);
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      stop();
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    onResize();
    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    motionPreference.addEventListener?.("change", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      stop();
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motionPreference.removeEventListener?.("change", onResize);
      ro.disconnect();
    };
  }, [
    applyProgress,
    useWindowScroll,
    scrollDistance,
    holdDistance,
    enabled,
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    endZoom,
    parallaxDistance,
    parallaxTextDistance,
    parallaxOpacity,
    foreground,
    foregroundDistance,
    foregroundHorizontal,
    foregroundZoom,
    foregroundOpacity,
    overlayScrim,
    smoothing,
    src,
    mediaType,
  ]);

  const mediaClass =
    "absolute inset-0 w-full h-full object-cover origin-center select-none pointer-events-none [will-change:transform,opacity]";

  return (
    <div
      ref={rootRef}
      className={`relative w-full ${useWindowScroll ? "" : "h-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="relative w-full">
        <div
          ref={stageRef}
          className="sticky top-0 w-full overflow-hidden [--se-title-size:4rem]"
        >
          <div
            ref={frameRef}
            className="absolute inset-0 isolate overflow-hidden [will-change:clip-path]"
            style={{
              clipPath: `inset(${(100 - startHeight) / 2}% ${(100 - startWidth) / 2}% round ${startRadius}px)`,
            }}
          >
            {mediaType === "video" ? (
              <video
                ref={mediaRef}
                className={mediaClass}
                src={src}
                poster={poster}
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                ref={mediaRef}
                className={mediaClass}
                src={src}
                alt={alt}
                draggable={false}
              />
            )}

            <div
              ref={scrimRef}
              className="absolute inset-0 opacity-0 pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.75),rgba(0,0,0,0.1)_45%,rgba(0,0,0,0.35))]"
            />

            {children && (
              <div
                ref={overlayRef}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center opacity-0 pointer-events-none [will-change:opacity,transform]"
              >
                {children}
              </div>
            )}

            {/* PNG transparente em primeiro plano, recortado pelo frame. */}
            {foreground && (
              <img
                ref={foregroundRef}
                src={foreground}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="absolute inset-0 z-20 w-full h-full object-cover origin-center pointer-events-none select-none opacity-0 [will-change:transform,opacity]"
              />
            )}
          </div>

          {title && (
            <div
              ref={titleRef}
              className="absolute inset-0 flex items-center justify-center m-0 px-[6%] text-center font-bold leading-none tracking-[-0.03em] text-white [font-size:var(--se-title-size)] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] pointer-events-none [will-change:opacity,transform]"
            >
              {title}
            </div>
          )}
          {scrollHint && (
            <div
              ref={hintRef}
              className="absolute inset-x-0 bottom-5 text-center text-[0.8125rem] tracking-[0.02em] text-white/55 pointer-events-none [will-change:opacity,transform]"
            >
              {scrollHint}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
