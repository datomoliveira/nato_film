import { Arrow } from "./primitives";
import { WHATSAPP } from "../data/catalog";

const LINKS = [
  { href: "#problema", label: "Problema" },
  { href: "#peliculas", label: "Películas" },
  { href: "#atelier", label: "Ateliê" },
  { href: "#metodo", label: "Método" },
  { href: "#garantia", label: "Garantia" },
];

export default function Nav() {
  return (
    <nav className="nav" aria-label="Principal">
      <a className="nav__brand" href="#top">
        <span className="wordmark">
          SOMBRA<sup>®</sup>
        </span>
        <span className="mono">Estúdio de películas</span>
      </a>

      <div className="nav__links">
        {LINKS.map((link) => (
          <a className="nav__link" key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </div>

      <div className="nav__right">
        <span className="mono">SP · BR</span>
        <a
          className="btn btn--primary"
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
            "Olá, SOMBRA. Quero agendar um diagnóstico de película.",
          )}`}
          target="_blank"
          rel="noreferrer"
        >
          Agendar <Arrow />
        </a>
      </div>
    </nav>
  );
}
