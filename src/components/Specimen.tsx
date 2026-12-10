import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { FILMS } from "../data/catalog";
import { useSafeReducedMotion } from "../lib/hooks";

const TABS = [FILMS[0], FILMS[2], FILMS[3]];

export default function Specimen() {
  const [index, setIndex] = useState(2);
  const [manual, setManual] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduced = useSafeReducedMotion();
  const paused = manual || hovered || reduced;
  const film = TABS[index];

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % TABS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <aside
      className="specimen"
      aria-label="Amostras de película"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      <motion.span
        key={`leaf-a-${index}`}
        className="specimen__leaf specimen__leaf--a"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, rotate: -6, scale: 0.95 }}
        animate={{ opacity: 1, rotate: -3.6, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.span
        key={`leaf-b-${index}`}
        className="specimen__leaf specimen__leaf--b"
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, rotate: 3, scale: 0.96 }}
        animate={{ opacity: 1, rotate: 2.2, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.04 }}
      />

      <div className="specimen__tabs" role="group" aria-label="Trocar amostra">
        {TABS.map((item, tabIndex) => (
          <button
            type="button"
            key={item.key}
            className="specimen__tab"
            aria-pressed={tabIndex === index}
            onClick={() => {
              setIndex(tabIndex);
              setManual(true);
            }}
          >
            <span>{item.short}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>

      <div
        className="specimen__sample"
        style={{ "--tone": film.tone } as CSSProperties}
      >
        <span className="specimen__sample-meta">
          <span>Amostra {film.short}</span>
          <span>{film.tech}</span>
        </span>
        <span className="specimen__hole" aria-hidden="true" />
        <span className="specimen__vlt">
          {film.tser}
          <small>TSER · calor</small>
        </span>
      </div>

      <div className="specimen__body">
        <div className="specimen__name">
          <span className="specimen__title">{film.name}</span>
          <span className="mono">{film.rank}</span>
        </div>
        <dl className="specimen__stats">
          <div>
            <dt>IR</dt>
            <dd>{film.ir}%</dd>
          </div>
          <div>
            <dt>UV</dt>
            <dd>{film.uv}%</dd>
          </div>
          <div>
            <dt>Garantia</dt>
            <dd>{film.warranty} anos</dd>
          </div>
        </dl>
        <div className="specimen__foot">
          <span className="auto">
            <span className="dot dot--acid" aria-hidden="true" />
            {manual ? "Manual" : paused ? "Em pausa" : "Automático"}
          </span>
          <span>Arraste · 360°</span>
        </div>
      </div>
    </aside>
  );
}
