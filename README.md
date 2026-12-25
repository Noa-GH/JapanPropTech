# JapanPropTech

Type in a Japanese address and get a plain-English profile of the location around that building:
what property around the nearest stations has sold for, what the land is zoned for, and whether it sits in a hazard zone.

> **Status:** early build. I'm relearning the MERN stack (MongoDB, Express, React, Node) by building this,
> one block at a time. Follow along in [PROGRESS.md](PROGRESS.md) and the
> [milestones](https://github.com/Noa-GH/JapanPropTech/milestones).

## The problem

Japan publishes a lot of useful public data about property: real transaction prices, official land prices,
zoning, flood and landslide risk, and nearby schools and facilities. But it is hard to use if you are not
a local:

- It lives on Japanese-language government portals and map layers, full of legal and planning terms
  (for example 第一種低層住居専用地域, a "Category 1 low-rise exclusive residential zone").
- It is split across many datasets, so answering a simple question like "what is the area around this
  building like?" means checking several maps and tables by hand.
- Listing sites show what is for sale or rent, not the public context around it.

## Who it's for

- **People moving to Japan from abroad** who are comparing neighborhoods before they rent or buy.
- **Foreign residents already in Japan** who want to check a specific building before signing anything.
- **International buyers and investors** who want a quick, translated first look at an address.

## MVP

The MVP answers one question: *"What is the area around this address like?"*

1. **Address search.** Enter a Japanese address and the app finds its location
   (geocoded with the GSI 国土地理院 address search API).
2. **Location profile** for that point, built from the MLIT Real Estate Information Library API:
   - **Transaction prices:** recent sales around the nearest stations, with average price per m² by year.
     MLIT places each sale at its nearest station, not at the property.
   - **Official land prices:** the nearest published land price points.
   - **Zoning:** what the land is zoned for, with English labels next to the Japanese terms.
   - **One risk or amenity layer:** flood zones or nearby schools.
3. **Map view:** the building marker plus nearby stations and their sales.
4. **Server-side API:** every MLIT call goes through the Express backend, so the API key never reaches
   the browser. Responses are cached in MongoDB so repeat searches are fast and the API isn't overloaded.

### Out of scope

These are not part of this project:

- Property listings, rent availability or any live "for sale / for rent" data
- Price predictions, valuations or investment advice
- Booking viewings, contacting agents, or any buying or renting transactions
- Locations outside Japan
- A native mobile app

These come after the MVP, not in it:

- User accounts and saved buildings (Block 4)
- The TypeScript migration (Block 5)
- Automated tests and a public deployment (Block 7)

## Planned stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, React Router, Tailwind, TanStack Query, MapLibre GL, Recharts |
| Backend | Node.js, Express |
| Database | MongoDB Atlas with Mongoose (GeoJSON points and geo queries) |
| Data sources | MLIT Real Estate Information Library API, GSI address search API |

Setup steps, screenshots and an architecture diagram will be added as the build moves along.

## Data sources and credit

- [MLIT Real Estate Information Library (不動産情報ライブラリ)](https://www.reinfolib.mlit.go.jp/)
- GSI (国土地理院) address search API

このサービスは、国土交通省の不動産情報ライブラリのAPI機能を使用していますが、提供情報の最新性、正確性、完全性等が保証されたものではありません

*(This service uses the API of MLIT's Real Estate Information Library, but the freshness, accuracy and
completeness of the information provided are not guaranteed.)*

## License

[MIT](LICENSE)
