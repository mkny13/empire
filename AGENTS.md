# For builders

Read DESIGN.md first. It records what the owner decided; do not reopen those decisions in code.

- Everything must work with buttons alone. Typed orders and Claude are optional extras, off by default.
- Use real history. No invented nations, people or places.
- Rules live in engine.js and battle.js and never touch the page, so they can run in node. The state is plain JSON.
- Rivals play by the player's rules. Difficulty changes what rivals earn.
- A battle left to the general must be won about as often as its card says. Player decisions may beat that.
- The scripts are plain `<script>` files that share one scope: a top-level name in one file must not be reused in another (`open`, `busy`, `table`, `s`, `cam` and `plan` belong to ui.js).
- Changing the saved state means raising `v` and extending `migrate`, so older saves still open. The save key is `writ-save-1`.
- Text from Claude is untrusted: escape it, and send orders through `command()` and deals through `legal`, `appraise` and `seal`.
- Run `node test.js` before finishing. After a balance change, also run `sim.js` at all three levels and update the numbers in DESIGN.md.
- Check screens at 360 px wide, in light and dark.
