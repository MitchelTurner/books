# Folio

A writing desk for people making a book.

- **Manuscript** keeps chapters, people, places, and threads in one binder, with a search across the draft.
- **Format** previews the book as a standard manuscript, a paperback interior, or a reading copy, and downloads HTML or plain text.
- **Craft** reads the draft and suggests what to change in the story: the next scene, a missing confrontation, a soft ending, a chapter that is still a sketch.
- **Fieldwork** suggests things to go and do so the book gets stranger and more specific. Run for a small office. Talk to a thought leader who would argue with the book. Work a shift. Sit through the meeting.
- **Goals** tracks a daily word count, a deadline, a streak, and the pace that finishes the draft.
- **Publishers** ranks houses against the book’s genre and length, and points at the pages authors actually use to find an agent. It is a reading list. Guidelines change, and a match is not an invitation.
- **Press** is a print-on-demand API. `POST /api/v1/print` prices a book from the Folio Press rate card and stores a ticket for the signed-in writer. A production plant is not connected.

The sample on a new shelf is *Salt Seat*, a short coastal draft, so the desks are not empty.

Manuscripts stay in the browser and sync to the signed-in writer’s database when Folio is hosted. Preview traffic is stored apart from the live desk.

## API

All of these require the signed-in writer.

- `POST /api/v1/print` with `title`, `author`, `trim` (`5x8`, `5.5x8.5`, `6x9`), `binding` (`paperback`, `hardcover`, `coil`), `paper` (`cream`, `white`), `interior` (`bw`, `color`), `quantity` (1–200), and `words` or `text`.
- `GET /api/v1/print` and `GET /api/v1/print/{id}`
- `POST /api/v1/print/{id}` with `{ "status": "ordered" }`
- `GET /api/v1/rate-card`
- `GET /api/v1/openapi.json`
- `POST /api/v1/craft`, `POST /api/v1/fieldwork`, `POST /api/v1/publishers` with a manuscript JSON body

The rate card is Folio’s own (`folio-press-2026`): a minimum of 24 pages, black-and-white pages at $0.015, color at $0.049, plus binding and an estimated shipping line of $4.25 + $0.35 per copy.

## Develop

```bash
npm install
npm run dev
```

`npm test` checks the craft notes, fieldwork ranking, publisher matching, and the rate card. `npm run build` only builds the app. Database migrations run as the Railway pre-deploy command (`npm run migrate`), because `postgres.railway.internal` is not reachable while the image is building.
