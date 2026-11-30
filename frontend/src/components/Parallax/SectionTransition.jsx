import { motion } from "framer-motion";

export default function SectionTransition({
  title,
  subtitle,
  children,
  className = "",
}) {
  return (
    <section
      className={`relative bg-cinza min-h-[40vh] flex flex-col items-center justify-center px-6 py-24 ${className}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{
          duration: 0.8,
          ease: "easeOut",
        }}
        className="flex flex-col items-center text-center max-w-5xl"
      >
        {title && (
          <h2 className="text-white font-bold text-3xl md:text-5xl lg:text-6xl">
            {title}
          </h2>
        )}

        {subtitle && (
          <p className="text-gray-400 text-lg md:text-xl mt-6 max-w-3xl">
            {subtitle}
          </p>
        )}

        {children}
      </motion.div>
    </section>
  );
}
