import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSafeReducedMotion } from "../lib/hooks";

const WORDS: Record<string, string> = {
  problema: "calor",
  peliculas: "luz",
  atelier: "sombra",
  metodo: "ofício",
  garantia: "anos",
  fecho: "sombra",
};

export default function AmbientWord() {
  const [word, setWord] = useState("sombra");
  const reduced = useSafeReducedMotion();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const anchor = window.innerHeight * 0.46;
      let current = "sombra";
      for (const id of Object.keys(WORDS)) {
        const element = document.getElementById(id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= anchor && rect.bottom > anchor) {
          current = WORDS[id];
          break;
        }
      }
      setWord(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="ambient" aria-hidden="true">
      <AnimatePresence mode="wait">
        <motion.span
          key={word}
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 0.05, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -32 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {word}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
