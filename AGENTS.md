# vv-videography

- Platformă pentru Vlad Vira. Admin: React + TypeScript + Vite în apps/admin. Site public planificat: Astro SSG. Backend planificat: Azure Functions, Table Storage și Blob Storage.
- Păstrează separarea Save / Publish și distincția explicită între demo local și serviciile reale. Nu prezenta o simulare drept deploy sau autentificare reală.
- Folosește Node.js 24, npm workspaces și lockfile-ul. Verificare: npm run check (ESLint, Prettier, TypeScript, teste, build). Hook-ul pre-commit rulează lint-staged. Commit-uri în stil Conventional Commits (feat:, fix:, chore:). UI folosește shadcn/ui din apps/admin/src/components/ui; testele de componente folosesc React Testing Library.
- Contractele partajate sunt în packages/contracts; orice backend trebuie să verifice rolul admin independent de UI.
- Conținut RO/EN, diacritice românești, videouri 9:16 și 16:9. Brand alb/negru, Instrument Sans, spațiu generos, light/dark, mișcare subtilă și prefers-reduced-motion.
- Nu adăuga secrete în VITE_* și nu comite fișiere .env reale sau media private.
- Lucrează în acest repository, fără a modifica prototipul anterior vlad-vira.

## Reguli de proiect (rezumat; detalii în docs/)

- Git: Conventional Commits în engleză, branch `tip/descriere`, PR spre main cu squash merge și CI verde. Detalii: docs/git.md.
- Cod: fișiere kebab-case, o componentă per fișier (sub ~200 linii), `any` interzis, tipuri partajate în packages/contracts cu zod la graniță, colocare pe pagină (`pages/<nume>/` cu `index.tsx`, `components/`, `hooks/`, `models/`; cod partajat în rădăcina `src`). State: TanStack Query pentru server, `useState` local, zustand (`src/stores`) pentru state client global. Detalii: docs/code.md.
- UI: doar shadcn/ui, doar tokens de culoare, light/dark verificate, mișcare cu prefers-reduced-motion. Detalii: docs/ui.md.
- Teste și definition of done: docs/testing.md.
- Arhitectură și API: docs/architecture.md, docs/content-api.md, docs/verification.md.
- Păstrează AGENTS.md scurt; documentația detaliată trăiește în docs/.
