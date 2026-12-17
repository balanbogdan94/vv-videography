# Cod

## Structură și naming

`apps/admin/src` folosește colocare pe pagină: fiecare pagină își ține codul lângă `index.tsx`, iar ce e folosit de mai multe pagini stă în rădăcina `src`.

```text
src/
  main.tsx              # bootstrap
  router.tsx            # rute; singurul fișier care importă pagini
  pages/<pagină>/       # login, videos, video-editor, categories
    index.tsx           # compune pagina
    index.styles.css    # stilurile paginii
    index.test.tsx      # testele paginii
    components/         # componente folosite doar de pagină
    hooks/              # hook-uri locale
    models/             # tipuri, constante și funcții pure locale
    services/           # apeluri proprii paginii (doar dacă există)
  components/           # componente partajate
    ui/                 # shadcn/ui (atomi), se extinde doar cu CLI
    app-shell/          # layout-ul aplicației
  hooks/                # hook-uri partajate (use-snapshot, use-command)
  stores/               # state client global, zustand
  services/             # API și autentificare
  lib/                  # utilitare pure
  styles.css            # tokens, baza și regulile partajate
```

- Subfolderele unei pagini se creează doar când au conținut. Tipurile de domeniu rămân în `packages/contracts`, nu în `models/`.
- Cod folosit de cel puțin două pagini se mută în rădăcină (`components/`, `hooks/`, `lib/`, `services/`, `stores/`).
- ESLint (`no-restricted-imports`) impune granițele: paginile nu se importă între ele, rădăcina nu importă din `pages/`, iar doar `router.tsx` importă pagini.
- Fișiere și foldere în kebab-case; componente și tipuri în PascalCase.
- O singură componentă per fișier. Preferă componente simple, sub ~200 de linii; extrage subcomponente sau hook-uri când cresc. Excepție: componentele mici de rutare din `router.tsx`.
- Named exports, fără `export default` și fără barrel files. `index.tsx` dintr-o pagină este componenta paginii, nu un re-export.
- Import relativ în interiorul unei pagini, alias `@/` în rest.
- Testele stau lângă codul testat (`*.test.ts(x)`), fără foldere `__tests__`.
- Stilurile specifice unei pagini stau în `index.styles.css`, importat din `index.tsx`; `styles.css` păstrează doar tokens, baza și regulile partajate între pagini.

## TypeScript

- `any` este interzis. Folosește `unknown` și validează la graniță cu zod.
- Tipurile partajate trăiesc doar în `packages/contracts`, cu scheme zod; admin și backend le importă de acolo.
- Config strict din `tsconfig.base.json` (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`).

## State

- Date de server: TanStack Query (`hooks/use-snapshot`, `hooks/use-command`).
- State local de componentă: `useState`.
- State client global, partajat între rute și care nu e date de server: zustand, în `src/stores/` (acum `theme-store` și `notification-store`). Un store per fișier, exportat ca `useXStore` și citit cu selectori (`useThemeStore((state) => state.theme)`). Nu pune date de server în zustand.
