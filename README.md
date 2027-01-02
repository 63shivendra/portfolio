# Shivendra Pratap Singh: portfolio

Live at **https://63shivendra.github.io/portfolio/**

A static site about AI for fraud, documents and security. The look comes from security printing: a guilloché rosette in 3D, microprint rules, and a UV lamp in place of a dark mode.

The first screen is a small test: one of two cheques was altered, and the lamp finds it if you don't. Every project appears once, in one of three groups.

Built with Next.js 16 (static export), React 19, Three.js, the noble cryptography libraries and plain CSS. No server, no tracking, no API calls.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
npm run lint
npm test          # SealedCheck protocol tests
npm run build     # static site in out/
npm run preview   # serves out/ at http://localhost:3008
```

## Where things are

| To change | Edit |
| --- | --- |
| Projects, skills, timeline, links, chart data | `src/content/site.ts` |
| Page copy and order | `src/app/page.tsx` |
| Printable résumé | `src/app/resume/page.tsx` |
| Colours (day and UV) and layout | `src/app/globals.css` |
| 3D rosette | `src/components/rosette-scene.ts` |
| Money-laundering graph | `src/components/aml-graph.tsx` |
| Document verification demo | `src/components/doc-lab.tsx` |
| Palm liveness demo | `src/components/palm-check.tsx` |
| SealedCheck protocol ([details](src/sealed/README.md)) | `src/sealed/` |
| SealedCheck page | `src/app/sealed/page.tsx`, `src/components/sealed-check.tsx` |
| 360° skill sphere | `src/components/skill-sphere.tsx` |

Every metric on the site comes from the README or reports of the linked repository. When a repository corrects a number, correct it here too.

The NPCI demos are illustrations with invented data.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages. The workflow works out the base path and canonical URL from the repository name. To use a custom domain, set the repository variables `SITE_URL` and `PAGES_BASE_PATH` (use `/`).

The previous design is kept on the `archive/v1` branch.

Brand icons are from [Simple Icons](https://simpleicons.org) (CC0).
