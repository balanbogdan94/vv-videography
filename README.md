# vv-videography

Platforma de portofoliu pentru **Vlad Vira**. Primul modul implementat este aplicația de administrare: React + TypeScript + Vite, pregătită pentru Azure Static Web Apps.

## Pornire locală

Este necesar Node.js 24 și npm. Versiunea Node este declarată în `.node-version`.
`npm run dev` pornește Vite și descarcă la nevoie versiunea fixată a SWA CLI, doar pentru dezvoltarea locală.

```sh
npm ci
npm run dev
```

Deschide adminul la **http://127.0.0.1:4280** (SWA CLI), nu direct la portul Vite `4174`. Fără sesiune, aplicația te trimite la `/login`. Apasă **Continuă cu Microsoft**, introdu un **Username** fictiv și adaugă `admin` pe o linie nouă în **User's roles**. Nu ai nevoie de un cont Azure și nu trebuie să introduci credențiale Microsoft. Fără rolul `admin`, studioul rămâne închis.

Fără un backend conectat, poți parcurge fluxul de autentificare, dar biblioteca va afișa că serviciul de conținut nu este disponibil.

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
- Client API cu validarea răspunsurilor prin Zod, rutare TanStack Router și acces la date prin TanStack Query.

Interfața adminului este în română; conținutul administrat este bilingv. Nu există încă o aplicație publică Astro în repository.

## Autentificare și API

**Local:** SWA CLI emulează autentificarea și rolurile, nu validează conturi Entra, tenantul sau MFA. Conținutul se încarcă exclusiv prin API; aplicația nu generează exemple și nu stochează conținut în browser ca alternativă la API.

**Producție:** un build fără variabile suplimentare folosește clientul API și autentificarea Azure Static Web Apps. Backendul, resursele Azure, rolurile utilizatorilor și pipeline-ul de publicare **nu sunt încă implementate sau provisionate**. Aplicația nu este gata pentru administrarea conținutului real până la implementarea acestora.

Pentru a schimba adresa implicită a API-ului, copiază `apps/admin/.env.example` în `apps/admin/.env.local`:

```dotenv
VITE_API_BASE_URL=/api/admin
```

Variabilele `VITE_*` sunt publice în bundle. Nu pune chei Azure, secrete GitHub sau tokenuri permanente aici.

Adminul nu are înscriere publică. Accesul se deschide doar după verificarea sesiunii SWA și a rolului `admin`. Dacă API-ul refuză accesul, studioul se închide; modificările nesalvate nu se păstrează și Save / Publish nu sunt reluate automat după reconectare.

## Structură

```text
apps/admin/          React SPA, UI și client API
packages/contracts/  scheme Zod și tipuri partajabile cu viitorul backend
.github/workflows/   verificări la push și pull request
docs/                arhitectură și contractul Content Service
```

## Azure

În Azure Static Web Apps, aplicația se construiește din rădăcina repository-ului: `npm ci && npm run build`, cu output `apps/admin/dist`. Configurația SPA și protecția rutei `/api/admin*` sunt în `apps/admin/public/staticwebapp.config.json` și sunt copiate în output de Vite.

Autentificarea folosește endpointurile SWA `/.auth/login/aad`, `/.auth/me`, `/.auth/logout`. Acordă explicit rolul **admin** contului autorizat. Rolul `authenticated` nu este suficient. Restricția din UI nu este o barieră de securitate; Content Service trebuie să verifice identitatea și rolul la fiecare operație, inclusiv dacă este accesibil direct printr-un hostname separat.

Vezi [arhitectura](docs/architecture.md) și [contractul API](docs/content-api.md) pentru implementarea următoare. Nu se creează resurse Azure și nu se face deploy prin simpla rulare a CI.
