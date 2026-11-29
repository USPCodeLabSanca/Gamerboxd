import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

export default function ParallaxSection({
  background,
  foreground = null,
  backgroundPosition = "center",
  speed = 15,
  foregroundSpeed = 25,
  foregroundHorizontal = 0,
  zoom = 1.3,
  darkness = 0.3,
  fadeSize = "25vh",
  className = "",
  children,
  id,
}) {
  const sectionRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Movimento do fundo
  const backgroundY = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${speed}%`, `${speed}%`],
  );

  // Movimento vertical da camada frontal
  const foregroundY = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${foregroundSpeed}%`, `${foregroundSpeed}%`],
  );

  // Movimento horizontal da camada frontal
  const foregroundX = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", `${foregroundHorizontal}%`],
  );

  // Garante espaço suficiente para o movimento
  const safeZoom = Math.max(zoom, 1 + (2 * Math.abs(speed)) / 100);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative isolate min-h-screen bg-cinza overflow-hidden ${className}`}
    >
      {/* Imagem de fundo */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          y: reducedMotion ? 0 : backgroundY,
          scale: reducedMotion ? 1 : safeZoom,
          backgroundImage: `url("${background}")`,
          backgroundPosition,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Escurecimento */}
      <div
        className="absolute inset-0 bg-black z-10 pointer-events-none"
        style={{ opacity: darkness }}
      />

      {/* Conteúdo da seção */}
      <div className="relative z-20 min-h-screen flex flex-col items-center justify-center py-32">
        {children}
      </div>

      {/* Camada frontal opcional */}
      {foreground && (
        <motion.img
          src={foreground}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover z-30 pointer-events-none"
          style={{
            y: reducedMotion ? 0 : foregroundY,
            x: reducedMotion ? 0 : foregroundX,
          }}
        />
      )}

      {/* Transição cinza superior */}
      <div
        className="absolute top-0 inset-x-0 bg-linear-to-b from-cinza to-transparent z-40 pointer-events-none"
        style={{ height: fadeSize }}
      />

      {/* Transição cinza inferior */}
      <div
        className="absolute bottom-0 inset-x-0 bg-linear-to-t from-cinza to-transparent z-40 pointer-events-none"
        style={{ height: fadeSize }}
      />
    </section>
  );
}
