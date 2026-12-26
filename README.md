# Empire

A phone-first strategy game in the spirit of Civilization: one city at first, later a realm run through mayors, generals, scouts and a council. Single player, no server.

- [DESIGN.md](DESIGN.md): decisions, every rule and number, balance, limits and open questions
- [AGENTS.md](AGENTS.md): rules for builders
- [ROADMAP.md](ROADMAP.md): what comes next

## Run it

No build step and no dependencies. Serve the folder and open it; saves need a web address, not `file://`:

    python3 -m http.server 8123

## Test it

    node test.js                              # rules, every map size, every nation, battles, old saves
    node sim.js 60 sensible 1                 # win rates for a scripted ruler
    node battlesim.js                         # battle match-ups

`sim.js` takes: games, style (idle, away, scholar, warlord, sensible, conqueror, lead, trade, culture, peace, schemer), level (0 to 2), turns (70, 150, 250 or 400), map (random, wide, europe, europe2), nations (classic, any, or ids like rome+france+spain), era (mix, punic, cross, armada), number of rivals. Set `FROM` to skip games, so a long run can be split. `node test.js 1/4` runs a quarter of the checks.

## Files

| File | Holds |
| --- | --- |
| engine.js | Rules, nations, maps, rivals, council. No screen code |
| battle.js | Battles fought company by company |
| ai.js | Optional Claude negotiation and typed orders |
| ui.js, style.css, index.html | The phone screens |

## Credits

- Coastlines on the Europe maps and the later town names come from [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain.
- Figtree and Grenze load from Google Fonts, under the SIL Open Font License.
- Freeciv informed the shape of the rules. None of its code or art is used.
