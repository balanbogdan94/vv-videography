# vv-videography

- Platformă pentru Vlad Vira. Admin: React + TypeScript + Vite în apps/admin. Site public planificat: Astro SSG. Backend planificat: Azure Functions, Table Storage și Blob Storage.
- Păstrează separarea Save / Publish și distincția explicită între demo local și serviciile reale. Nu prezenta o simulare drept deploy sau autentificare reală.
- Folosește Node.js 24, npm workspaces și lockfile-ul. Verificare: npm run check.
- Contractele partajate sunt în packages/contracts; orice backend trebuie să verifice rolul admin independent de UI.
- Conținut RO/EN, diacritice românești, videouri 9:16 și 16:9. Brand alb/negru, Instrument Sans, spațiu generos, light/dark, mișcare subtilă și prefers-reduced-motion.
- Nu adăuga secrete în VITE_* și nu comite fișiere .env reale sau media private.
- Lucrează în acest repository, fără a modifica prototipul anterior vlad-vira.
