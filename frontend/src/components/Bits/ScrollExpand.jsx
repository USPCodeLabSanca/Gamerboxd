
"use client";

import { useCallback, useEffect, useRef } from "react";

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const ScrollExpand = ({
  src = "",
  mediaType = "image",
  poster = "",
  alt = "",
  title = "",
  scrollHint = "",

  // Configurações da expansão
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  endZoom = 1.0,

  // Configurações do parallax
  parallaxDistance = 15,
  parallaxTextDistance = -10,
  parallaxOpacity = 0.3,

  // Configurações da rolagem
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
}) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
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

    // ==========================================
    // ETAPA 1 — EXPANSÃO
    // ==========================================

    const expansion = clamp(p, 0, 1);
    const e = smoothstep(0, 1, expansion);

    // ==========================================
    // ETAPA 2 — PARALLAX
    // ==========================================

    const parallaxRange =
      Math.max(0, c.holdDistance) /
      Math.max(0.01, c.scrollDistance);

    const parallax =
      parallaxRange > 0
        ? clamp((p - 1) / parallaxRange, 0, 1)
        : 0;

    // Dimensões da área visível
    const w = c.startWidth + (100 - c.startWidth) * e;
    const h = c.startHeight + (100 - c.startHeight) * e;

    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);

    const r =
      c.startRadius + (c.endRadius - c.startRadius) * e;

    frame.style.clipPath =
      `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;

    // Zoom da imagem
    const zoom =
      c.mediaZoom + (c.endZoom - c.mediaZoom) * e;

    // Deslocamento vertical da imagem
    const translateY = c.parallaxDistance * parallax;

    // Zoom adicional para evitar bordas vazias
    // durante o deslocamento vertical
    const safeZoom = Math.max(
      zoom,
      1 + (2 * Math.abs(translateY)) / 100
    );

    media.style.transform =
      `translate3d(0, ${translateY}%, 0) scale(${safeZoom})`;

    // Opacidade da imagem durante o parallax
    media.style.opacity = `${
      1 - (1 - c.parallaxOpacity) * parallax
    }`;

    // Escurecimento da imagem
    if (scrimRef.current) {
      scrimRef.current.style.opacity =
        `${c.overlayScrim * e}`;
    }

    // Desaparecimento do título inicial
    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, expansion);

      titleRef.current.style.opacity = `${1 - out}`;

      titleRef.current.style.transform =
        `translate3d(0, ${-28 * out}px, 0)
         scale(${1 + 0.06 * out})`;
    }

    // Desaparecimento da indicação de scroll
    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, expansion);

      hintRef.current.style.opacity = `${1 - gone}`;

      hintRef.current.style.transform =
        `translate3d(0, ${8 * gone}px, 0)`;
    }

    // Revelação e movimento do conteúdo
    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, expansion);

      const textY = c.parallaxTextDistance * parallax;

      overlayRef.current.style.opacity = `${inn}`;

      overlayRef.current.style.transform =
        `translate3d(
          0,
          calc(${18 * (1 - inn)}px + ${textY}%),
          0
        )`;

      overlayRef.current.style.pointerEvents =
        inn > 0.95 ? "auto" : "none";
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;

    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    // Calcula as dimensões da área de animação
    const measure = () => {
      const c = propsRef.current;

      stageH = c.useWindowScroll
        ? window.innerHeight
        : root.clientHeight;

      if (stageH <= 0) return;

      stage.style.height = `${stageH}px`;

      track.style.height = `${
        stageH *
        (
          1 +
          Math.max(0.01, c.scrollDistance) +
          Math.max(0, c.holdDistance)
        )
      }px`;

      const w = root.clientWidth || stageH;

      stage.style.setProperty(
        "--se-title-size",
        `${clamp(w * 0.075, 20, 84)}px`
      );
    };

    // Calcula o progresso das duas etapas
    const readProgress = () => {
      const c = propsRef.current;

      if (!c.enabled || reduceMotion) return 1;

      const distance = Math.max(0.01, c.scrollDistance);

      const span = stageH * distance;

      if (span <= 0) return 0;

      const maxProgress =
        1 + Math.max(0, c.holdDistance) / distance;

      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;

        return clamp(-top / span, 0, maxProgress);
      }

      return clamp(root.scrollTop / span, 0, maxProgress);
    };

    // Suavização da animação
    const tick = () => {
      const c = propsRef.current;

      const k =
        c.smoothing <= 0
          ? 1
          : 1 - Math.exp(-1 / (60 * c.smoothing));

      current += (target - current) * k;

      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }

      applyProgress(current);

      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;

      running = true;

      if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    // Atualização durante o scroll
    const onScroll = () => {
      target = readProgress();

      if (
        propsRef.current.smoothing <= 0 ||
        reduceMotion
      ) {
        current = target;
        applyProgress(current);
        return;
      }

      kick();
    };

    // Atualização durante o redimensionamento
    const onResize = () => {
      measure();

      target = readProgress();
      current = target;

      applyProgress(current);
    };

    // Inicialização
    measure();

    target = readProgress();
    current = target;

    applyProgress(current);

    const scroller = useWindowScroll ? window : root;

    scroller.addEventListener("scroll", onScroll, {
      passive: true,
    });

    window.addEventListener("resize", onResize);

    const ro = new ResizeObserver(onResize);

    ro.observe(root);

    // Limpeza
    return () => {
      if (raf) cancelAnimationFrame(raf);

      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      ro.disconnect();
    };
  }, [
    applyProgress,
    useWindowScroll,
    scrollDistance,
    holdDistance,
    enabled,
  ]);

  // Imagem ou vídeo
  const media =
    mediaType === "video" ? (
      <video
        ref={mediaRef}
        className="absolute inset-0 w-full h-full object-cover origin-center select-none [will-change:transform,opacity]"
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
        className="absolute inset-0 w-full h-full object-cover origin-center select-none [will-change:transform,opacity]"
        src={src}
        alt={alt}
        draggable={false}
      />
    );

  return (
    <div
      ref={rootRef}
      className={`relative w-full h-full ${
        useWindowScroll
          ? ""
          : "overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      } ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="relative w-full">
        <div
          ref={stageRef}
          className="sticky top-0 w-full overflow-hidden [--se-title-size:4rem]"
        >
          {/* Área de expansão */}
          <div
            ref={frameRef}
            className="absolute inset-0 [clip-path:inset(21%_29%_21%_29%_round_24px)] [will-change:clip-path]"
          >
            {media}

            {/* Gradiente sobre a imagem */}
            <div
              ref={scrimRef}
              className="absolute inset-0 opacity-0 pointer-events-none bg-[linear-gradient(to_top,rgba(0,0,0,0.75),rgba(0,0,0,0.1)_45%,rgba(0,0,0,0.35))]"
            />

            {/* Conteúdo revelado após a expansão */}
            {children ? (
              <div
                ref={overlayRef}
                className="absolute inset-0 flex flex-col items-center justify-center text-center opacity-0 [will-change:opacity,transform]"
              >
                {children}
              </div>
            ) : null}
          </div>

          {/* Título inicial */}
          {title ? (
            <div
              ref={titleRef}
              className="absolute inset-0 flex items-center justify-center m-0 px-[6%] text-center font-bold leading-none tracking-[-0.03em] text-white [font-size:var(--se-title-size)] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] pointer-events-none [will-change:opacity,transform]"
            >
              {title}
            </div>
          ) : null}

          {/* Indicação de rolagem */}
          {scrollHint ? (
            <div
              ref={hintRef}
              className="absolute inset-x-0 bottom-5 text-center text-[0.8125rem] tracking-[0.02em] text-white/55 pointer-events-none [will-change:opacity,transform]"
            >
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ScrollExpand;
