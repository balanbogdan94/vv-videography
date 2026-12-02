# Git

- Commit-uri: Conventional Commits în engleză (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`), subiect la imperativ, sub 72 de caractere. Nu folosim commitlint; convenția e verificată în review.
- Branch-uri: `tip/descriere-scurtă`, de exemplu `feat/video-form`, `fix/publish-toast`, `chore/deps`.
- Flux: PR obligatoriu către `main`, squash merge, CI verde. PR-ul descrie ce s-a schimbat și cum s-a verificat.
