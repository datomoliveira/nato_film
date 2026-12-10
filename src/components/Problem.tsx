import { motion } from "motion/react";
import { useCountUp, useInViewOnce } from "../lib/hooks";

function Stat({
  index,
  target,
  decimals = 0,
  suffix,
  label,
}: {
  index: string;
  target: number;
  decimals?: number;
  suffix: string;
  label: string;
}) {
  const { ref, inView } = useInViewOnce<HTMLDivElement>("-8% 0px");
  const value = useCountUp(target, inView, 1700, decimals);
  const display = value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <div className="stat" ref={ref}>
      <span className="stat__index mono">{index}</span>
      <div className="stat__num">
        {display}
        <sup>{suffix}</sup>
      </div>
      <div className="stat__line">
        <motion.span
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : undefined}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        />
      </div>
      <p className="stat__label">{label}</p>
    </div>
  );
}

export default function Problem() {
  return (
    <section className="section" id="problema">
      <div className="container">
        <header className="section__head">
          <div className="section__label mono">
            <span className="num">01</span>
            <span>O problema</span>
          </div>
          <h2 className="section__title">
            Vidro não
            <br />
            <em>é sombra.</em>
          </h2>
        </header>

        <div className="problem__intro">
          <div className="problem__text">
            <p className="section__lead">
              Um carro parado no sol vira estufa em minutos. O vidro deixa passar luz,
              calor e radiação UV quase sem filtro — e o ar-condicionado só corre atrás
              do prejuízo.
            </p>
            <p className="section__lead">
              Película não é acessório. É a única camada entre você e o sol que dá para
              especificar, medir e garantir.
            </p>
          </div>
          <aside className="problem__aside">
            <span className="mono">Leitura do estúdio</span>
            <p>
              O vidro automotivo bloqueia parte do UV, mas quase nada do infravermelho.
              É por ele que o calor entra — e é exatamente aí que a película trabalha.
            </p>
          </aside>
        </div>

        <div className="stats">
          <Stat
            index="01"
            target={78}
            suffix="%"
            label="do calor solar que entra na cabine atravessa os vidros."
          />
          <Stat
            index="02"
            target={99.9}
            decimals={1}
            suffix="%"
            label="de radiação UV bloqueada pelas camadas cerâmicas."
          />
          <Stat
            index="03"
            target={10}
            suffix="anos"
            label="de garantia escrita no filme, aplicação e acabamento."
          />
        </div>
        <p className="footnote">
          Índices de referência de mercado para películas cerâmicas de alto desempenho.
          O resultado varia conforme vidro, exposição e espessura do filme. A medição
          final é feita no diagnóstico, com medidor de VLT.
        </p>
      </div>
    </section>
  );
}
