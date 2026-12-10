import { STUDIO_EMAIL, WHATSAPP } from "../data/catalog";

const NAV = [
  { href: "#problema", label: "Problema" },
  { href: "#peliculas", label: "Películas" },
  { href: "#atelier", label: "Ateliê" },
  { href: "#metodo", label: "Método" },
  { href: "#garantia", label: "Garantia" },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <span className="wordmark">
              SOMBRA<sup>®</sup>
            </span>
            <p>
              Estúdio de películas solares. Engenharia de sombra para carros que vivem no
              sol brasileiro.
            </p>
          </div>

          <div className="footer__col">
            <h3>Estúdio</h3>
            <p>Rua Harmonia, 412</p>
            <p>Vila Madalena · São Paulo</p>
            <p>Seg–Sáb · 08h–18h</p>
          </div>

          <div className="footer__col">
            <h3>Contato</h3>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
            <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>
            <a href="tel:+5511999999999">+55 11 99999-9999</a>
          </div>

          <div className="footer__col">
            <h3>Navegação</h3>
            {NAV.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 SOMBRA · CNPJ 00.000.000/0001-00</span>
          <div className="right">
            <span>Película não metálica · CONTRAN 960/2022</span>
            <span>Feito em São Paulo</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
