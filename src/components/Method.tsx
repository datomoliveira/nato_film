import { useState } from "react";
import { motion } from "motion/react";
import { Arrow, Ticks } from "./primitives";

const STEPS = [
  {
    num: "01",
    title: "Diagnóstico",
    time: "40 min",
    kicker: "Medição",
    panelTitle: "Cada vidro tem uma medida.",
    desc: "Medidor de VLT em cada vidro, inspeção de trincas e definição da película por face. Nada é vendido antes de ser medido.",
  },
  {
    num: "02",
    title: "Especificação",
    time: "20 min",
    kicker: "Escolha",
    panelTitle: "Nem toda película é igual.",
    desc: "Tecnologia, transmitância e cor são escolhidas com você. A conta fecha: conforto, privacidade e limite legal na mesma mesa.",
  },
  {
    num: "03",
    title: "Aplicação",
    time: "3 h",
    kicker: "Ofício",
    panelTitle: "Aplicação é ofício.",
    desc: "Estúdio fechado, ar filtrado e água desmineralizada. Corte no plotter, encaixe a seco e acabamento termoformado.",
  },
  {
    num: "04",
    title: "Cura e vistoria",
    time: "24 h",
    kicker: "Cura",
    panelTitle: "A cura não tem atalho.",
    desc: "Vistoria com o carro ainda no estúdio, boletim de garantia assinado e orientação de cura para as primeiras semanas.",
  },
];

const FLOW = [
  "Diagnóstico",
  "Medição VLT",
  "Corte plotter",
  "Aplicação",
  "Vistoria",
  "Garantia 10 anos",
];

function SpecDrawing() {
  return (
    <>
      <div className="spec-draw">
        <svg viewBox="0 0 400 170" role="img" aria-label="Desenho técnico de um carro com as áreas de película">
          <g fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M26 134v-14c0-8 6-14 16-16l64-8 44-37c4-3 8-5 14-5h74c7 0 12 2 16 7l38 40 28 5c10 2 16 8 16 17v11" />
            <path d="M26 134h348" strokeOpacity="0.45" />
            <path d="M166 51v-14M166 44h34M166 51h-34" strokeOpacity="0.35" strokeDasharray="3 3" />
            <circle cx="96" cy="134" r="20" />
            <circle cx="306" cy="134" r="20" />
            <path d="M166 55h100l34 42H140z" fill="currentColor" fillOpacity="0.1" strokeOpacity="0.55" />
          </g>
          <g fill="currentColor" fontSize="6" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.6">
            <text x="196" y="34">2.700 mm</text>
            <text x="150" y="78">VLT 70</text>
            <text x="252" y="78">VLT 35</text>
            <text x="34" y="158">DIANTEIRO</text>
            <text x="300" y="158">TRASEIRO</text>
          </g>
        </svg>
      </div>
      <div className="spec-table">
        <div>
          <span>VLT medido</span>
          <span>70% / 35%</span>
        </div>
        <div>
          <span>Película</span>
          <span>Nano cerâmica</span>
        </div>
        <div>
          <span>Vidros</span>
          <span>7 faces</span>
        </div>
        <div>
          <span>Prazo</span>
          <span>Mesmo dia</span>
        </div>
      </div>
    </>
  );
}

function Curve() {
  const ir = [22, 46, 64, 89, 94];
  const tser = [32, 46, 56, 71, 77];
  const uv = [99, 99, 99, 99.9, 99.9];
  const x = (i: number) => 26 + i * 68;
  const y = (v: number) => 138 - (v / 100) * 112;
  const line = (values: number[]) => values.map((v, i) => `${x(i)},${y(v)}`).join(" ");

  return (
    <>
      <div className="curve">
        <svg viewBox="0 0 320 160" role="img" aria-label="Curva de rejeição por tecnologia de película">
          <g stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.8">
            {[0, 25, 50, 75, 100].map((v) => (
              <line key={v} x1="26" x2="310" y1={y(v)} y2={y(v)} />
            ))}
          </g>
          <g fill="currentColor" fillOpacity="0.45" fontSize="5.5" fontFamily="IBM Plex Mono, monospace">
            <text x="0" y={y(100) + 2}>100</text>
            <text x="2" y={y(50) + 2}>50</text>
            <text x="6" y={y(0) + 2}>0</text>
          </g>
          <polyline points={line(uv)} fill="none" stroke="#c9f24a" strokeWidth="1.6" />
          <polyline points={line(ir)} fill="none" stroke="#ef4a12" strokeWidth="1.6" />
          <polyline points={line(tser)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 3" />
          {ir.map((v, i) => (
            <circle key={i} cx={x(i)} cy={y(v)} r="2.2" fill="#ef4a12" />
          ))}
          {tser.map((v, i) => (
            <circle key={`t-${i}`} cx={x(i)} cy={y(v)} r="2.2" fill="currentColor" />
          ))}
          <g fill="currentColor" fillOpacity="0.45" fontSize="5.5" fontFamily="IBM Plex Mono, monospace">
            <text x="24" y="154">PET</text>
            <text x="92" y="154">CARB.</text>
            <text x="160" y="154">NANO C.</text>
            <text x="228" y="154">CERÂM.</text>
            <text x="286" y="154">HÍBR.</text>
          </g>
        </svg>
        <div className="curve__legend">
          <span>
            <i style={{ background: "#ef4a12" }} />
            IR
          </span>
          <span>
            <i style={{ background: "currentColor" }} />
            TSER
          </span>
          <span>
            <i style={{ background: "#c9f24a" }} />
            UV
          </span>
        </div>
      </div>
      <div className="spec-table">
        <div>
          <span>Critério</span>
          <span>Medido, não prometido</span>
        </div>
        <div>
          <span>Foco</span>
          <span>Calor × legalidade</span>
        </div>
        <div>
          <span>Escolha</span>
          <span>Cerâmica ou híbrida</span>
        </div>
      </div>
    </>
  );
}

function ApplyTimeline() {
  return (
    <div className="timeline">
      <div className="timeline__row">
        <span>08:00</span>
        <span>Recepção e conferência</span>
        <span>15 min</span>
      </div>
      <div className="timeline__row">
        <span>08:20</span>
        <span>Lavagem técnica dos vidros</span>
        <span>30 min</span>
      </div>
      <div className="timeline__row">
        <span>09:00</span>
        <span>Corte no plotter</span>
        <span>40 min</span>
      </div>
      <div className="timeline__row timeline__row--accent">
        <span>09:45</span>
        <span>Aplicação face por face</span>
        <span>2 h</span>
      </div>
      <div className="timeline__row">
        <span>11:45</span>
        <span>Acabamento e vistoria</span>
        <span>30 min</span>
      </div>
      <div className="timeline__row">
        <span>12:15</span>
        <span>Entrega com boletim</span>
        <span>10 min</span>
      </div>
    </div>
  );
}

function CureTimeline() {
  return (
    <div className="timeline">
      <div className="timeline__row timeline__row--accent">
        <span>24 h</span>
        <span>Vistoria de bolhas e bordas</span>
        <span>Check</span>
      </div>
      <div className="timeline__row">
        <span>3 dias</span>
        <span>Não lavar nem usar produto</span>
        <span>Cuidado</span>
      </div>
      <div className="timeline__row">
        <span>7 dias</span>
        <span>Não baixar os vidros</span>
        <span>Cuidado</span>
      </div>
      <div className="timeline__row">
        <span>14 dias</span>
        <span>Cura total da película</span>
        <span>Liberado</span>
      </div>
      <div className="timeline__row">
        <span>10 anos</span>
        <span>Garantia escrita no filme</span>
        <span>SOMBRA</span>
      </div>
    </div>
  );
}

function Visual({ index }: { index: number }) {
  if (index === 0) return <SpecDrawing />;
  if (index === 1) return <Curve />;
  if (index === 2) return <ApplyTimeline />;
  return <CureTimeline />;
}

export default function Method() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <section className="section" id="metodo">
      <div className="container">
        <header className="section__head">
          <div className="section__label mono">
            <span className="num">04</span>
            <span>Método</span>
          </div>
          <h2 className="section__title">
            Quatro horas aqui.
            <br />
            <em>Dez anos aí.</em>
          </h2>
        </header>

        <div className="method__grid">
          <div className="steps" role="group" aria-label="Etapas do método">
            {STEPS.map((item, index) => (
              <button
                type="button"
                key={item.num}
                className="step"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <span className="step__meta" aria-hidden="true">
                  <span className="step__num mono">{item.num}</span>
                  <span className="step__bar" />
                </span>
                <span className="step__body">
                  <span className="step__title">
                    {item.title}
                    <span className="mono">{item.time}</span>
                  </span>
                  <span className="step__desc">
                    <span>{item.desc}</span>
                  </span>
                  <span className="step__hover mono">Ver etapa</span>
                </span>
              </button>
            ))}
          </div>

          <aside className="method__panel" aria-live="polite">
            <Ticks />
            <div className="method__panel-top">
              <span className="mono">Método / SOMBRA</span>
              <span className="mono">
                {step.num} de 04 · {step.kicker}
              </span>
            </div>
            <div className="method__panel-inner">
              <motion.div
                key={active}
                className="method-visual"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="method-visual__kicker">
                  {step.kicker} · {step.time}
                </div>
                <h3>{step.panelTitle}</h3>
                <div className="method-visual__visual">
                  <Visual index={active} />
                </div>

                <a className="btn btn--ghost" href="#atelier" style={{ marginTop: 22, alignSelf: "flex-start" }}>
                  Ir para o ateliê <Arrow />
                </a>
              </motion.div>
            </div>
          </aside>
        </div>

        <div className="flow" aria-label="Fluxo de atendimento">
          <div className="flow__track">
            {FLOW.map((item, index) => (
              <span className="flow__step" key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="flow__note">
          <span>Agenda aberta de segunda a sábado · 08h às 18h</span>
          <span>São Paulo · retirada e entrega no mesmo dia</span>
        </div>
      </div>
    </section>
  );
}
