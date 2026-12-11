import { Suspense, lazy, useState } from "react";
import {
  FILMS,
  PAINTS,
  VLTS,
  VLT_INFO,
  WHATSAPP,
  type FilmKey,
  type PaintKey,
  type Vlt,
} from "../data/catalog";
import { useNearViewport } from "../lib/hooks";
import { Arrow, Ticks } from "./primitives";

const CarStage = lazy(() => import("../three/CarStage"));

const DEFAULTS = {
  film: "ceramic" as FilmKey,
  front: 70 as Vlt,
  side: 35 as Vlt,
  rear: 35 as Vlt,
  paint: "grafite" as PaintKey,
};

export default function Atelier() {
  const [filmKey, setFilmKey] = useState<FilmKey>(DEFAULTS.film);
  const [frontVlt, setFrontVlt] = useState<Vlt>(DEFAULTS.front);
  const [sideVlt, setSideVlt] = useState<Vlt>(DEFAULTS.side);
  const [rearVlt, setRearVlt] = useState<Vlt>(DEFAULTS.rear);
  const [paintKey, setPaintKey] = useState<PaintKey>(DEFAULTS.paint);
  const [compare, setCompare] = useState(true);

  const { ref: stageRef, near } = useNearViewport<HTMLDivElement>("720px 0px");

  const film = FILMS.find((item) => item.key === filmKey) ?? FILMS[3];
  const paint = PAINTS.find((item) => item.key === paintKey) ?? PAINTS[0];

  const frontLegal = frontVlt === 70;
  const sideLegal = sideVlt >= 35;
  const rearLegal = rearVlt >= 35;

  const message = `Ol?, SOMBRA. Quero um or?amento: pel?cula ${film.name}, para-brisa ${VLT_INFO[frontVlt].g} (${frontVlt}%), laterais ${VLT_INFO[sideVlt].g} (${sideVlt}%), traseiro ${VLT_INFO[rearVlt].g} (${rearVlt}%), pintura ${paint.name}.`;
  const waHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  const reset = () => {
    setFilmKey(DEFAULTS.film);
    setFrontVlt(DEFAULTS.front);
    setSideVlt(DEFAULTS.side);
    setRearVlt(DEFAULTS.rear);
    setPaintKey(DEFAULTS.paint);
    setCompare(true);
  };

  return (
    <section className="section" id="atelier">
      <div className="container">
        <header className="atelier__head">
          <div className="section__label mono">
            <span className="num">03</span>
            <span>Ateli?</span>
          </div>
          <h2>
            Veja antes
            <br />
            <em>de colar.</em>
          </h2>
          <p>
            Pel?cula, transmit?ncia e pintura. Ajuste ? vontade: o carro atualiza
            em tempo real. Depois ? s? fechar no WhatsApp.
          </p>
        </header>

        <div className="atelier__frame">
          <div className="atelier__grid">
            <div className="atelier__stage" ref={stageRef}>
              <Ticks />
              <div className="atelier__stage-top">
                <span className="atelier__badge">
                  <span className="dot" aria-hidden="true" />
                  Ao vivo ? 3D
                </span>
                <span className="atelier__badge">Arraste para girar</span>
              </div>

              {near ? (
                <Suspense
                  fallback={
                    <div className="stage-loading">
                      <span>Montando o est?dio</span>
                    </div>
                  }
                >
                  <CarStage
                    className="stage-canvas"
                    body="suv"
                    film={film}
                    frontVlt={frontVlt}
                    sideVlt={sideVlt}
                    rearVlt={rearVlt}
                    paint={paint.hex}
                    tinted={!compare}
                  />
                </Suspense>
              ) : (
                <div className="stage-loading">
                  <span>Montando o est?dio</span>
                </div>
              )}

              <dl className="atelier__readout" aria-label="Configura??o atual">
                <div>
                  <dt>Pel?cula</dt>
                  <dd>{film.short}</dd>
                </div>
                <div>
                  <dt>Para-brisa</dt>
                  <dd>{VLT_INFO[frontVlt].g}</dd>
                </div>
                <div>
                  <dt>Laterais</dt>
                  <dd>{VLT_INFO[sideVlt].g}</dd>
                </div>
                <div>
                  <dt>Traseiro</dt>
                  <dd>{VLT_INFO[rearVlt].g}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="compare"
                aria-pressed={!compare}
                onClick={() => setCompare((value) => !value)}
              >
                <span className="compare__switch" aria-hidden="true" />
                {compare ? "Aplicar pel?cula" : "Sem pel?cula"}
              </button>
            </div>

            <aside className="atelier__controls" aria-label="Configurador de pel?cula">
              <div className="cfg-head">
                <span className="mono">Configurador / 01</span>
                <button type="button" className="cfg-reset" onClick={reset}>
                  Resetar
                </button>
              </div>

              <div className="cfg-scroll">
                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">01 / Pel?cula</span>
                    <span>IR {film.ir}% ? TSER {film.tser}%</span>
                  </div>
                  <div className="films-pick">
                    {FILMS.map((item) => (
                      <button
                        type="button"
                        key={item.key}
                        className="film-pick"
                        aria-pressed={item.key === filmKey}
                        onClick={() => {
                          setFilmKey(item.key);
                          setCompare(false);
                        }}
                      >
                        <span className="film-pick__name">
                          <i
                            className="film-pick__dot"
                            style={{ background: item.tone }}
                            aria-hidden="true"
                          />
                          {item.name}
                        </span>
                        <span className="film-pick__ir">IR {item.ir}%</span>
                        <span className="film-pick__tick" aria-hidden="true">
                          ?
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">02 / Transmit?ncia</span>
                    <span>VLT ? escala G</span>
                  </div>
                  <div className="vlt-rows">
                    <div className="vlt-row">
                      <div className="vlt-row__label">
                        <span>Para-brisa</span>
                        <b>{VLT_INFO[frontVlt].g} ? {frontVlt}%</b>
                      </div>
                      <div className="seg seg--vlt">
                        {VLTS.map((vlt) => (
                          <button
                            type="button"
                            key={vlt}
                            className="seg-btn seg-btn--vlt"
                            aria-pressed={vlt === frontVlt}
                            title={VLT_INFO[vlt].note}
                            onClick={() => {
                              setFrontVlt(vlt);
                              setCompare(false);
                            }}
                          >
                            <strong>{VLT_INFO[vlt].g}</strong>
                            <span className="mini" aria-hidden="true">
                              <i style={{ transform: `scaleX(${vlt / 100})` }} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="vlt-row">
                      <div className="vlt-row__label">
                        <span>Vidros laterais</span>
                        <b>{VLT_INFO[sideVlt].g} ? {sideVlt}%</b>
                      </div>
                      <div className="seg seg--vlt">
                        {VLTS.map((vlt) => (
                          <button
                            type="button"
                            key={vlt}
                            className="seg-btn seg-btn--vlt"
                            aria-pressed={vlt === sideVlt}
                            title={VLT_INFO[vlt].note}
                            onClick={() => {
                              setSideVlt(vlt);
                              setCompare(false);
                            }}
                          >
                            <strong>{VLT_INFO[vlt].g}</strong>
                            <span className="mini" aria-hidden="true">
                              <i style={{ transform: `scaleX(${vlt / 100})` }} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="vlt-row">
                      <div className="vlt-row__label">
                        <span>Vidro traseiro</span>
                        <b>{VLT_INFO[rearVlt].g} ? {rearVlt}%</b>
                      </div>
                      <div className="seg seg--vlt">
                        {VLTS.map((vlt) => (
                          <button
                            type="button"
                            key={vlt}
                            className="seg-btn seg-btn--vlt"
                            aria-pressed={vlt === rearVlt}
                            title={VLT_INFO[vlt].note}
                            onClick={() => {
                              setRearVlt(vlt);
                              setCompare(false);
                            }}
                          >
                            <strong>{VLT_INFO[vlt].g}</strong>
                            <span className="mini" aria-hidden="true">
                              <i style={{ transform: `scaleX(${vlt / 100})` }} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`cfg-compliance${frontLegal ? "" : " cfg-compliance--warn"}`}
                    style={{ marginTop: 10 }}
                  >
                    <span className="dot" aria-hidden="true" />
                    <span>
                      {frontLegal
                        ? "Para-brisa legal ? m?nimo de 70% de VLT (CONTRAN 960/2022)."
                        : "Para-brisa fora da norma ? o m?nimo legal ? G70 (70% de VLT)."}
                    </span>
                  </div>
                  <div
                    className={`cfg-compliance${sideLegal ? "" : " cfg-compliance--warn"}`}
                    style={{ marginTop: 5 }}
                  >
                    <span className="dot" aria-hidden="true" />
                    <span>
                      {sideLegal
                        ? "Laterais dentro da refer?ncia comum ? G35 ou mais claro."
                        : "Laterais muito escuras ? confira a legisla??o para sua regi?o."}
                    </span>
                  </div>
                  <div
                    className={`cfg-compliance${rearLegal ? "" : " cfg-compliance--warn"}`}
                    style={{ marginTop: 5 }}
                  >
                    <span className="dot" aria-hidden="true" />
                    <span>
                      {rearLegal
                        ? "Traseiro legal ? m?nimo de 28% de VLT quando h? retrovisores externos."
                        : "Traseiro fora da norma ? use G35 ou mais claro (m?nimo 28%)."}
                    </span>
                  </div>
                </div>

                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">03 / Pintura</span>
                    <span>{paint.name}</span>
                  </div>
                  <div className="paint-row">
                    {PAINTS.map((item) => (
                      <button
                        type="button"
                        key={item.key}
                        className="paint-btn"
                        aria-pressed={item.key === paintKey}
                        onClick={() => setPaintKey(item.key)}
                      >
                        <i style={{ background: item.hex }} aria-hidden="true" />
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="cfg-foot">
                <a
                  className="btn btn--primary btn--block"
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  Fechar no WhatsApp <Arrow />
                </a>
                <p className="cfg-disclaimer">
                  Configura??o enviada para or?amento no WhatsApp. Valores e disponibilidade
                  confirmados ap?s diagn?stico e medi??o dos vidros.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
