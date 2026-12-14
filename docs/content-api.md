# Contract Content Service — propunere pentru backend

Aceste endpointuri sunt folosite de clientul React, dar serverul nu este inclus încă. Prefixul implicit este `/api/admin`. Schemele sursă sunt în `packages/contracts/src/index.ts`; UI-ul nu poate înlocui validarea pe server.

Toate operațiile necesită un principal SWA verificat și rolul `admin`. API-ul trebuie să verifice și sursa identității pentru a preveni accesul direct cu headere falsificate. În cazul Functions separate, validează configurația de acces a backendului legat și autentificarea între servicii.

| Metodă | Rută                         | Request                                  | Răspuns                    |
| ------ | ---------------------------- | ---------------------------------------- | -------------------------- |
| GET    | `/snapshot`                  | —                                        | `Snapshot`                 |
| POST   | `/videos`                    | `VideoInput`                             | 204                        |
| PUT    | `/videos/order`              | `{ ids: string[] }`, permutare completă  | 204                        |
| PUT    | `/videos/:id`                | `VideoInput`                             | 204                        |
| DELETE | `/videos/:id`                | —                                        | 204                        |
| PUT    | `/categories`                | `{ categories: Category[] }`             | 204                        |
| PUT    | `/settings`                  | `Settings`                               | 204                        |
| POST   | `/uploads`                   | `{ fileName, contentType, bytes, kind }` | `{ assetId, uploadUrl }`   |
| POST   | `/uploads/:assetId/complete` | `{}`                                     | `Asset`                    |
| POST   | `/publications`              | `{}`                                     | `Publication`, 202 sau 200 |

Definește `/videos/order` înaintea rutei parametrice `/videos/:id`. Conținutul fiecărei limbi se transmite în `{ ro, en }`; câmpul `source` este fie `{ type: "file", assetId }`, fie `{ type: "youtube", youtubeId }`.

`Snapshot` conține `videos`, `categories`, `settings`, `publication` (ultima publicare sau null) și opțional `contentUpdatedAt` (momentul ultimei modificări de conținut, folosit de admin pentru a arăta modificările nepublicate). Video-ul de răspuns adaugă `id`, `order`, `updatedAt` și opțional `thumbnailUrl`/`fileUrl`. Pentru fișierele proprii se cere `thumbnailAssetId`. Ordinea se păstrează explicit, iar ID-urile sunt stabile.

## Upload în Blob

1. API-ul verifică limita, tipul și permisiunea; rezervă un ID de asset și generează un SAS HTTPS, scurt, doar pentru uploadul acelui blob.
2. Browserul execută PUT către `uploadUrl`, cu `x-ms-blob-type: BlockBlob` și `Content-Type`. Blob CORS trebuie să permită originea exactă a adminului și headerele necesare. Nu se trimit cookie-uri SWA la Blob.
3. Endpointul `complete` verifică existența, dimensiunea și tipul efectiv; returnează `{ id, url, kind, contentType, bytes }`.
4. UI-ul salvează numai ID-ul assetului în proiect. Nu stochează SAS-ul în metadatele video.

Anularea sau eroarea poate lăsa un upload rezervat/abandonat. Backendul are nevoie de curățare periodică a acestor asseturi.

## Publicare

`Publication` conține `id`, `revision`, `status` (`building`, `published`, `failed`), `startedAt`, opțional `finishedAt`, `count` și `message`. POST-ul trebuie să revină imediat după acceptarea jobului. UI-ul recitește snapshotul cât timp starea este `building`; nu ține deschis un request pe durata build-ului.

Callbackul CI nu este apelat de browser și trebuie securizat separat. Backendul trebuie să asocieze callbackul cu jobul și revision-ul corect; un build vechi nu trebuie să marcheze o versiune mai nouă drept publicată.

## Erori

Folosește 401 pentru sesiune absentă/expirată, 403 pentru rol insuficient, 404 pentru resurse inexistente, 409 pentru conflicte și 422 pentru validare. Clientul afișează mesaje generale pentru celelalte erori. Mesajele de validare per câmp și controlul concurenței vor fi extinse odată cu implementarea API-ului. Nu include secrete în răspunsuri.
