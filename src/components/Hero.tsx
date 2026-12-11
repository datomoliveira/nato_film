import { Suspense, lazy } from "react";
import { FILMS } from "../data/catalog";
import { Arrow, MaskLine, Ticks } from "./primitives";
import Specimen from "./Specimen";

const CarStage = lazy(() => import("../three/CarStage"));

const HERO_CAR = {
  body: "suv" as const,
  film: FILMS[3],
  frontVlt: 70,
  sideVlt: 35,
  rearVlt: 35,
  paint: "#24261f",
};

export default function Hero({ ready }: { ready: boolean }) {
  return (
    <section className="hero" id="top">
      <div className="container">
        <div className="hero__grid">
          <div className="hero__copy">
            <div className="hero__eyebrow mono">
              <span className="rule" aria-hidden="true" />
              São Paulo · Estúdio de películas solares
            </div>

            <h1 className="hero__title">
              <MaskLine>O sol bate.</MaskLine>
              <MaskLine delay={0.14}>
                A sombra <span className="mark">é sua.</span>
              </MaskLine>
            </h1>

            <div className="hero__foot">
              <p className="hero__sub">
                Quatro tecnologias de película, uma curva de luz. Escolha o quanto de sol
                entra no seu carro, veja em 3D e saia com <strong>10 anos de garantia</strong>{" "}
                — dentro da norma, sem metálico, sem achismo.
              </p>

              <div className="hero__actions">
                <a className="btn btn--primary" href="#atelier">
                  Configurar película <Arrow />
                </a>
                <a className="btn btn--ghost" href="#peliculas">
                  Ver tecnologias
                </a>
              </div>

              <div className="hero__meta">
                <span className="mono">
                  <span className="dot" aria-hidden="true" /> 10 anos de garantia
                </span>
                <span className="sep" aria-hidden="true" />
                <span className="mono">CONTRAN 960/2022</span>
                <span className="sep" aria-hidden="true" />
                <span className="mono">Sem película metálica</span>
              </div>

              <div className="hero__cue mono">
                <span className="line" aria-hidden="true" />
                Arraste o carro — 360°
              </div>
            </div>
          </div>

          <div className="hero__visual">
            <div className="hero__stage">
              <Ticks />
              <span className="stage-badge stage-badge--tl">
                <span className="dot" aria-hidden="true" /> Estúdio 01
              </span>
              <span className="stage-badge stage-badge--tr">3D · tempo real</span>

              {ready ? (
                <Suspense
                  fallback={
                    <div className="stage-loading">
                      <span>Montando o estúdio</span>
                    </div>
                  }
                >
                  <CarStage
                    className="stage-canvas"
                    body={HERO_CAR.body}
                    film={HERO_CAR.film}
                    frontVlt={HERO_CAR.frontVlt}
                    sideVlt={HERO_CAR.sideVlt}
                    rearVlt={HERO_CAR.rearVlt}
                    paint={HERO_CAR.paint}
                  />
                </Suspense>
              ) : (
                <div className="stage-loading">
                  <span>Montando o estúdio</span>
                </div>
              )}

              <dl className="stage-readout" aria-label="Película em exibição">
                <div>
                  <dt>Para-brisa</dt>
                  <dd>G70 · 70%</dd>
                </div>
                <div>
                  <dt>Laterais</dt>
                  <dd>G35 · 35%</dd>
                </div>
                <div>
                  <dt>Traseiro</dt>
                  <dd>G35 · 35%</dd>
                </div>
              </dl>
            </div>

            <Specimen />
          </div>
        </div>
      </div>
    </section>
  );
}
