# Testing UX with Persona Subagents

> Find where users' brains stall — by simulating a crowd of them at once.

A reusable [agent skill](https://docs.claude.com/en/docs/claude-code/skills) that stress-tests whether an interface or copy is **easy to understand** ("burro-first" / low cognitive load). It fans out a fleet of **persona subagents** — dumb, lazy, skeptical, but always inside your *real audience* — lets each react in character to the **actual rendered screen**, and aggregates their reactions into a ranked, evidence-backed problem list.

It is built for AI coding agents (Claude Code, Codex, Cursor, etc.) that can spawn subagents and read image files.

---

## The problem it solves

When you ask one agent "is this copy clear?", you get one opinion from a model that already understands the product too well. Two failure modes dominate naive attempts:

1. **Testing the source instead of the screen.** Feeding an agent the extracted copy or JSX throws away everything the *eye* actually processes — visual hierarchy, reading order, what's above the fold, and whether an element *looks* clickable. In one real run, 18 of 20 personas mistook a demo terminal for a **button** — a finding that is invisible in the source text and only appears on a screenshot.
2. **Testing the wrong people.** Throwing random laypeople ("my aunt who sells clothes") at a developer tool produces noise ("I don't know what a dev is"), not bugs. The signal lives with users who are *dumb but real* — at or just above your audience's competence floor.

This skill encodes the fixes for both, plus an intake gate so the agent **confirms who the audience is before it spends a fleet**.

---

## How it works

```
Step 0  INTAKE (the gate)   auto-derive ICP + per-segment knowledge floor from the
                            repo, then CONFIRM with the owner. Never fan out on a guess.
Step 1  CAPTURE             screenshot the rendered page (fold + full + mobile),
                            or export other artifacts to images. Highest fidelity wins.
Step 2  GENERATE PERSONAS   N personas split across audience segments; each meets its
                            segment's knowledge floor; vary only the *type of dumbness*.
Step 3  REACT               each persona Reads the screenshots and answers a strict
                            schema in character (comprehension triad + effort + trust + …).
Step 4  AGGREGATE           % passing the comprehension triad = the headline KPI;
                            convergence (3+ personas on one element) = P0.
Step 5  RE-RUN (if fixed)   after any change, re-run the same fleet and compare the delta.
```

### Core principle

> **Test what the eye sees, with the users you actually have.**
> A lossy abstraction (extracted source copy) and off-audience laypeople both lie.

### Fidelity ladder

Always test the highest rung you can reach:

```
live render (screenshot)  >  visual export (Figma / PDF / email)  >  raw text (last resort)
```

If you have to drop to raw text, you are blind to visual confusion (an element reading as a button, what's above the fold, reading order) — and the skill requires you to **flag that blind spot in the report**.

### The comprehension triad (the burro-first KPI)

From the **first screen only**, each persona answers three booleans:

| Field | Question |
|-------|----------|
| `gotWhat` | Do they know **what it is**? |
| `gotForWhom` | Do they know **it's for them**? |
| `gotNext` | Do they know **the next action**? |

The headline metric is **the % of personas passing all three**, reported per audience segment. Everything else (`effort` 0–10, `trust` 0–10, `confusing[]`, `eyeCatch`, `abandonPoint`, `wouldAct`, `topFix`) sharpens *why* they passed or failed.

---

## Installation

This is a personal/portable skill — drop the folder into your agent's skills directory.

**Claude Code**

```bash
git clone https://github.com/ninja-automacoes/testing-ux-with-persona-subagents.git \
  ~/.claude/skills/testing-ux-with-persona-subagents
```

**Codex / other agents**

```bash
git clone https://github.com/ninja-automacoes/testing-ux-with-persona-subagents.git \
  ~/.agents/skills/testing-ux-with-persona-subagents
```

The agent discovers the skill from the `description` in [`SKILL.md`](./SKILL.md) and loads the full body on demand.

---

## Usage

Just ask, in your own words:

> "Test how *burro-first* our landing is using clueless-user subagents."

The skill takes over from there:

1. It reads your repo (`CLAUDE.md`, `README`, the artifact's own copy), **proposes** the product one-liner, the ICP segments, and a knowledge floor per segment, then **asks you to confirm** and to set the persona count `N`.
2. It captures screenshots of the running app (see the tool below).
3. It spawns `N` persona subagents (cheap models, in parallel), each reacting in character.
4. It aggregates the structured verdicts into a ranked P0 list with exact on-screen quotes.
5. If you then apply fixes, it re-runs the fleet and reports the before/after delta.

### Screenshot helper

[`screenshot.mjs`](./screenshot.mjs) captures the three views personas need (desktop fold, desktop full page, mobile full page) using Playwright. It uses your installed Google Chrome via `channel: "chrome"`, so it works even when Playwright's bundled Chromium is missing or version-mismatched.

```bash
# one-time, in any temp dir:
npm i playwright

node screenshot.mjs http://localhost:3000 /tmp/ux-shots
# -> 1-fold-desktop.png  2-full-desktop.png  3-full-mobile.png
```

Personas then `Read` those PNGs and react to what they see.

---

## Requirements

- An agent that can **spawn subagents** and **read image files** (Claude Code, etc.).
- For web artifacts: **Node.js + Playwright + a local Chrome**, and the app running locally (or a reachable URL).
- For non-web artifacts: a way to export them to images (Figma frames, rasterized PDF, rendered email).

---

## Common mistakes the skill guards against

- **Skipping intake / guessing the audience** — the meta-failure. Fan out before locking the ICP and you test the wrong users or burn a fleet on noise.
- **Testing extracted text instead of screenshots** — the #1 in-test failure.
- **Personas below the knowledge floor** — produces noise, not bugs.
- **Unstructured output** — 20 essays you can't aggregate. Force a schema; the value is in the convergence math.
- **Shipping a fix without re-running** — you never proved it worked.

---

## How this skill was built

It was authored with [Test-Driven Development for skills](https://github.com/obra/superpowers): a baseline agent ran the task *without* the skill (RED) to capture exactly how it went wrong, the skill was written to close those specific gaps (GREEN), and a grilling interview hardened the design decisions (scope, fidelity ladder, the intake gate, per-segment floors, the comprehension triad, conditional re-runs) — each re-tested against a fresh agent until compliant.

---

## License

MIT © ninja-automacoes
