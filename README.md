# Pokédex

A Pokédex app built with Vue 3 that fetches live data from the [PokéAPI](https://pokeapi.co/). Built as a portfolio project to demonstrate async data handling, component design, and state management patterns in Vue.

## Features

- Browse all 151 Gen I Pokémon in a paginated grid
- Search by name with debounced input
- Filter by type (Fire, Water, Grass, etc.)
- Click any card to see full details: stats, abilities, height, weight
- Save favourites — persisted in `localStorage` so they survive a page refresh

## Tech Stack

| Tool | Purpose |
|---|---|
| Vue 3 + Composition API | Keeps logic close to where it's used; composables are easy to test and reuse |
| Vue Router | Gives each Pokémon a real URL (`/pokemon/pikachu`) for shareable links and browser history |
| PokéAPI | Free, no auth, well-documented — lets the project focus on frontend patterns |
| Vite | Fast dev server with HMR; integrates cleanly with the parent portfolio |

## Getting Started

```bash
# From the portfolio root — starts both servers
npm run dev:all

# Or run just the Pokédex
cd pokedex && npm run dev
```

The dev server runs at `http://localhost:5174`.

## Notable Implementation Details

### Parallel fetching with `Promise.all`

Each page shows 20 Pokémon. Rather than fetching them sequentially, all 20 requests fire in parallel — collapsing the wait time from `20 × latency` down to `1 × latency`.

### Client-side cache

A `Map` caches fetched Pokémon data for the session lifetime. Navigating back, switching filters, and loading more pages never re-fetch data that's already been loaded.

### Debounced search

Search input waits 300ms after the user stops typing before triggering a fetch, preventing unnecessary requests on every keystroke.

### Composable singleton for favourites

The `favourites` ref in `useFavourites.js` lives at module level, making it shared state across all components without needing Pinia or Vuex. Stored as a `Set` for O(1) lookups on every card render.

### Type filter

Selecting a type fetches `/type/{name}` from the API once, caches the result in a `Map`, then intersects with the full 151-name list using a `computed` property.

## Project Structure

```
pokedex/
├── src/
│   ├── composables/
│   │   └── useFavourites.js
│   ├── App.vue
│   └── main.js
├── index.html
└── package.json
```

## Portfolio Integration

During development the portfolio proxies `/pokedex/` traffic to this app's dev server. For production, `npm run build` from the portfolio root builds the Pokédex first, copies the output to `public/pokedex/`, then builds the portfolio — no manual steps required.
