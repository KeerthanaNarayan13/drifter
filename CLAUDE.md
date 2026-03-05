# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build to dist/
npm run preview  # Preview production build
```

No test or lint scripts are configured.

## Architecture

The entire app is a single file: `src/App.jsx` (~710 lines). There is no routing, no backend, no state management library — all state lives in React hooks within `TravelDiaryApp`.

**Rendering**: The world map is drawn on an HTML `<canvas>` using D3 for projection math and custom TopoJSON decoding (`decodeTopo`). All map rendering is imperative (`draw()` callback), not declarative React. D3 zoom/pan is applied directly to the canvas element.

**Design tokens** are declared at the top of the file (lines 4–18) as constants (`NEON_TEAL`, `NEON_PURPLE`, `BG`, `CARD`, etc.) and consumed via inline styles throughout every component. There is no CSS file or CSS-in-JS library.

**Data**: Sample trips are hardcoded in `TRAVELS` and destination coordinates in `DEST_COORDS`. Everything is in-memory with `useState`.

**Key components** (all in App.jsx):
- `WorldMap` — Canvas map with D3 Natural Earth projection, zoom/pan, hit detection for markers, and tooltip
- `TimelineView` / `YearBlock` / `MonthBlock` — Calendar grid showing trips by year/month
- `TravelDetail` — Read-only popup with photos carousel
- `TravelForm` — Add/edit trip form
- `TravelDiaryApp` — Root component, layout, and all state

**TopoJSON** is fetched at runtime from jsDelivr CDN (`countries-110m.json`), with an unpkg fallback.
