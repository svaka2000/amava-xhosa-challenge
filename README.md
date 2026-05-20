# Amava — The Xhosa Challenge

> *Amava* (a-MA-va) is isiXhosa for "experience" / "accumulated knowledge."

A projector-friendly, class-played review game for a 10th-grade AP World
History unit on the Xhosa people. One screen, displayed at the front of
the room; one host driving the keyboard; the whole class — split into
2–10 teams — argues, drags, sorts, and learns out loud.

**Six rounds, ~6–10 minutes each, fits inside one class period.**

| Round | Mode | AP-skill |
| ----- | ---- | -------- |
| 1. The Timeline | Drag events into chronological slots | Sequence reasoning, cause-and-effect |
| 2. Two Truths and a Distortion | Spot the biased / stereotyped claim | Source criticism (HIPA) |
| 3. Build the Umzi | Drag tiles into the Xhosa social hierarchy | Structural reasoning |
| 4. Resistance Match | Match movements → strategies → figures | Comparative analysis |
| 5. Decode the Beads | Read beadwork as a symbolic language | Symbolic literacy |
| 6. Pronounce It | Class says ten Xhosa terms aloud; host reveals the phonetic | Language engagement |

---

## Run it

```bash
npm install     # one time
npm run dev     # http://localhost:5174
```

Or build static files for a USB stick, classroom laptop, or any free
static host:

```bash
npm run build   # → dist/  (runs offline, no backend)
npm run preview # quick local preview of the build
```

**Tests:**

```bash
npm test
```

36 tests cover the correctness of every round (the game cannot mark a
wrong answer right), the game state machine, and the drag-and-drop
foundation.

---

## How to host a class

1. Plug a laptop into the projector. Open the game.
2. On the setup screen, pick **2–10 teams**, type team names, and start.
3. The class plays as a group; one person (you, or a student host) drives.
4. After each correct placement / pick, click a team's **+1** to credit
   the team that argued the right answer. (Skip if no team led.)
5. Press **`?`** any time to see all keyboard shortcuts.

### Keyboard

| Key | Action |
| --- | ------ |
| `?` | Show / hide help |
| `N` or `→` | Advance to next round |
| `R` | Reset the current round |
| `M` | Toggle audio |
| `Tab` | Move between cards and slots |
| `Enter` / `Space` | Pick up a card, or drop on the focused slot |
| `Esc` | Cancel a picked-up card |

### Mid-game safety

* **An accidental refresh does not wipe a live game** — scores, team
  names, the round you're on, and your preferences are saved to the
  browser's local storage.
* **`Reset round`** restarts the current round only, keeping scores.
* **`End game`** asks before wiping everything.

---

## Editing content (this is for the student team)

**All game content lives in [`src/content/`](src/content/) — five plain
TypeScript files, one per round. You do not need to touch any other
file to fix a fact, change a date, or add a question.** Every file is
heavily commented; each entry is a small object that says, in plain
English, what to put on a card.

```
src/content/
  round1-timeline.ts        Events + dates + "why this is here" notes
  round2-distortions.ts     Statement triplets (2 truths + 1 distortion)
  round3-structure.ts       Hierarchy tiles + correct tier + notes
  round4-resistance.ts      Anchors + strategies + figures + contrasts
  round5-beadwork.ts        Bead legend + decode piece + identity pieces
  round6-pronunciation.ts   Xhosa words + anglicized phonetics + meanings
```

### Candy prize

The setup screen and final screen both display a candy banner. To change
the prize text (or remove the banner entirely), edit the
`setup__prize` block in [`src/components/setup.ts`](src/components/setup.ts)
and the `final__candy` line in [`src/components/finalScreen.ts`](src/components/finalScreen.ts).

### Examples

**Fix a date in Round 1:** open
[`src/content/round1-timeline.ts`](src/content/round1-timeline.ts) and
change the `year` field on the event. Don't forget to update the
`slotLabel` (what's displayed above the slot) to match.

**Add a new triplet to Round 2:** add a new object to the
`DISTORTION_TRIPLETS` array. It must have **exactly two `truth`
cards and one `distortion` card**, or the round refuses to load.
Always fill in `biasType` (what *kind* of bias this distortion
models — "Dehumanizing language", "Erasing agency", etc.) and a
`why` paragraph that explains the answer to the class.

**Change a piece of beadwork in Round 5:** edit the `beads` array in
`DECODE_PIECE` (or any identity option). Each bead is a `{ row, col,
color, shape }` — colors are `white | blue | green | red | black`,
shapes are `circle | diamond | zigzag | triangle`. The canvas renderer
will pick up the change automatically.

**After any edit:**

```bash
npm test          # confirms correctness logic still holds
npm run dev       # see your changes in the browser
```

When you change a factual claim, also update
[`CONTENT-NOTES.md`](CONTENT-NOTES.md) with the source so the next
person to edit it can verify.

---

## Project layout

```
amava-xhosa-challenge/
  src/
    main.ts                 entry — routes between setup → playing → final
    state/   game.ts        teams, scores, round progression, localStorage
    content/ round{1..5}-*  EDITABLE source-of-truth data files
    rounds/  round{1..5}.ts the interaction + correctness check for each round
    components/             setup screen, scoreboard, host bar, help, card
    dragdrop/ draggable.ts  shared mouse + touch + keyboard drag utility
    render/   beadwork.ts   canvas renderer for Round 5
    styles/   tokens.css    palette, type scale, motion tokens
              app.css       layout & components
  index.html
  package.json
  README.md  DESIGN.md  DECISIONS.md  CONTENT-NOTES.md
```

---

## License & spirit

Built as a classroom artifact for an AP World History unit. The
visual language draws geometric inspiration from Xhosa beadwork
(zig-zags, diamonds, the legend's color palette) — never sacred or
sensitive imagery, never caricature. The game celebrates correct
reasoning, not flash; it must remain appropriate for serious
historical material (colonial violence, apartheid).
