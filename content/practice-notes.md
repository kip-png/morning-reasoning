# Practice lab: engine and content notes

## Scope and teaching intent

This is optional complementary practice, not another school assignment. A six-question round can replace part of a morning mission. There is no timer, streak reward, intelligence score, required continuation, or automatically graded open-ended judgment. Existing missions and saved session fields remain untouched.

`src/practice.js` owns two curated banks:

- Observation and evidence: 12 examples, three variants at each of four levels. Direct observations, careful reports, independent sources and timing, then controlled comparisons and limits of evidence.
- Practical logic and AI instruction checking: 12 examples, three variants at each of four levels. Exact outputs, AND/OR conditions, unknown information and converse errors, then boundaries, source limits, and preserving order.

These require no algebra. Options have deterministic changing positions. Only objectively checkable conclusions under the stated facts are graded. Ambiguous real-world judgment belongs in the existing ungraded missions.

The other tracks delegate to the separately owned `MRSpatial` six-level module and `MRDetective` four-level module. Detective case titles and narrative prose appear before the prompt, with original setup bullets used only as a fallback. The detective bank has four finite variants at each level. The engine normalizes detective IDs by level and serial modulo four because that module's question ID includes the full attempt serial.

## Adaptive rule

Each track starts at level 1. Two consecutive correct, unassisted first checks on separately assigned examples raise the level by one, capped at the track maximum. A wrong first check immediately lowers the next assigned question by one level, floored at 1, resets the advancement counter, and requires at least two successful independent newly assigned examples at that level before advancement. Requesting a hint, opening a walkthrough, or using a spatial reveal marks the attempt supported and resets the independent advancement counter. Spatial `response.assisted` is sticky at the engine level even after reset.

A question is checked only once. Its checked result, selected response, and assistance flags persist, so repeat clicking or reloading cannot farm advancement. After checking, answer controls are disabled. An incorrect response is followed by explanation and a different assigned example, not a retry of the same recorded attempt.

**Finite-content limit:** “Newly assigned” does not promise never-before-seen material forever. The banks cycle. Previously checked content is labeled REVIEW, with durable bounded seen IDs independent of the capped activity history. Review successes can still adjust the next difficulty so a finite bank does not permanently trap the learner after stepping down. They are explicitly not described as new mastery. No level is a validated estimate of ability or educational transfer. There are no mastery percentages or inflated lifetime activity totals.

## Public API and integration

Browser global `window.MRPractice` and CommonJS export:

- `validate(value)`: accepts `undefined` for an old backup without practice. Otherwise validates the practice object and throws on malformed values. Returns the object when valid.
- `create({getState, save, render})`: creates `{render(), act(action, el), summary(), interaction(), changed()}`. `getState()` always supplies the current host state, so importing/replacing the whole state does not leave a stale captured reference. `save()` persists the full host state. The supplied `render()` callback asks the host to rerender.
- Instance `render()` returns one `<main>`. Merely viewing the untouched home does not initialize state or write progress.
- `act()` handles named `practice-*` actions and returns true; unrelated/unknown actions return false. Start buttons carry `data-track`. Choice buttons carry `data-value`.
- Spatial markup actions are namespaced from `spatial-*` to `practice-spatial-*`, then unwrapped before calling `MRSpatial.act(q, response, action, element)`. The engine does not duplicate spatial answer controls. Walkthrough delegates to the spatial reveal so the worked assembly is actually visible.
- `summary()` returns answer-free activity HTML for home/parent use. It shows only track names, current levels and the size of the recent checked history, not private response text or keys.
- Host `home` and `glossary` actions remain host-owned. The host preserves its glossary return view. Engine current question/response is unchanged while navigating away.

The state namespace is exclusively `state.practice`:

- `version: 1`, `view: 'home'|'player'`, four named track records, and one active round or null.
- Track record: bounded level, serial, independent-success counter, recovery requirement, bounded seen IDs, and last 120 checked result records.
- Active round: track, count, done flag and pending level/serial/response/check/support/review metadata.
- Questions and answer-key objects are regenerated deterministically, never stored. Assembly poses are the learner's current board state, including an explicitly requested supported worked view.
- Serials are bounded and cycle. Histories and seen lists are capped at 120. Imports reject unknown fields/actions, nonfinite numbers, oversized arrays, prototype keys, invalid levels, malformed spatial poses and out-of-range selections.
- v1.3 preserves one unfinished round per track. The current round is `active`; other unfinished rounds live in optional `paused`, keyed by track. Switching stores the current round and restores the requested one without incrementing its serial or changing responses. Old backups without `paused` remain valid. Duplicate active/paused tracks, wrong track keys, completed paused rounds and malformed nested responses are rejected.
- Spatial responses optionally store bounded `mouse` settings: legacy yaw/pitch, mode, axis and explore, plus normalized `[x,y,z,w]` quaternion and `{scale,cx,cy}` framing. `MRSpatialMouse.bind` receives live `interaction()` and commits through `changed()`. The stable host root owns pointer capture; previews retain the host action namespace even after Escape/cancellation. Camera orbit never alters exact target-cell grading. Screen-plane movement replaces singular XY inversion; explicit X/Y/Z modes follow projected axes. Fit/Zoom are explicit rather than continuously reframing the model.
- `ROUND_LENGTH=6` is the single round-length source used by advancement, player count and import validation. Obsolete per-track `size` fields were removed; finite variant counts remain defined by each question bank.

## Styling contract

Uses `practice-grid`, `practice-card`, `practice-top`, `practice-layout`, `practice-question`, `practice-coach`, `practice-levels`, `practice-progress`, `practice-feedback`, `practice-summary`. Also uses existing `primary`, `secondary`, `choice`, `choices`, `selected`, `button-row`, `eyebrow`, `lead`, `feedback`, `small-note`, `evidence`, `hint`, `glossary-link` and `sr-only`. The current difficulty span has `aria-current="step"` and class `current`. The stage delegates its own spatial classes to `MRSpatial`.

## Verification and boundaries

Developed in vertical slices: one failing behavior test, run RED, implementation, run GREEN, then the next slice. Tests use disposable synthetic progress and real shipping modules for integration. No real learner progress is read, reset, installed or used as a fixture.

Commands:

```sh
node --test tests/practice.test.cjs
python3 tests/practice_ui_test.py
```

Node checks cover progression, two-example recovery, no repeat farming, assistance, imported-state validation, review labels, deterministic choices, real spatial walkthroughs, and preservation of legacy sessions. Browser checks use actual host routing and real detective/spatial modules: chooser/layout, choice persistence, checked results after reload, glossary return, finite round completion, detective setup and review labels, and assembly move/reveal/reset persistence.

Browser tests use isolated Chrome contexts and temporary pages under `TMPDIR`. They verify DOM behavior, not native WKWebView layout or the final styled bundle. Parent owns stylesheet, app integration, native build, installation, visual review and student trial. No claim is made that screen performance establishes practical skill or intelligence.
