# Cod

## Structură și naming

- `apps/admin/src` este organizat pe tip: `pages/`, `components/`, `hooks/`, `lib/`.
- Fișiere în kebab-case; componente și tipuri în PascalCase.
- O singură componentă per fișier. Preferă componente simple, sub ~200 de linii; extrage subcomponente sau hook-uri când cresc.

## TypeScript

- `any` este interzis. Folosește `unknown` și validează la graniță cu zod.
- Tipurile partajate trăiesc doar în `packages/contracts`, cu scheme zod; admin și backend le importă de acolo.
- Config strict din `tsconfig.base.json` (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`).

## State

- Date de server: TanStack Query.
- State local de componentă: `useState`.
- State client complex, partajat între componente sau rute și care nu e date de server: zustand (adaugă dependența doar când apare nevoia).
