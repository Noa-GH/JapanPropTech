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
    routes["Routes<br/>/api/geocode<br/>/api/profile"]
    ingest["Ingestion module<br/>MlitClient, GSI client,<br/>raw to normalized transform"]
  end

  shared["packages/shared<br/>Zod schemas and types"]

  subgraph atlas["MongoDB Atlas"]
    raw[("raw_ingest<br/>untouched API responses")]
    norm[("Normalized collections<br/>GeoJSON points, 2dsphere index")]
  end

  gsi["GSI address search<br/>(国土地理院, no key)"]
  mlit["MLIT reinfolib API<br/>(key in server env only)"]

  web -- "HTTP / JSON" --> routes
  routes --> ingest
  routes -- "$near queries" --> norm
  ingest --> gsi
  ingest --> mlit
  ingest -- "save raw" --> raw
  ingest -- "upsert" --> norm
  shared -.-> web
  shared -.-> routes
```

| Part | Job |
|---|---|
| **Web app** (`apps/web`) | Sends the address, then shows the profile cards and the map. It never talks to MLIT directly. |
| **Routes** (`apps/server`) | The only public entry point. Validates queries and returns JSON. |
| **Ingestion module** (`apps/server`) | All outside calls live here: geocoding, MLIT tile fetches and the raw to normalized transform. A worker script can reuse it later to preload areas. |
| **packages/shared** | Zod schemas, so the web app and the server agree on every data shape. |
| **MongoDB Atlas** | `raw_ingest` keeps responses as they came. The normalized collections hold clean records with GeoJSON points, so `$near` can find what is close to an address. |
| **GSI and MLIT** | The two public data sources. The MLIT key stays in the server's environment variables and never reaches the browser. |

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
  G-->>S: lat, lng
  S-->>W: { lat, lng }
  W->>S: GET /api/profile?lat=&lng=
  S->>D: Is this area already stored?
  alt Not stored yet
    S->>S: Convert lat, lng to map tiles (z/x/y)
    S->>M: Fetch each tile layer
    M-->>S: GeoJSON features
    S->>D: Save raw, then upsert normalized
  end
  S->>D: $near queries (sales, land prices, zoning, hazard)
  D-->>S: Nearby records
  S-->>W: One location profile
  W-->>U: Cards and map
```

## Later

- **Worker:** a script that runs the same ingestion module on a schedule (node-cron) to preload areas.
- **Auth:** users and saved buildings (Block 4) add a users collection and JWT middleware in front of the routes.
