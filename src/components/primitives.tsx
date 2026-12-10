import { type ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { useSafeReducedMotion } from "../lib/hooks";

export const EASE = [0.16, 1, 0.3, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE },
  },
};

export function Reveal({
  children,
  delay = 0,
  className,
  y = 26,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const reduced = useSafeReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? undefined : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function MaskLine({
  children,
  delay = 0,
  active = true,
  className,
}: {
  children: ReactNode;
  delay?: number;
  active?: boolean;
  className?: string;
}) {
  const reduced = useSafeReducedMotion();
  return (
    <span className={`mask-line ${className ?? ""}`}>
      <motion.span
        className="mask-line__inner"
        initial={reduced ? false : { y: "115%" }}
        animate={active || reduced ? { y: "0%" } : undefined}
        transition={{ duration: 1.05, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Ticks() {
  return (
    <span className="ticks" aria-hidden="true">
      <i className="ticks__tl" />
      <i className="ticks__tr" />
      <i className="ticks__bl" />
      <i className="ticks__br" />
    </span>
  );
}

export function Arrow({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M2.6 9.4 9.4 2.6M9.4 2.6H4.2M9.4 2.6v5.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="m1.8 5.2 2.1 2.1 4.3-4.6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

