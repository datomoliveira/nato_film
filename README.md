# SOMBRA — Estúdio de Películas Solares

Landing page conceitual para um estúdio brasileiro de películas solares automotivas.
Tipografia editorial, paleta quente e um configurador 3D interativo em tempo real.

## Stack

- React + TypeScript + Vite
- `motion/react` para as animações de interface
- Three.js + `@react-three/fiber` + `@react-three/drei` para o carro 3D
- CSS próprio, sem framework de UI

## Rodando localmente

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Estrutura

- `src/components` — seções da página (hero, películas, ateliê, método, garantia…)
- `src/three` — palco, iluminação e modelo paramétrico do carro
- `src/data/catalog.ts` — películas, carrocerias, cores, VLTs e preços
- `src/styles/global.css` — sistema de design e responsividade

O carro é gerado por silhuetas paramétricas (hatch, sedan, SUV e picape), com vidros
tingidos em tempo real conforme a película e o VLT escolhidos no configurador.

## Acessibilidade

Navegação por teclado, foco visível, contraste AA e respeito a
`prefers-reduced-motion`. O palco 3D pausa fora da viewport e com a aba oculta.
