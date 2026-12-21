# DiCRA Yield Estimation Dashboard

Crop yield estimates by village and district, by crop, season and model.
Live at [dicra.nabard.org/cropyield](https://dicra.nabard.org/cropyield/).

## Features

- Yield map by village insurance unit or by district
- Filters for state, crop, season and model
- Compare two selections and export the figures to Excel
- Methodology page that explains the models

## Architecture

```mermaid
flowchart LR
    user[Browser] --> app[React app]
    app -->|yield by village and district, PMTiles| data[Object storage behind a CDN]
    app -->|village search lists, JSON| app2[Files in public/search]
```

The app is a static single page application and has no API. Every combination of state, crop and boundary is one PMTiles archive, and the map reads only the tiles it shows. Village names for the search box are JSON files served with the app.

| Folder | What it holds |
|---|---|
| `src/pages/Home` | map page and filters |
| `src/pages/Methodology` | how the estimates are made |
| `src/components/Maps` | yield map and basemaps |
| `src/components/DialogBoxes` | compare dialog and introduction |
| `src/lib/exportXlsx.ts` | Excel export |
| `public/search` | village lists by state |

## Technology stack

| Area | Used |
|---|---|
| Language | TypeScript 5.8 |
| Framework | React 19, React Router 7 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Maps | MapLibre GL JS 6, react-map-gl, PMTiles |
| Charts | Recharts |
| Export | write-excel-file |

## Run it locally

You need Node.js 22 or 20.19 and later.

```bash
npm install
npm run dev
```

This app needs no keys.

## Build

There are two build targets, each with its own committed settings file that holds public addresses only.

```bash
npm run build:prod       # reads .env.production, writes dist/
npm run build:preprod    # reads .env.preprod, writes dist-preprod/
```

Each build ends with `scripts/check-build.mjs`, which stops when a required setting is missing or when the output belongs to the other target.
To host your own copy, change the addresses in the settings files and the base path in `package.json`, and replace the analytics IDs in `index.html` with your own.

## Licence

The code is under the [MIT licence](LICENSE). Names, logos, fonts and third party data keep their own terms.
