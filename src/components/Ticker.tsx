import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useSafeReducedMotion } from "../lib/hooks";

const ITEMS = [
  "Vidro não é sombra",
  "CONTRAN 960/2022",
  "10 anos de garantia",
  "Nano cerâmica",
  "Sem metal",
  "99,9% UV",
  "São Paulo · BR",
  "Ateliê aberto",
];

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="ticker__group" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <span className="ticker__item" key={item}>
          <span className="dot" aria-hidden="true" />
          {item}
        </span>
      ))}
    </div>
  );
}

export default function Ticker() {
  const reduced = useSafeReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { stiffness: 170, damping: 42, mass: 0.5 });
  const skewX = useTransform(smooth, [-2600, 0, 2600], [-3.4, 0, 3.4], { clamp: true });

  return (
    <div className="ticker" aria-label="Credenciais do estúdio">
      <motion.div className="ticker__skew" style={{ skewX: reduced ? 0 : skewX }}>
        <div className="ticker__track">
          <Group />
          <Group hidden />
        </div>
      </motion.div>
    </div>
  );
}
