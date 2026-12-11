import { Suspense, lazy, useMemo, useState } from "react";
import {
  BODIES,
  FILMS,
  PAINTS,
  VLTS,
  VLT_INFO,
  WHATSAPP,
  estimatePrice,
  formatBRL,
  type BodyKey,
  type FilmKey,
  type PaintKey,
  type Vlt,
} from "../data/catalog";
import { useNearViewport } from "../lib/hooks";
import { Arrow, Ticks } from "./primitives";

const CarStage = lazy(() => import("../three/CarStage"));

const DEFAULTS = {
  body: "sedan" as BodyKey,
  film: "ceramic" as FilmKey,
  front: 70 as Vlt,
  rear: 35 as Vlt,
  paint: "grafite" as PaintKey,
};

export default function Atelier() {
  const [bodyKey, setBodyKey] = useState<BodyKey>(DEFAULTS.body);
  const [filmKey, setFilmKey] = useState<FilmKey>(DEFAULTS.film);
  const [frontVlt, setFrontVlt] = useState<Vlt>(DEFAULTS.front);
  const [rearVlt, setRearVlt] = useState<Vlt>(DEFAULTS.rear);
  const [paintKey, setPaintKey] = useState<PaintKey>(DEFAULTS.paint);
  const [compare, setCompare] = useState(true);

  const { ref: stageRef, near } = useNearViewport<HTMLDivElement>("720px 0px");

  const body = BODIES.find((item) => item.key === bodyKey) ?? BODIES[0];
  const film = FILMS.find((item) => item.key === filmKey) ?? FILMS[3];
  const paint = PAINTS.find((item) => item.key === paintKey) ?? PAINTS[0];
  const price = useMemo(() => estimatePrice(film, body), [film, body]);

  const frontLegal = frontVlt === 70;
  const rearLegal = rearVlt >= 35;

  const message = `Olá, SOMBRA. Quero um orçamento: ${body.name}, película ${film.name}, dianteiro ${VLT_INFO[frontVlt].g} (${frontVlt}%) e traseiro ${VLT_INFO[rearVlt].g} (${rearVlt}%), pintura ${paint.name}.`;
  const waHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

  const reset = () => {
    setBodyKey(DEFAULTS.body);
    setFilmKey(DEFAULTS.film);
    setFrontVlt(DEFAULTS.front);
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
            <span>Ateliê</span>
          </div>
          <h2>
            Veja antes
            <br />
            <em>de colar.</em>
          </h2>
          <p>
            Corpo, película, transmitância e pintura. Ajuste à vontade: o carro atualiza
            em tempo real e o preço acompanha. Depois é só fechar no WhatsApp.
          </p>
        </header>

        <div className="atelier__frame">
          <div className="atelier__grid">
            <div className="atelier__stage" ref={stageRef}>
              <Ticks />
              <div className="atelier__stage-top">
                <span className="atelier__badge">
                  <span className="dot" aria-hidden="true" />
                  Ao vivo · 3D
                </span>
                <span className="atelier__badge">Arraste para girar</span>
              </div>

              {near ? (
                <Suspense
                  fallback={
                    <div className="stage-loading">
                      <span>Montando o estúdio</span>
                    </div>
                  }
                >
                  <CarStage
                    className="stage-canvas"
                    body={bodyKey}
                    film={film}
                    frontVlt={frontVlt}
                    rearVlt={rearVlt}
                    paint={paint.hex}
                    tinted={!compare}
                  />
                </Suspense>
              ) : (
                <div className="stage-loading">
                  <span>Montando o estúdio</span>
                </div>
              )}

              <dl className="atelier__readout" aria-label="Configuração atual">
                <div>
                  <dt>Corpo</dt>
                  <dd>{body.name}</dd>
                </div>
                <div>
                  <dt>Película</dt>
                  <dd>{film.short}</dd>
                </div>
                <div>
                  <dt>Dianteiro</dt>
                  <dd>{VLT_INFO[frontVlt].g}</dd>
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

            <aside className="atelier__controls" aria-label="Configurador de película">
              <div className="cfg-head">
                <span className="mono">Configurador / 01</span>
                <button type="button" className="cfg-reset" onClick={reset}>
                  Resetar
                </button>
              </div>

              <div className="cfg-scroll">
                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">01 / Carroceria</span>
                    <span>{body.example}</span>
                  </div>
                  <div className="seg">
                    {BODIES.map((item) => (
                      <button
                        type="button"
                        key={item.key}
                        className="seg-btn"
                        aria-pressed={item.key === bodyKey}
                        onClick={() => setBodyKey(item.key)}
                      >
                        <strong>{item.name}</strong>
                        <span>{item.example}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">02 / Película</span>
                    <span>IR {film.ir}% · TSER {film.tser}%</span>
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
                          ✓
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">03 / Transmitância</span>
                    <span>VLT · escala G</span>
                  </div>
                  <div className="vlt-rows">
                    <div className="vlt-row">
                      <div className="vlt-row__label">
                        <span>Dianteiro + para-brisa</span>
                        <b>{VLT_INFO[frontVlt].g} · {frontVlt}%</b>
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
                        <span>Traseiro + vidro traseiro</span>
                        <b>{VLT_INFO[rearVlt].g} · {rearVlt}%</b>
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
                        ? "Dianteira legal · mínimo de 70% de VLT (CONTRAN 960/2022)."
                        : "Dianteira fora da norma · o mínimo legal é G70 (70% de VLT)."}
                    </span>
                  </div>
                  <div
                    className={`cfg-compliance${rearLegal ? "" : " cfg-compliance--warn"}`}
                    style={{ marginTop: 5 }}
                  >
                    <span className="dot" aria-hidden="true" />
                    <span>
                      {rearLegal
                        ? "Traseira legal · mínimo de 28% de VLT quando há retrovisores externos."
                        : "Traseira fora da norma · use G35 ou mais claro (mínimo 28%)."}
                    </span>
                  </div>
                </div>

                <div className="cfg-group">
                  <div className="cfg-group__head">
                    <span className="mono">04 / Pintura</span>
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
                <div className="cfg-price">
                  <div className="cfg-price__label">
                    Estimativa
                    <br />
                    instalação inclusa
                  </div>
                  <div className="cfg-price__value">
                    {formatBRL(price)}
                    <small>à vista · 6x sem juros</small>
                  </div>
                </div>
                <a
                  className="btn btn--primary btn--block"
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                >
                  Fechar no WhatsApp <Arrow />
                </a>
                <p className="cfg-disclaimer">
                  Valor de referência para {body.name.toLowerCase()} em {film.name.toLowerCase()}.
                  Confirmado após diagnóstico e medição dos vidros.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
