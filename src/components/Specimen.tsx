import { useEffect, useState, type CSSProperties } from "react";
import { FILMS } from "../data/catalog";
import { useSafeReducedMotion } from "../lib/hooks";

const TABS = [FILMS[0], FILMS[2], FILMS[3]];

export default function Specimen() {
  const [active, setActive] = useState(2);
  const [manual, setManual] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduced = useSafeReducedMotion();
  const paused = manual || hovered || reduced;

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % TABS.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <aside
      className="specimen-deck"
      aria-label="Amostras de película"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      {TABS.map((film, i) => {
        const isActive = i === active;
        return (
          <article
            key={film.key}
            className={`specimen-card${isActive ? " is-active" : ""}`}
            style={{ "--tone": film.tone, "--i": i } as CSSProperties}
          >
            <button
              type="button"
              className="specimen-card__hit"
              aria-pressed={isActive}
              aria-label={`Selecionar ${film.name}`}
              onClick={() => {
                setActive(i);
                setManual(true);
              }}
            />
            <div className="specimen__tabs specimen__tabs--single" aria-hidden="true">
              <span className="specimen__tab specimen__tab--static">
                <span>{film.short}</span>
                <span>{film.name}</span>
              </span>
            </div>

            <div className="specimen__sample">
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
          </article>
        );
      })}
    </aside>
  );
}
