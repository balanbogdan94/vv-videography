# vv-videography

Platforma de portofoliu pentru **Vlad Vira**. Primul modul implementat este aplicația de administrare: React + TypeScript + Vite, pregătită pentru Azure Static Web Apps.

## Pornire locală

Este necesar Node.js 24 și npm. Versiunea Node este declarată în `.node-version`.

```sh
npm ci
npm run dev
```

Adminul rulează la **http://127.0.0.1:4174**. În dezvoltare pornește implicit în modul demo. Apasă „Deschide demo-ul local”; nu ai nevoie de un cont Azure. Poți crea propriile proiecte sau încărca explicit trei exemple demonstrative. Imaginile și proiectele de exemplu nu reprezintă lucrările lui Vlad Vira.

```sh
npm run check  # ESLint + Prettier + TypeScript + teste + build de producție
npm run lint
# Regulile proiectului: AGENTS.md (detalii în docs/)
npm run build
```

## Ce este implementat

- Bibliotecă de proiecte cu căutare, filtre, editare, eliminare și reordonare.
- Formular cu titlu și descriere RO/EN, categorii, formate 9:16 și 16:9, fișier MP4/WebM sau link YouTube, selecție pentru pagina principală și includere în site. Pentru a salva prima ciornă, lasă „Include în site” debifat și apasă „Salvează ciorna”. Salvarea nu pornește publicarea.
- Upload cu drag & drop, progres, anulare și reîncercare de la început; validare de tip, dimensiune și raport pentru thumbnail.
- Categorii bilingve cu ordine editabilă, setări de identitate/contact și starea ultimei publicări.
- Temă light/dark după sistem, alegere manuală persistentă, header sticky și afișare adaptată ecranelor mici.
- Client API separat de demo, validarea răspunsurilor cu Zod, rutare TanStack Router și acces la date prin TanStack Query.

Interfața adminului este în română; conținutul administrat este bilingv. Nu există încă o aplicație publică Astro în repository.

## Demo și integrare reală

**Demo:** metadatele sunt păstrate în localStorage, fișierele în IndexedDB și sesiunea demo în sessionStorage. Publicarea este o simulare etichetată explicit; nu creează un deployment. Datele nu se sincronizează între browsere. Ștergerea unui proiect nu șterge automat asseturile. Curățarea datelor site-ului din browser resetează demo-ul.

**Producție:** un build fără variabile suplimentare folosește clientul API și autentificarea Azure Static Web Apps. Backendul, resursele Azure, rolurile utilizatorilor și pipeline-ul de publicare **nu sunt încă implementate sau provisionate**. Aplicația nu este gata pentru administrarea conținutului real până la implementarea acestora.

Pentru configurare, copiază `apps/admin/.env.example` în `apps/admin/.env.local`. Pentru API real:

```dotenv
VITE_DATA_MODE=api
VITE_API_BASE_URL=/api/admin
```

Variabilele `VITE_*` sunt publice în bundle. Nu pune chei Azure, secrete GitHub sau tokenuri permanente aici. Modul demo poate fi folosit într-un build de previzualizare cu `VITE_DATA_MODE=demo`; acesta nu oferă autentificare reală.

## Structură

```text
apps/admin/          React SPA, UI, client API și demo local
packages/contracts/  scheme Zod și tipuri partajabile cu viitorul backend
.github/workflows/   verificări la push și pull request
docs/                arhitectură și contractul Content Service
```

## Azure

În Azure Static Web Apps, aplicația se construiește din rădăcina repository-ului: `npm ci && npm run build`, cu output `apps/admin/dist`. Configurația SPA și protecția rutei `/api/admin*` sunt în `apps/admin/public/staticwebapp.config.json` și sunt copiate în output de Vite.

Autentificarea folosește endpointurile SWA `/.auth/login/aad`, `/.auth/me`, `/.auth/logout`. Acordă explicit rolul **admin** contului autorizat. Rolul `authenticated` nu este suficient. Restricția din UI nu este o barieră de securitate; Content Service trebuie să verifice identitatea și rolul la fiecare operație, inclusiv dacă este accesibil direct printr-un hostname separat.

Vezi [arhitectura](docs/architecture.md) și [contractul API](docs/content-api.md) pentru implementarea următoare. Nu se creează resurse Azure și nu se face deploy prin simpla rulare a CI.
