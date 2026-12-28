# Data and import
The default scenes are deterministic seeded synthetic daily weather, generated locally. No NASA data is fetched or represented. The NASA Space Apps challenge is a project-idea reference only.

Input CSV has exactly this header:

```csv
day,rain,temperature,sun
```

Provide exactly 30 ordered rows, days 1–30, rain 0–100 mm, temperature −20 to 50 °C, sun 0–24 hours, finite decimals only. The example file is synthetic. Import starts a new season only after all rows validate; invalid files leave the current season intact. Export contains the complete local state including weather, all decisions and illustrative score. No upload or external storage.
