import { useState, type CSSProperties } from "react";
import { FILMS, VLT_INFO, VLTS, type Film } from "../data/catalog";
import { Arrow, Ticks } from "./primitives";

const HEAD = [
  { label: "Nº", cls: "index" },
  { label: "Película", cls: "name" },
  { label: "Tecnologia", cls: "tech" },
  { label: "IR", cls: "ir" },
  { label: "UV", cls: "uv" },
  { label: "TSER", cls: "tser" },
  { label: "Garantia", cls: "warranty" },
  { label: "", cls: "arrow" },
];

export default function Films() {
  const [selected, setSelected] = useState(3);
  const film: Film = FILMS[selected];

  return (
    <section className="section" id="peliculas">
      <div className="container">
        <header className="section__head">
          <div className="section__label mono">
            <span className="num">02</span>
            <span>Películas</span>
          </div>
          <h2 className="section__title">
            Quatro tecnologias.
            <br />
            <em>Uma curva de luz.</em>
          </h2>
        </header>

        <div className="films__layout">
          <div>
            <div className="films__head mono" aria-hidden="true">
              {HEAD.map((column) => (
                <span key={column.cls} className={column.cls}>
                  {column.label}
                </span>
              ))}
            </div>

            <div className="films__table" role="group" aria-label="Tecnologias de película">
              {FILMS.map((item, index) => (
                <button
                  type="button"
                  key={item.key}
                  className="film-row"
                  aria-pressed={index === selected}
                  onClick={() => setSelected(index)}
                >
                  <span className="film-row__index mono">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="film-row__name">
                    {item.name}
                    {item.key === "ceramic" && <span className="key">Recomendada</span>}
                  </span>
                  <span className="film-row__tech">{item.tech}</span>
                  <span className="film-row__stat">
                    <span>IR</span>
                    {item.ir}%
                  </span>
                  <span className="film-row__stat film-row__stat--uv">
                    <span>UV</span>
                    {item.uv}%
                  </span>
                  <span className="film-row__stat film-row__stat--tser">
                    <span>TSER</span>
                    {item.tser}%
                  </span>
                  <span className="film-row__stat film-row__stat--warranty">
                    <span>Garantia</span>
                    {item.warranty} anos
                  </span>
                  <span className="film-row__arrow">
                    <Arrow />
                  </span>
                </button>
              ))}
            </div>

            <p className="films__note">
              <span className="dot" aria-hidden="true" />
              IR: rejeição de infravermelho próximo · UV: bloqueio ultravioleta · TSER:
              rejeição solar total. Nenhuma película da casa usa metálico ou espelhado.
            </p>
          </div>

          <aside className="film-panel" aria-label={`Detalhe de ${film.name}`}>
            <Ticks />
            <div className="film-panel__top">
              <span className="mono">Amostra / {film.short}</span>
              <span className="mono">{film.rank}</span>
            </div>

            <div
              className="film-panel__sample"
              style={{ "--tone": film.tone } as CSSProperties}
            >
              <span className="film-panel__sample-label">
                <span>{film.name}</span>
                <span>G35 · 35% VLT</span>
              </span>
              <span className="film-panel__sample-vlt">
                {film.ir}
                <small>IR rejection</small>
              </span>
            </div>

            <div className="film-panel__body">
              <h3 className="film-panel__name">
                {film.name}
                <span className="mono">{film.short}</span>
              </h3>
              <p className="film-panel__blurb">{film.blurb}</p>

              <dl className="film-panel__stats">
                <div>
                  <dt>IR</dt>
                  <dd>{film.ir}%</dd>
                </div>
                <div>
                  <dt>UV</dt>
                  <dd>{film.uv}%</dd>
                </div>
                <div>
                  <dt>TSER</dt>
                  <dd>{film.tser}%</dd>
                </div>
                <div>
                  <dt>Garantia</dt>
                  <dd>{film.warranty}a</dd>
                </div>
              </dl>

              <div className="film-panel__best">
                <span className="dot dot--acid" aria-hidden="true" />
                <span>
                  <b>Melhor para</b> {film.best}
                </span>
              </div>
            </div>
          </aside>
        </div>

        <div className="vlt-legend">
          <div className="vlt-legend__head">
            <strong>Escala G — transmitância visível</strong>
            <span className="mono">Quanto menor o G, menos luz passa</span>
          </div>
          <div className="vlt-scale">
            {VLTS.map((vlt) => (
              <div className="vlt-cell" key={vlt}>
                <div className="vlt-cell__bar" aria-hidden="true">
                  <span />
                </div>
                <span className="vlt-cell__g">
                  {VLT_INFO[vlt].g} · {vlt}%
                </span>
                <span className="vlt-cell__note">{VLT_INFO[vlt].note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
