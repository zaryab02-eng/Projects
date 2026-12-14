import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealOnScrollProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  /** Slide in from a side instead of the default fade-up */
  direction?: "up" | "left" | "right";
}

const directionOffsets: Record<
  NonNullable<RevealOnScrollProps["direction"]>,
  { x: number; y: number }
> = {
  up: { x: 0, y: 14 },
  left: { x: -18, y: 0 },
  right: { x: 18, y: 0 },
};

/**
 * Wraps any content in a fade + slide reveal that triggers once, when the
 * element scrolls into the viewport. This is the primary building block
 * for the site's "reveal on scroll" feel — used throughout every section.
 */
export function RevealOnScroll({
  children,
  delay = 0,
  className,
  direction = "up",
}: RevealOnScrollProps) {
  const reduced = useReducedMotion();
  const offset = directionOffsets[direction];

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: reduced ? 0 : 0.55,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
