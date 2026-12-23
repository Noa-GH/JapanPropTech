# JapanPropTech: Progress Journal

A running journal of how this project is being built: what I did, what I decided, and what I learned.
I'm relearning the MERN stack (MongoDB, Express, React, Node) by building this, at about **8 hours a week**.

## Goal
Build an MVP that lets a user search for a location in Japan, pulls housing data for it from a public API,
stores and shapes that data on a backend, and shows it in a React UI.

## Plan
The full plan lives in the GitHub issues and milestones (one milestone per block).
The MVP path is Blocks 0, 1, 2, 3 and 6. Auth (Block 4), TypeScript (Block 5) and testing/deploy (Block 7) come after.

| Block | Topic | MVP? |
|---|---|---|
| 0 | Blueprint and setup | Yes |
| 1 | JavaScript core: explore the data API, geocoding, transforms | Yes |
| 2 | Express API | Yes |
| 3 | MongoDB and Mongoose | Yes |
| 4 | Auth and security | Later |
| 5 | TypeScript migration | Later |
| 6 | React UI | Yes (skipping the auth UI) |
| 7 | Testing and deploy | Later |

## Decisions
| Date | Decision | Why |
|---|---|---|
| 2026-12-15 | Data source is still open: MLIT Real Estate Information Library (reinfolib) or e-Stat, Japan's national statistics portal | The Block 1 issues assumed reinfolib. I have used e-Stat before, but it is more enterprise-oriented. I'll read both sets of docs and pick whichever fits the MVP, and I may look elsewhere if neither does. |
| 2026-12-23 | The data source is the MLIT Real Estate Information Library (reinfolib) API, and my API key has been granted access. This settles the 15 Dec question | It has the data the MVP needs: transaction prices, land prices, zoning and hazard layers. Sales are placed at the nearest station, so the app shows sales around stations |
| 2026-12-15 | Each part of the codebase gets its own README (frontend, backend, plus utilities and technical deep dives) | Keeps documentation next to the code it describes. |

## Weekly log
Newest first. Hours are rough.

### Week 1 (starting 18 Dec 2026)
**Focus:** project setup and first commits (Block 0), then a first look at the data source docs.

| Date | Hours | What I did | What confused me |
|---|---|---|---|
| 18 Dec | 1 | Applied for the MLIT reinfolib API key (step 0.1). Receipt confirmed; review takes up to 5 business days. | The Public APIs they have might not be what I need for this project, but waiting on full access first. |

**Week 1 total:** 0 / 8 h

## Open questions
- What are the MVP's search inputs (address, municipality, map click)?
