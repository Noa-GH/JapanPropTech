# Architecture

This is the plan for the MVP: type in a Japanese address and get a profile of the area around it.
It covers roadmap step 0.4. The diagrams use [Mermaid](https://mermaid.js.org/), which GitHub renders.

## The parts

```mermaid
flowchart LR
  subgraph browser["Browser"]
    web["Web app<br/>apps/web<br/>React + Vite"]
  end

  subgraph server["API server: apps/server (Express)"]
    routes["Routes<br/>/api/geocode<br/>/api/profile<br/>/api/transactions"]
    ingest["Ingestion module<br/>MlitClient, GSI client,<br/>raw to normalized transform"]
  end

  shared["packages/shared<br/>Zod schemas and types<br/>(from Block 5)"]

  subgraph atlas["MongoDB Atlas"]
    raw[("raw_ingest<br/>untouched API responses")]
    norm[("Normalized collections<br/>GeoJSON points and polygons,<br/>2dsphere index")]
    cover[("tile_coverage<br/>what has been fetched, and when")]
  end

  gsi["GSI address search<br/>(国土地理院, no key)"]
  mlit["MLIT reinfolib API<br/>(key in server env only)"]

  web -- "HTTP / JSON" --> routes
  routes --> ingest
  routes -- "geo queries" --> norm
  ingest --> gsi
  ingest --> mlit
  ingest -- "save raw" --> raw
  ingest -- "upsert" --> norm
  ingest -- "check and mark" --> cover
  shared -.-> web
  shared -.-> routes
```

| Part | Job |
|---|---|
| **Web app** (`apps/web`) | Sends the address, then shows the profile cards and the map. It never talks to MLIT directly. |
| **Routes** (`apps/server`) | The only public entry point. Validates queries and returns JSON. |
| **Ingestion module** (`apps/server`) | All outside calls live here: geocoding, MLIT tile fetches and the raw to normalized transform. A worker script can reuse it later to preload areas. |
| **packages/shared** | Zod schemas, so the web app and the server agree on every data shape. Arrives with the TypeScript migration (Block 5). |
| **MongoDB Atlas** | `raw_ingest` keeps the latest response for each tile. The normalized collections hold clean records with GeoJSON geometry. `tile_coverage` records what has already been fetched. |
| **GSI and MLIT** | The two public data sources. The MLIT key stays in the server's environment variables and never reaches the browser. |

## What the data can and cannot show

MLIT's transaction price points (XPT001) are placed at the **nearest station**, not at the property
([API manual](https://www.reinfolib.mlit.go.jp/help/apiManual/xpt001/)). So the profile shows
**recent sales around the nearest stations**, with one map marker per station. It cannot show
sales within a set distance of the address.

## What happens on a search

The server fetches MLIT data at search time and saves it, so the next search of the same area
comes straight from MongoDB. This pattern is called **cache-aside**.

```mermaid
sequenceDiagram
  actor U as User
  participant W as Web app
  participant S as API server
  participant G as GSI
  participant D as MongoDB
  participant M as MLIT

  U->>W: Enter a Japanese address
  W->>S: GET /api/geocode?q=address
  S->>G: Address search
  G-->>S: Matching places
  S-->>W: Matches with lat, lng
  W->>S: GET /api/profile?lat=&lng=
  S->>S: Work out the map tiles (z/x/y) covering the search area
  S->>D: Which layer tiles are covered and fresh?
  D-->>S: Coverage records
  loop Each missing or stale layer tile
    S->>M: Fetch the tile
    M-->>S: GeoJSON features, possibly none
    S->>D: Save raw, upsert normalized, then mark covered
  end
  S->>D: $near for stations and land prices, $geoIntersects for zoning and hazard
  D-->>S: Matching records
  S-->>W: One location profile, with a status for each section
  W-->>U: Cards and map
```

## Caching rules

| Rule | Why |
|---|---|
| `tile_coverage` has one record per layer, zoom, x, y and data period. | A tile can be empty, so having no records does not mean the tile was never fetched. |
| A tile is marked covered only after its save succeeds. | A failed fetch is retried on the next search. |
| Each record has `fetchedAt`, and tiles older than about 30 days are fetched again. | The data gets updated at the source. |
| Each normalized collection has a unique key. | Fetching a tile twice must not create duplicates. The key is chosen after checking the sample data. |
| Only the latest raw response is kept for each tile. | Free Atlas storage is small. |

## Queries

| Data | Query | Answers |
|---|---|---|
| Sales, land prices | `$near` | Which stations and price points are closest? |
| Zoning, flood zones | `$geoIntersects` | Which area contains this address? |

## Limits to design around

- **First search of an area:** a 500 m radius can touch 4 tiles at zoom 15, so 4 layers can mean
  16 MLIT calls. Run only a few at once and retry with backoff. MLIT publishes no numeric rate
  limit, but restricts heavy use.
- **Partial failure:** if one layer fails, return the other sections and say which one is missing.
- **Zoom levels:** each layer only serves certain zooms. Flood data (XKT026) is zoom 14 to 15.

## Later

- **Worker:** a script that runs the same ingestion module on a schedule (node-cron) to preload areas.
- **Auth:** users and saved buildings (Block 4) add a users collection and JWT middleware in front of the routes.
- **Before deploying:** check the separate licence terms that may apply to the zoning, flood and school layers.
