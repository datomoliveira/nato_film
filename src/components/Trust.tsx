import { Reveal, Ticks } from "./primitives";

const FACTS = [
  {
    num: "01",
    title: "10 anos",
    text: "de garantia no filme, com boletim e nota fiscal.",
  },
  {
    num: "02",
    title: "Zero bolha",
    text: "aplicação em estúdio fechado, com ar filtrado.",
  },
  {
    num: "03",
    title: "100% legal",
    text: "sem metálico, espelhado ou película proibida.",
  },
  {
    num: "04",
    title: "1 dia",
    text: "diagnóstico, aplicação e entrega no mesmo dia.",
  },
];

export default function Trust() {
  return (
    <section className="section" id="garantia">
      <div className="container">
        <header className="section__head">
          <div className="section__label mono">
            <span className="num">05</span>
            <span>Garantia</span>
          </div>
          <h2 className="section__title">
            A sombra
            <br />
            <em>também é técnica.</em>
          </h2>
        </header>

        <div className="trust__text">
          <Reveal className="trust__copy">
            <p>
              Garantia não é um adesivo no vidro. É o que acontece quando o filme, o
              vidro e a mão de quem aplica trabalham juntos — e o estúdio responde por
              isso.
            </p>
            <p>
              Cada aplicação sai com boletim assinado, lote do filme registrado e
              orientação de cura. Se algo descolar, borbulhar ou desbotar dentro do
              prazo, o retorno é nosso. Sem letra miúda, sem terceirizar a conversa.
            </p>
            <p>
              Trabalhamos apenas com películas não metálicas, dentro da Resolução
              CONTRAN 960/2022. O que não é legal, não entra no estúdio.
            </p>
          </Reveal>

          <div className="trust__seal" aria-hidden="true">
            <svg viewBox="0 0 200 200">
              <defs>
                <path
                  id="trust-seal-path"
                  d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
                />
              </defs>
              <text
                fill="currentColor"
                fontSize="8.4"
                fontFamily="IBM Plex Mono, monospace"
                letterSpacing="3.1"
              >
                <textPath href="#trust-seal-path">
                  GARANTIA ESCRITA · SOMBRA · 10 ANOS · SEM METAL ·
                </textPath>
              </text>
            </svg>
            <div className="trust__seal-center">
              <strong>10</strong>
              <span>anos</span>
            </div>
          </div>
        </div>

        <div className="facts">
          {FACTS.map((fact) => (
            <div className="fact" key={fact.num}>
              <span className="fact__num mono">{fact.num}</span>
              <h3>{fact.title}</h3>
              <p>{fact.text}</p>
            </div>
          ))}
        </div>
        <Ticks />
      </div>
    </section>
  );
}
