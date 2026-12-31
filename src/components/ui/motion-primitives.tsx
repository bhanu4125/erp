"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { AnimatedCounter } from "@/components/summary/animated-counter";

export { AnimatedCounter } from "@/components/summary/animated-counter";
export { AnimatedCounter as Counter } from "@/components/summary/animated-counter";

/** Standard page fade/slide transition used by standalone pages. */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

/** Staggered entrance container; wrap children in StaggerItem. */
export function StaggerList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={listVariants} initial="hidden" animate="show" className={className}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

/** Card wrapper with a subtle lift-on-hover micro-interaction. */
export function CardHover({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export { AnimatedCounter as default };
