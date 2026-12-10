import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { EASE } from "./primitives";

const WORD = "SOMBRA";
const DURATION = 1750;

export default function Intro({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION);
      setPct(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finish]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  return (
    <motion.div
      className="intro"
      role="dialog"
      aria-label="Abertura do estúdio SOMBRA"
      onClick={finish}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.85, ease: EASE }}
    >
      <header className="intro__top">
        <span className="mono">Estúdio de películas solares</span>
        <button
          type="button"
          className="intro__skip mono"
          onClick={(event) => {
            event.stopPropagation();
            finish();
          }}
        >
          Pular intro
        </button>
      </header>

      <div className="intro__word" aria-label="SOMBRA">
        {WORD.split("").map((letter, index) => (
          <span className="intro__letter" key={`${letter}-${index}`} aria-hidden="true">
            <motion.span
              initial={{ y: "112%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.95, ease: EASE, delay: 0.04 + index * 0.055 }}
            >
              {letter}
            </motion.span>
          </span>
        ))}
      </div>

      <footer className="intro__bottom">
        <div>
          <div className="intro__meta mono">
            <span>São Paulo · BR</span>
            <span>Desde 2014</span>
          </div>
          <div className="intro__bar" aria-hidden="true">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION / 1000, ease: "linear" }}
            />
          </div>
        </div>
        <span className="intro__counter" aria-hidden="true">
          {String(pct).padStart(3, "0")}%
        </span>
      </footer>
    </motion.div>
  );
}
