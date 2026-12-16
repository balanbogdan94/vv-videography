# Verificări — 24 noiembrie 2026

Raport istoric pentru prototipul cu date în browser. Implementarea curentă folosește exclusiv API-ul de conținut.

- `npm run check` pe Node 24: verificarea TypeScript, 16 teste și build-ul Vite au trecut.
- Teste automate: titluri RO/EN obligatorii, thumbnail pentru fișiere, extragerea ID-ului YouTube și respingerea hostname-urilor false, rol admin explicit, persistență/reordonare/ștergere demo, integritatea categoriilor și evitarea publicărilor paralele.
- Verificări în browser: acces demo, date de exemplu, creare proiect YouTube vertical, filtre combinate, dialog de ștergere și eliminarea proiectelor de test, simulare de publicare, light/dark.
- Upload local: MP4 salvat în IndexedDB, orientare detectată, respingerea unui thumbnail cu raport greșit, thumbnail valid acceptat, salvare și redeschidere după refresh. Videoul și thumbnail-ul au rămas disponibile.
- Responsive verificat la 1440 × 1000 și 390 × 844. Navigația mobilă afișează toate cele patru secțiuni; tabelul are scroll local orizontal.

Capturi: [desktop](admin-desktop.jpg), [mobil](admin-mobile.jpg). Conținutul vizibil este demonstrativ.

Nu s-au verificat autentificarea Azure, SAS/Blob în cloud, API-ul real sau publicarea Astro: aceste servicii nu sunt încă implementate/configurate. CI este definit în repository, dar nu a rulat pe GitHub înainte de crearea și push-ul remote-ului.
