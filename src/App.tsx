import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { useSafeReducedMotion } from "./lib/hooks";
import Intro from "./components/Intro";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Ticker from "./components/Ticker";
import Problem from "./components/Problem";
import Films from "./components/Films";
import Atelier from "./components/Atelier";
import Method from "./components/Method";
import Trust from "./components/Trust";
import Closing from "./components/Closing";
import Footer from "./components/Footer";
import ReadingProgress from "./components/ReadingProgress";
import AmbientWord from "./components/AmbientWord";

export default function App() {
  const reduced = useSafeReducedMotion();
  const [introDone, setIntroDone] = useState(false);
  const showIntro = !reduced && !introDone;

  useEffect(() => {
    document.body.classList.toggle("intro-lock", showIntro);
    return () => document.body.classList.remove("intro-lock");
  }, [showIntro]);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <div className="grain" aria-hidden="true" />
      <ReadingProgress />
      <AmbientWord />

      <AnimatePresence>
        {showIntro && <Intro onDone={() => setIntroDone(true)} />}
      </AnimatePresence>

      <div className="page" aria-hidden={showIntro || undefined} inert={showIntro || undefined}>
        <header className="container">
          <Nav />
        </header>

        <main id="conteudo" tabIndex={-1}>
          <Hero ready={reduced || introDone} />
          <Ticker />
          <Problem />
          <Films />
          <Atelier />
          <Method />
          <Trust />
        </main>

        <Closing />
        <Footer />
      </div>
    </>
  );
}
