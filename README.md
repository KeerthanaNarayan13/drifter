# DRIFT · Travel Log

A fully dark-mode travel diary app with an interactive neon world map, timeline view, and travel detail popups.

![DRIFT](https://img.shields.io/badge/DRIFT-Travel%20Log-00ffd5?style=for-the-badge&labelColor=000000)

## Features

- **Interactive World Map** — Canvas-rendered world map on pure black background with thick neon teal continent borders and country borders that appear on zoom
- **Pan & Zoom** — Scroll to zoom, click-drag to pan. Smooth D3-powered transforms
- **Travel Markers** — Purple neon dots at each destination with hover tooltips showing city, country, and dates
- **Timeline View** — Browse travel history by year with calendar grids. Travel dates circled in purple neon
- **Travel Details** — Click any marker or date to open a detail popup with notes, photos, and edit/delete options
- **Add/Edit Trips** — Form to log new trips or edit existing ones
- **Fully Dark Mode** — Pure black background with neon teal and purple accents throughout

## Tech Stack

- **React 18** — Component architecture with hooks
- **D3.js** — Map projection (Natural Earth), zoom/pan behavior, GeoJSON rendering
- **Vite** — Fast development server and build tool
- **Canvas API** — Hardware-accelerated map rendering with glow effects

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
drift-travel-diary/
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── README.md           # This file
└── src/
    ├── main.jsx        # React DOM mount
    └── App.jsx         # Full application (map, timeline, popups, forms)
```

## Sample Data

The app ships with 8 sample trips from London to various destinations (Tokyo, Reykjavik, Marrakech, New York, Lisbon, Kyoto, Cape Town, Buenos Aires). This data is defined in `src/App.jsx` in the `TRAVELS` array and can be replaced with API-backed data when porting to Node.js.

## Map Data

The world map uses [Natural Earth](https://www.naturalearthdata.com/) TopoJSON data via the `world-atlas` npm package CDN. Two layers are rendered:

1. **Land** — Merged continent outlines with thick neon teal strokes and glow
2. **Countries** — Individual country borders that fade in at zoom level 2×+

## Future: Node.js Backend

The component structure is designed for easy porting to a full-stack app:

- `TRAVELS` array → REST API / database
- `DEST_COORDS` → Geocoding API lookup
- Photo URLs → File upload / cloud storage
- User settings → Auth + user preferences table

## License

MIT
