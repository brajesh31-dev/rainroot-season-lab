# Rainroot Season Lab
A playable, original agricultural learning simulation. Explore 30 days of weather, soil and reservoir decisions without installing anything.

[Play the lab](https://brajesh31-dev.github.io/rainroot-season-lab/) · [Toy model](docs/model.md) · [Data and provenance](docs/data.md) · [Accessibility](docs/accessibility.md)

![Original illustrated fictional field](assets/field.webp)

## Contents
- [What you can do](#what-you-can-do)
- [Run locally](#run-locally)
- [Architecture](#architecture)
- [Evaluation](#evaluation)
- [Deployment](#deployment)
- [Limitations](#limitations)

## What you can do
| Feature | Behavior |
|---|---|
| Choose crop | Beans, rye and squash toy parameter sets |
| Choose season | Mixed, dry and wet deterministic synthetic weather |
| Irrigate | 0, 8, 16 or 24 mm-equivalent per day, constrained by reservoir |
| Advance | Updates soil, drainage, growth and cumulative stress |
| Undo | Replays previous decisions from the start to restore exact state |
| Timeline | Inspect any recorded day's water balance |
| Import | Validates exactly 30 daily CSV rows before changing state |
| Export | Downloads complete season state and weather history as JSON |
| Reset | Fresh season, no network required |

## Run locally
Use Node.js 22+ for tests. No runtime dependencies.

```sh
python3 -m http.server 8000
node --test tests/*.test.mjs
node --check app.mjs
```

## Architecture
```mermaid
flowchart TD
  A[Seeded or imported weather] --> B[Validated 30-day series]
  C[Crop and irrigation choice] --> D[Pure daily transition]
  B --> D
  D --> E[Soil / reservoir / growth]
  E --> F[History and field timeline]
  F --> G[Local JSON export]
  F --> H[Undo: replay previous choices]
```
`model.mjs` contains the toy deterministic arithmetic; `app.mjs` renders browser controls and manages state, `index.html` and CSS define a responsive field book. `assets/weather-example.csv` is synthetic and follows the import format exactly.

## Evaluation
Automated tests cover seeded repeatability, all 9 crop/weather pairs, 30-step completion, reservoir accounting, exact undo, invalid irrigation and malformed inputs. Tests are about software behavior only, not predictive validity.

## Deployment
GitHub Pages using the provided Actions workflow. No account or API key is needed. The deployment includes the static site and original illustrative asset.

## Limitations
All default weather is synthetic; imported weather is user-provided. This is not a calibrated crop model, satellite data product, forecast, irrigation recommendation or real agricultural decision aid. Inspiration: [NASA Space Apps 2025 Farm Navigators challenge](https://www.spaceappschallenge.org/2025/challenges/nasa-farm-navigators-using-nasa-data-exploration-in-agriculture/). Not a NASA submission, affiliated project or use of NASA observations.

Original code by Brajesh Kumar · MIT.
