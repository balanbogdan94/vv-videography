# UI și design

- Componente doar din shadcn/ui. `components/ui` se extinde prin CLI (`npx shadcn add ...`); compoziția și logica stau în afara lui.
- Culori doar prin tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, ...). Fără culori hardcodate.
- Brand alb/negru, Instrument Sans, spațiu generos.
- Light și dark se verifică vizual la fiecare ecran nou.
- Mișcare subtilă; orice animație respectă `prefers-reduced-motion`.
