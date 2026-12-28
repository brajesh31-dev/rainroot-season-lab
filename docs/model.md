# Toy model and assumptions
A 30-day season has a soil water store in the range 0–100 (illustrative mm-equivalent), and a reservoir of 180 mm-equivalent. Initial soil water is 55. Each decision chooses 0, 8, 16 or 24 provided the remaining reservoir suffices. No reservoir refill is modeled.

For weather rainfall R, temperature T and sunlight H, irrigation I and soil water S:

- Evaporation E = clamp(1.8 + 0.24(T − 12) + 0.44H, 0, 20).
- Drainage D = max(0, S + R + I − 100).
- New soil S' = clamp(S + R + I − E − D, 0, 100).
- Reservoir decreases by I.
- Moisture factor M falls with distance from the crop's illustrative ideal soil value.
- Thermal factor Q falls when temperature is outside the illustrative range.
- Light factor L = clamp(H / 7, 0, 1).
- Daily growth = (100/30) M Q L; cumulative growth sums daily values.
- Stress index adds 1 − M Q. Seasonal score = clamp(0.85 × cumulative growth + 15 × remaining reservoir/180, 0, 100).

Values round to two decimals in the model. These heuristics are created for teaching, not validated biophysical equations. They are not actual crop water requirements or instructions for agriculture. Use the exact model source as authoritative.
