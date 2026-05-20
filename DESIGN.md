# DESIGN — How Amava's seven doctrine principles map to real features

The build prompt's Section 1 listed seven principles that every feature
must serve. Each principle below is restated in plain language, then
named against the specific feature that delivers it. Anything that
doesn't trace back here was cut.

---

### 1. Interaction over recall

> Where possible the player *does* — drags, orders, sorts, builds,
> matches — rather than just picks A/B/C/D. Doing is where thinking
> happens.

**Delivered by:**

* **Every round is a drag-and-drop or click interaction.** No round is
  multiple choice. Round 1 has the class drag events to years (not
  pick the right year from a list); Round 3 has them build the Umzi
  hierarchy from pieces; Round 4 has them draw the line between a
  movement and its strategy/figure.
* The single shared **`dragdrop/draggable.ts`** utility means every
  round can have rich physical interaction without each one
  reinventing it.

### 2. Provoke argument

> The best moments are when the class disagrees out loud *before* the
> answer is revealed. Design rounds so there's a beat where teams can
> defend their choice.

**Delivered by:**

* **The host commits, not the class.** Every round requires the host
  to act (click, drag, choose) — meaning the class has to argue out
  loud first to direct the host.
* **Round 2's flow is the clearest example:** three statements appear;
  the host doesn't click until the class commits. Only on the click
  does the bias of the distortion get revealed.
* **Wrong placements bounce back gently with a reason** instead of
  silently failing. The class then has to re-discuss, not just guess
  again.

### 3. Built for the back of the room

> Huge type, bold color, generous spacing, legible from the back of a
> classroom.

**Delivered by:**

* **`src/styles/tokens.css`** defines a projector type scale where the
  largest sizes are clamped against `vw`. Round titles, setup titles,
  and the final leaderboard use the largest sizes.
* **Color is from the unit's beadwork palette** (`--bead-white/blue/
  green/red/black/gold`) — high-contrast, distinguishable from the
  back of the room.
* **No round contains a dense paragraph.** Reveals are one or two short
  sentences in a high-contrast banner.

### 4. The host drives, the class plays

> One person operates the screen. The class calls out answers and
> directs the host. No per-student devices, no logins, no internet.

**Delivered by:**

* **Single-screen, no accounts.** No login, no internet, no per-device
  state. The whole app builds to static files (`npm run build`).
* **Persistent host control bar** with large buttons for advance,
  reset round, reset game, audio toggle, motion toggle, help, and
  per-team `+/-` score adjustments. The host can correct anything.
* **Full keyboard shortcuts** mirrored to every host action: `N` next,
  `R` reset, `M` audio, `?` help. Documented in the in-game help
  overlay.

### 5. No humiliation, no dead air

> Wrong answers are never mocked. There is always a clear "what now."
> Pace is brisk.

**Delivered by:**

* **Wrong drops bounce back gently** with a brief animation and a
  bias-naming reveal — never a buzzer-of-shame or a red X.
* **Audio is off by default**, and even when on uses warm sine tones
  for *correct* lock and a soft tone for bounce — never a harsh fail
  sound (`src/audio.ts`).
* **No fail state.** A round always completes; an unfilled timeline
  or unmatched row can be skipped via the host bar's `Next round`. A
  team that scored zero on a round still moves forward.

### 6. Teach through the reveal

> Every answer reveal includes a short, plain *why*, tied to the unit.
> The reveal is the lesson; the points are the sugar.

**Delivered by:**

* **Every `accept` event triggers a teaching banner.** Round 1 reveals
  the why-this-is-here for each event as it locks in. Round 2's
  reveal names the bias type and contrasts it with what evidence
  actually shows. Round 5 explains each labeled zone of the beadwork.
* The `why` field is **first-class in every content file**, on every
  item — non-optional. A non-coder can't ship a question without one.

### 7. Grounded in the real unit

> Every claim from the class's actual Xhosa materials. No invented
> history, no filler trivia.

**Delivered by:**

* **All game text lives in `src/content/`** — five data files modeled
  directly on the unit's slideshow. Dates, source titles, figures,
  and beadwork legends are quoted from the deck. No facts are
  invented or filler.
* **`CONTENT-NOTES.md`** documents the source of every factual claim,
  cross-referenced to the unit's bibliography slides. The
  factual-accuracy pass is therefore re-runnable by anyone.
* **Conservative framing.** Where two phrasings of a fact differ in
  certainty, the game uses the more conservative one. The bias
  categories in Round 2 model real types of colonial-era
  representational bias.

---

## What we deliberately did not build

A short list of things considered and cut, because they violated the
doctrine:

* **No buzzer-of-shame, no streak counter, no leaderboard during
  rounds.** Violated principles 2 and 5 — would push the class to game
  the points rather than argue the reasoning. The scoreboard is
  visible but score updates only when the host clicks `+1`.
* **No "trivia mode" / multiple choice quick rounds.** Violated
  principle 1 (interaction) and 6 (teach through reveal). Quick MCQ
  doesn't make anyone reason.
* **No personal/solo explorable mode.** Out of scope per the prompt.
  Amava is a *shared* room experience.
* **No fancy fonts loaded from a CDN.** Violated principle 4 (must
  run offline). System rounded sans is fine; the type system makes
  it legible at any size.
