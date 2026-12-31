# Round Trip

**Play it: https://round-trip.peterweightman.com/**

A daily geography game. Everyone gets the same country each day, and plays five rounds for up to 500 points.

1. **Find the line (100).** Drag a line to the country's latitude. Three hints, in any order: the hemisphere (−5), the continent (−10), and whether it's above or below a line you choose (−15).
2. **Go round (100).** Name another country on that line. Farther and smaller scores more. You get three guesses: stick after a right one or try to beat it. Your best counts. A miss costs 15 points and an extra right answer costs 5. Miss all three and you score 0.
3. **Head to head (100).** Three quick comparisons between the two countries.
4. **Fly home (100).** Guess the distance between their capitals.
5. **Name them all (100).** Name every country on the line against the clock.

Scores and streaks are kept in the player's browser.

## Run it

There is no build step for the game itself. Serve the `docs` folder and open it:

```sh
python3 -m http.server -d docs
```

- `docs/index.html` is the whole game: styles, markup and script.
- `docs/places.json` holds the outlines, latitude lines and facts for each country and territory.
- Answers are the 193 UN members and two observers, Kosovo, Taiwan, Western Sahara and 41 territories. Only countries come up as the country of the day.
- `CHANGELOG.md` lists what changed in each version. Add to it with every release.
- `data/` builds `places.json`. Run `npm install && npm run build` there after changing `capitals.json`, `facts.json` or `territories.json`.

In `docs/index.html`, changing the number in `rng(…)` inside `pick()` reshuffles the order of countries. Changing `KEY` clears everyone's saved games.

## Publish it

GitHub Pages serves the `docs` folder on `main`, so each push goes live. To set it up, open **Settings > Pages**, deploy from a branch, and choose `main` and `/docs`.

`wrangler.jsonc` is there for Cloudflare Workers too: connect the repo with no build command and `npx wrangler deploy` as the deploy command.

## Data sources

- Country outlines: [Natural Earth](https://www.naturalearthdata.com/) through [world-atlas](https://github.com/topojson/world-atlas), public domain
- Population, GDP per person, highest points, borders and most capital city populations: CIA World Factbook through [factbook.json](https://github.com/factbook/factbook.json), public domain
- Capital coordinates: [GeoNames](https://www.geonames.org/), CC BY 4.0
- Climate averages: Wikipedia's lists of cities by [temperature](https://en.wikipedia.org/wiki/List_of_cities_by_average_temperature) and [precipitation](https://en.wikipedia.org/wiki/List_of_cities_by_average_precipitation) (CC BY-SA 4.0), WMO 1991–2020 normals, and [GeoRank.place](https://georank.place) (CC BY 4.0)

Values listed under `est` in `facts.json` are rough estimates, and the game shows them as "about".

## Replaying a day

Add `?debug` to the address to replay today, or `?debug=5` for day 5. Nothing played there is saved, so real scores are safe.

## Versions

The version is `VERSION` in `docs/index.html`, and players see it at the bottom of Rules. Raise it with every release: `1.1` for something new, `1.0.1` for a fix.
