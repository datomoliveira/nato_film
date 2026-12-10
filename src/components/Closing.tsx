import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { STUDIO_EMAIL, WHATSAPP } from "../data/catalog";
import { Arrow, MaskLine } from "./primitives";
import { useSafeReducedMotion } from "../lib/hooks";

const WORD = "SOMBRA";

export default function Closing() {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["12%", "-14%"]);

  return (
    <section className="closing" id="fecho" ref={ref}>
      <div className="container">
        <div className="closing__inner">
          <div className="closing__label">
            <span className="num mono">→ Agendamento</span>
            <span className="mono">Vagas limitadas por semana</span>
          </div>

          <h2 className="closing__title">
            <MaskLine>Seu carro,</MaskLine>
            <MaskLine delay={0.12}>
              na <em>sombra certa.</em>
            </MaskLine>
          </h2>

          <div className="closing__aside">
            <p>
              Mande a configuração que você montou. Em minutos a gente confirma prazo,
              valor final e horário no estúdio.
            </p>
            <div className="closing__actions">
              <a
                className="btn btn--signal btn--lg"
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
                  "Olá, SOMBRA. Quero agendar a aplicação da película.",
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Chamar no WhatsApp <Arrow />
              </a>
              <a className="btn btn--ghost btn--lg" href={`mailto:${STUDIO_EMAIL}`}>
                Escrever um e-mail
              </a>
            </div>
            <div className="closing__contact">
              <span>Rua Harmonia, 412 · Vila Madalena</span>
              <span>São Paulo · SP · 05435-000</span>
              <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="closing__wordwrap" aria-hidden="true">
          <motion.div
            className="closing__word"
            style={reduced ? undefined : { y }}
          >
            {WORD.split("").map((letter, index) => (
              <span key={`${letter}-${index}`}>{letter}</span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
