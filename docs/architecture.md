# Arhitectura platformei

## Implementat în acest repository

Adminul este o aplicație React SPA cu TypeScript. Vite produce fișiere statice care pot fi livrate de Azure Static Web Apps. TanStack Router gestionează rutele, TanStack Query operațiile asincrone și invalidarea datelor, zustand ține state-ul global de interfață (temă, notificări), iar `@vv/contracts` validează datele cu Zod. Stilurile folosesc tokens CSS, Instrument Sans găzduit local și Tailwind CSS v4 disponibil în build.

```mermaid
flowchart LR
  Browser[Browser admin] --> Admin[React SPA / Azure SWA]
  Admin --> Auth[Autentificare SWA / rol admin]
  Admin --> API[Content Service / Azure Functions]
  API --> Table[Azure Table Storage / metadate]
  API --> SAS[Ticket upload temporar]
  Browser -->|PUT cu SAS| Blob[Azure Blob Storage / video + thumbnail]
  API -->|Snapshot + workflow_dispatch| CI[GitHub Actions]
  CI --> Astro[Astro SSG / RO + EN]
  Astro --> Public[Azure SWA / site public]
  Public -->|Media publicată| Blob
```

Diagrama arată arhitectura țintă. În prezent, numai aplicația React, contractele, clientul API și CI pentru verificări sunt implementate. În dezvoltare, un adaptor local înlocuiește API-ul. Site-ul Astro, Functions și resursele cloud urmează într-o etapă separată.

## Fluxuri

1. **Salvare:** Admin → Content Service → Table Storage. Nu declanșează un build și nu schimbă site-ul public.
2. **Fișier:** Admin cere un ticket cu SAS limitat, apoi browserul încarcă direct în Blob Storage. Completează uploadul prin API. Funcția validează blobul înainte de a-l accepta ca asset.
3. **Publicare:** API-ul validează selecția, creează un snapshot imuabil, identificat prin revision, apoi declanșează workflow-ul public. Build-ul Astro citește exact acel snapshot, generează paginile RO/EN și le publică. Callbackul securizat marchează jobul ca publicat sau eșuat; adminul îi citește starea.
4. **Contact:** o funcție separată va primi formularul public și va trimite email printr-un provider configurat. Nu este inclusă în acest starter.

Un build de conținut nu reconstruiește adminul. Paginile publice nu au nevoie de Content Service pentru a se afișa. URL-urile media incluse în snapshot trebuie să poată fi citite de vizitatori; SAS-urile de upload nu se salvează în paginile publice.

## Formate și upload

- Formate de prezentare: 9:16 și 16:9. Playerul public va păstra raportul sursei, fără crop forțat.
- Starterul cere un thumbnail în raportul ales: 9:16 pentru vertical, 16:9 pentru orizontal. Aceasta extinde convenția inițială cu thumbnail exclusiv 16:9 pentru a susține proiectele verticale.
- Fișier video: MP4/WebM, maximum 500 MB în interfață. Thumbnail: JPG/PNG/WebP, maximum 10 MB. Backendul trebuie să aplice aceleași limite și să verifice conținutul efectiv.
- Uploadul folosește un singur PUT Blob. „Reîncearcă” repornește de la început; nu există reluare pe blocuri după refresh. Pentru fișiere mai mari sau rețele instabile, etapa următoare este upload pe blocuri.
- Fișierele abandonate sau ale proiectelor șterse necesită un mecanism ulterior de curățare.

## Autorizare și consistență

Contul admin primește un rol dedicat în SWA. Backendul verifică rolul independent de UI, limitează originile CORS, emite SAS-uri scurte pentru un singur blob și nu acceptă căi Blob dictate de client. Nu se expun connection strings sau tokenuri GitHub în frontend.

Implementarea reală trebuie să adauge controlul concurenței cu ETag/revision, idempotency pentru publicare, validarea relațiilor categorie–video, tratarea ștergerilor și rotația secretelor. Snapshotul de publicare rămâne stabil chiar dacă adminul continuă să editeze. Interfața urmărește ultima publicare; istoricul complet nu este încă implementat.
