# apps/server

The Express API. It is the only public entry point for data, and the only part of the app that
holds the MLIT API key. The ingestion module (GSI geocoding, MLIT tile fetches, the raw to
normalized transform) lives here too. See [docs/architecture.md](../../docs/architecture.md).

## Setup

1. Copy `.env.example` to `.env` in this folder and fill in the values.
2. From the repo root: `npm install`, then `npm run dev --workspace @japan-proptech/server`.

Built out in Block 2 (Express) and Block 3 (MongoDB).
