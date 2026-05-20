# DECISIONS — Judgment calls made during the build

Where the prompt left options open, this file records what we picked
and the reasoning. Doctrine numbers reference DESIGN.md.

---

### DOM/CSS over canvas for cards, slots, scoreboard, hierarchy

We use the canvas only for Round 5's beadwork rendering. Everything
else (cards, slots, scoreboard, host bar, hierarchy diagram, matching
grid, distortion cards, final screen) is DOM + CSS.

**Why:** DOM drag-and-drop is more robust than canvas hit-testing,
respects focus/keyboard accessibility by default, is debuggable in
DevTools, and animates more cleanly with CSS transitions. Per the
prompt: "DOM drag-and-drop is fine and often better than canvas for
cards." Doctrine #3 (legibility) and #4 (host drives) both benefit.

### One shared drag-and-drop utility (`src/dragdrop/draggable.ts`)

Every round uses the same `createDragBoard` factory. It handles mouse,
touch, and keyboard in one place.

**Why:** the prompt explicitly said: "Build this well once; every round
depends on it." Avoids per-round bugs and ensures consistent behaviour
across the game.

### Card cap of ~7 in any one bank

Round 1's timeline has 7 events; Rounds 3 and 4 have smaller pools.

**Why:** doctrine #3 — readability at the back of the room. Beyond ~7
items the cards either shrink or wrap so much that the back row can't
read them. 7 events is enough to span 1779 → 1994 with the major
inflection points (Frontier Wars, apartheid law, MK, 1990 release,
1994 vote).

### Bank wraps; rail scrolls horizontally

In Round 1 and 3 the bank wraps to a second row when needed; the rail
in Round 1 scrolls horizontally on small screens.

**Why:** wrap keeps the bank legible; horizontal scroll on the rail is
acceptable because the rail is the *answer*, not what you read first.

### Point awards are host-driven (`+1` per team button), not automatic

After a correct answer, the host picks which team led the reasoning.
There is no auto-point-on-correct.

**Why:** doctrine #2 — the game is a discussion engine. The point is
not "first team to shout" — it's "the team that argued well." Letting
the host adjudicate respects how a real classroom Jeopardy-style game
actually runs.

### Skippable rounds, no fail state

Every round has a `Skip — no team this round` and `Next round →` exit.
Reset round is one click.

**Why:** doctrine #5 — no dead air. A round that gets stuck (no team
nailed it; class is tired) still moves on.

### Persist to `localStorage`, not `sessionStorage`

State is saved to `localStorage` under the key `amava.state.v1`.

**Why:** a teacher might step away, the laptop sleeps, the projector
unplugs. Local storage survives the page being closed; session
storage does not. The version suffix lets us migrate if the shape
ever changes.

### Audio: WebAudio tones, off by default

No audio files; tones synthesized at runtime via WebAudio.

**Why:** doctrine #4 — the game must run offline with no asset
fetches; adding mp3 files would also be culturally awkward (any
"chosen" music would risk pretending to represent Xhosa music). Soft
synthesized sine tones are neutral.

### Reduced motion respected

Both CSS `prefers-reduced-motion: reduce` and an in-game `Motion: full
/ reduced` toggle in the host bar.

**Why:** doctrine #3 + accessibility. Some students get nauseous from
heavy motion on a large projector.

### No phone layout

Designed for 16:9 projector / laptop. Falls back to single-column on
narrow screens but isn't a phone-first experience.

**Why:** the prompt explicitly allowed: "It does not need a phone
layout — state that assumption in DECISIONS.md."

### Resistance Round 4: Oliver Tambo as the MK-row figure

The MK row's `correctFigureId` is **Oliver Tambo** rather than Nelson
Mandela.

**Why:** Mandela helped co-found MK in 1961, but the round's other rows
already place Mandela on "Negotiated transition" (his 1990 release).
We picked Tambo because he led the ANC in exile through the entire
armed-struggle period (1967–1990) and was the public face of the
resistance during MK's most active years. This is well-supported by
SA History Online; we documented it in CONTENT-NOTES.md so a content
editor can change it if the class prefers.

### Tests cover correctness, not rendering

Unit tests verify correctness logic (timeline ordering, distortion
identification, hierarchy nesting, resistance matching, beadwork
labeling). They don't snapshot the DOM.

**Why:** the prompt called for tests that confirm "the game can't
mark a wrong answer right" — that's a logic test, not a visual one.
Visual fidelity is verified by playtest, not vitest.

### Round router is in `src/main.ts`, not a separate file

We considered a `src/router.ts` and decided against it.

**Why:** the routing logic is short (3 phases: setup → playing →
final, plus round id within "playing"). Extracting it for its own
file would obscure rather than clarify. If we add a "review" mode
or replay later, it becomes worth its own file.

### One CSS file, not CSS modules

`tokens.css` + `app.css`. No CSS modules / no Tailwind.

**Why:** zero runtime deps, simple build, and class names are short
enough that name collisions aren't a real risk in a single-app
codebase.

### `prefers-reduced-motion` honored only via CSS variables

Reducing motion zeroes out the duration variables (`--t-fast`,
`--t-base`, `--t-slow`). We don't conditionally disable specific
animations in JS.

**Why:** centralizing it in CSS means every transition automatically
inherits the reduced setting. No round can forget to honor it.
