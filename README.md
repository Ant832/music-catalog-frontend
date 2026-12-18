# Music Catalog Frontend

A lightweight web frontend for Music Catalog API, built with **Vite + React + TypeScript** and configured for deployment on **GitHub Pages**.

## Features

- Paginated sidebar with debounced name filtering.
- View artist albums, select an artist to view their discography.
- View album tracklists, select an album to see its songs in track order with formatted durations and total runtime.
- Search songs by title, case-insensitive, debounced, paginated search showing song, artist, album, track number, and length. Press `/` from anywhere to focus search. Click a search result to jump straight to its album tracklist with that track highlighted.
- API connection manager shows live /health status in the header and lets users configure or override the API base URL and X-API-Key at runtime.
- Deep links & responsive layout uses hash routing (#/artists/1/albums/2, #/search?q=midnight) so refreshes and Back/Forward navigation work cleanly on static GitHub Pages hosting.

## Local Development

### Prerequisites

- Node.js 20+ (and npm)
- Running instance of music-catalog-API (default http://localhost:8000)

### Setup

```bash
npm install
cp .env.example .env.local
```

Edit .env.local to point at backend:

```env
VITE_API_URL=http://localhost:8000
VITE_API_KEY=your-api-key
```

Start the dev server:

```bash
npm run dev
```

Or leave .env.local empty and enter the API URL and key directly via the Set API key button in the app header.

## Project Structure

```text
src/
├── types/
│   └── catalog.ts          # TypeScript interfaces matching FastAPI responses
├── lib/
│   ├── api.ts              # Typed fetch client, X-API-Key header, ApiError parsing
│   └── format.ts           # Duration, runtime, initials, and deterministic cover hashing
├── hooks/
│   ├── useApiConfig.ts     # Env defaults + localStorage runtime override
│   ├── useDebouncedValue.ts# Debounce helper for live filter & song search inputs
│   ├── useHealthCheck.ts   # Liveness check against GET /health
│   ├── useArtists.ts       # Paginated artist browsing & name filter
│   ├── useArtistAlbums.ts  # Artist + albums loader with AbortController
│   ├── useAlbumSongs.ts    # Album + ordered songs loader with AbortController
│   ├── useSongSearch.ts    # Paginated song title search (skips empty query)
│   └── useHashRoute.ts     # Hash-based routing compatible with GitHub Pages
├── components/
│   ├── Header.tsx          # Brand button, global song search, API status trigger
│   ├── ConnectionModal.tsx # Configure API URL/key and test /health
│   ├── ArtistList.tsx      # Sidebar artist list with filter & pagination
│   ├── AlbumGrid.tsx       # Artist header + album cards grid
│   ├── SongList.tsx        # Album header + tracklist table with highlight support
│   ├── SongSearchResults.tsx # Paginated search results linking to album tracklists
│   ├── AlbumCover.tsx      # Deterministic SVG/CSS vinyl cover artwork
│   ├── SearchBar.tsx       # Reusable search input with clear button & shortcut hint
│   ├── Pagination.tsx      # Prev / Next pagination control
│   ├── StateMessage.tsx    # Reusable empty state, error banner, and loading skeleton
│   └── Icons.tsx           # Lightweight inline SVG icons
├── App.tsx                 # Workspace state orchestration
├── main.tsx                # React entry point
└── index.css               # Design tokens, layout, and responsive styles
```

## Design

- No extra UI or router dependencies. Only react and react-dom ship at runtime. Hash routing avoids GitHub Pages 404 errors on refresh/deep links without needing 404.html hacks, and inline SVGs + CSS custom properties keep the bundle small and easy to read.
- Race-condition safety, data-fetching hooks use AbortController so rapid artist clicks or fast typing never overwrite newer responses with stale data.
- Graceful auth & cold-start handling, requests check X-API-Key, surface 401 errors with a direct "Set API Key" button, and call /health on load to indicate backend status (which also helps wake free-tier hosts like Render).
- Empty search guard, the backend returns 422 for /songs without q; useSongSearch skips the network call when the query is blank. 

## Future Improvements

- Add unit and component tests (Vitest + React Testing Library) and an end-to-end Playwright smoke test.
- Move the shared API key behind a tiny proxy/serverless function so it is never exposed in the client bundle.
- Add client-side caching (e.g. TanStack Query) for visited artists and albums to reduce repeat requests.
- Add keyboard arrow navigation in the artist list and tracklist, plus sort controls for albums and search results.
