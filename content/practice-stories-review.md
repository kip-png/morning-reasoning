# Practice story overlay review

Author-pass review below. The parent subsequently rewrote the spatial narration for more natural teenage speech, removing repetitive “simplified stand-in” wording. Those stories now vary in sentence length and count; the original author-pass word/sentence metrics and quoted samples below are historical. Final source is `practice-stories.json`, and the installed 1.2.1 evidence is in `VERIFICATION.md`. All 59 entries were rendered and checked in the complete bundle.

## Delivered and checked

`content/practice-stories.json` is a flat object containing exactly **59 ID-to-string entries**: 19 spatial, 12 observation, 12 logic, and 16 detective. There are no missing or extra finite-bank keys.

The stories are presentation overlays, not replacement semantic questions. Retain the original prompts, answer choices, answer IDs, explanations, teaching notes, geometry, and saved level/serial meanings. Detective narration replaces the original setup bullets because it incorporates their facts; do not display both the narration and those bullets.

| Track | Entries | Words per story | Sentence target |
| --- | ---: | --- | --- |
| Spatial | 19 | 35–39 | Two sentences each |
| Observation | 12 | 35–39 | Two sentences each |
| Logic | 12 | 34–38 | Two sentences each |
| Detective | 16 | 54–69 | Longer scenes preserving complete setups |

Word counts use whitespace-separated tokens. Automated checks found no em dashes. Manual review checked tone, scene variety, premature answers, and compatibility with the existing choices.

## Verification actually executed

A Node VM loaded the actual `src/spatial.js`, `src/detective.js`, and `src/practice.js`. The private practice question function was exposed only in the in-memory source string, without editing the source files. The VM needed `window` to point to its context because the spatial module attaches its browser API there; after fixing that test harness, the complete audit passed.

For every finite level/variant, the audit generated the actual question and printed its prompt, setup, answer ID, rotation axis where applicable, and corresponding story. All 59 pairs were reviewed. Programmatic checks verified exact key coverage, string values, word-count limits, absence of em dashes, and valid answer IDs for choices. All six generated assembly solutions also passed the existing geometry checker.

Result: **expected 59, actual 59, failures []**.

This is a content/semantic audit, not a rendered UI or installed-app test. No source, tests, installed app, or learner progress was edited by this authoring task.

## Spatial audit: all 19

The 3D scenes explicitly describe simplified stand-in props or packing mockups. No shown block object is described as an actual firearm. Flat-shape scenes remain flat artwork or a flat mockup. Shape-identification stories do not name the answer; rotation stories specify the correct positive quarter-turn and fixed camera; cut stories ask for a prediction without naming the resulting section.

| ID | Checked against generated question |
| --- | --- |
| spatial-1-0 | Squad emblem is flat artwork; no shape name supplied. |
| spatial-1-1 | Case label is a flat packing mockup without thickness; no shape name supplied. |
| spatial-1-2 | Racing checkpoint sign is an outline; no shape name supplied. |
| spatial-2-0 | Supply-crate stand-in is a whole 3D solid, not one face. |
| spatial-2-1 | Camping-item packing mockup supplies no solid name. |
| spatial-2-2 | Roadside stand-in prop supplies no solid name. |
| spatial-3-0 | +90° around X, whole rigid object, camera fixed. |
| spatial-3-1 | +90° around Y, whole rigid object, camera fixed. |
| spatial-3-2 | +90° around Z, whole rigid object, camera fixed. |
| spatial-4-0 | One crosswise cut; asks about the new face, not the outside wall. |
| spatial-4-1 | One central lengthwise cut; no rectangle answer disclosed. |
| spatial-4-2 | One central lengthwise cut; no triangle answer disclosed. |
| spatial-4-3 | Ideal bent-tube stand-in; one middle crosswise cut, no circle answer disclosed. |
| spatial-5-0 | Two rigid foam stand-ins rebuild the existing target. |
| spatial-5-1 | Two block stand-ins rebuild the existing target. |
| spatial-5-2 | Two rigid packing inserts rebuild the existing target without deformation. |
| spatial-6-0 | All three stand-in pieces fit the target with no gaps or overlaps. |
| spatial-6-1 | Three rigid foam stand-ins retain the existing 3D target. |
| spatial-6-2 | Three block stand-ins retain the target and exact-fit requirement. |

## Observation audit: all 12

These scenes add a reason to care without replacing or exhaustively repeating the source facts. Original prompts still provide the specific evidence and answerable question.

| ID | Checked against generated question |
| --- | --- |
| observation-1-0 | Garage-note context keeps recorded content separate from guesses. |
| observation-1-1 | Cabin context does not identify who left the wet footprints or where they came from. |
| observation-1-2 | Porch scene adds no bulb failure or occupancy fact. |
| observation-2-0 | Packing a damp tent adds no established cause. |
| observation-2-1 | Reporting a failed start adds no mechanical diagnosis. |
| observation-2-2 | Planning a meetup does not confirm the reported gate closure. |
| observation-3-0 | Online route checking adds no extra independent witness. |
| observation-3-1 | Saved camera frames do not become continuous footage or an exact removal time. |
| observation-3-2 | Parking scene supplies no proven cause of the flat tire. |
| observation-4-0 | Working light adds no isolated failed component. |
| observation-4-1 | Sensor-placement context does not supply the requested comparison or its outcome. |
| observation-4-2 | Group-chat context does not expand the photograph's field of view. |

## Logic audit: all 12

The situations motivate the existing tasks without introducing a competing rule or changing what the choices answer. No example output is supplied in narration.

| ID | Checked against generated question |
| --- | --- |
| logic-1-0 | Text-field context retains the exact trail-name-only task. |
| logic-1-1 | Packing scene retains the conditional shell rule and forecast in the prompt. |
| logic-1-2 | Small phone widget is context, not an extra answer-format restriction. |
| logic-2-0 | Gaming-event gate retains the ticket AND wristband rule. |
| logic-2-1 | Club sale retains fragile OR wet; no changed label rule. |
| logic-2-2 | Squad list retains alphabetical-order checking; no reordered answer shown. |
| logic-3-0 | Trail-note context retains missing-date handling; no guessed date added. |
| logic-3-1 | Badge discussion does not establish that only winners receive badges. |
| logic-3-2 | Walking plans retain the confirmed-open list requirement and unknown status. |
| logic-4-0 | Meetup context retains source-only reporting and missing opening hours. |
| logic-4-1 | Gear organizer retains the length boundary; no test values supplied in narration. |
| logic-4-2 | Squad signup retains duplicate removal and first-seen order; no cleaned output shown. |

## Detective audit: all 16

Every setup was compared fact by fact with the actual generated `setup` array. The narration keeps reports attributed to their speakers, direct observations distinct from reports, all stated permissions, all relevant absences of witnesses, and every exact time or ordering constraint. It does not add the conclusion from the explanation.

| ID | Original setup preserved in story |
| --- | --- |
| detective-1-0 | Rain on workshop roof; own cloth on bench; visible crescent grease mark; missing spanner; Kit's attributed claim. |
| detective-1-1 | Warm-dust game room; empty blue token tin; Rae's report of Jo carrying a blue tin yesterday; learner did not witness that. |
| detective-1-2 | Public campsite; own folded route map on picnic table; one visibly wet corner, rest feels dry; nearby standing cup; no witnessed spill. |
| detective-1-3 | Late sunlight over library desk; club atlas sought; A green, B white, C orange; direct placement observation beside orange label that morning. |
| detective-2-0 | Bike workshop checklist missing numbers; cover, sweep, lock each exactly once; cover before sweep; lock after sweep. |
| detective-2-1 | Checked accurate wall clock; scorebook directly seen on desk at 4:00 and absent at 4:10; attendant continuously watched Lee outside from 3:55 to 4:15; mover must be inside. |
| detective-2-2 | Camp host; Pine, Creek, Ridge in one row, each exactly once; Pine somewhere left of Ridge; Creek neither first nor last. |
| detective-2-3 | Accurate library log; bell 5:00; lamp out 5:05; both events once that afternoon; Ash's exact after-lamp/before-bell claim. |
| detective-3-0 | Small workshop spanner vanished from sloping bench; Kit predicts open tray below; Mo predicts cupboard; owner permits both inspections; objective is the most direct first test of Kit's explanation. |
| detective-3-1 | Club token tin under side table; Rae reports Jo carrying blue tin; Jo claims biscuit tin; both blue; token lid star, biscuit lid moon; Rae willing to clarify. |
| detective-3-2 | Wet route map; favored explanation is rain through shelter roof; map under shelter all afternoon; friend's leaking-bottle alternative; host can make one safe check now; objective is evidence weakening the rain explanation. |
| detective-3-3 | Missing atlas under library desk directly below wide rear gap; last seen open on desk; librarian had window open during strong gusts; no witness to falling or moving. |
| detective-4-0 | Earlier rolling-to-tray theory; sloping bench and tray below; permission; empty tray, spanner inside closed cupboard; no witnessed move; Kit predicted tray, Mo cupboard. |
| detective-4-1 | Both tins blue, token star and biscuit moon; Rae's initial report about Jo; neutral lid follow-up yields moon recollection; permission to open star tin under side table; all club tokens inside; nobody saw who placed it there. |
| detective-4-2 | Rain and bottle hypotheses for wet map corner; host confirms map stayed under intact roof dry underneath during rain; permission; same closed bottle on dry paper leaks at cap; nobody watched the map become wet. |
| detective-4-3 | Earlier gust/off-desk/through-gap theory; time-stamped desk photo at 2:00; librarian closes and latches window at 2:05; floor discovery at 2:20; continuously latched after 2:05; atlas unwatched from 2:00 to 2:20. |

## Two exact samples

**spatial-3-1**

> You're previewing how a simplified stand-in prop will turn on a game's item screen. The camera won't move, but the block object will rotate +90° around Y, so you need to pick the matching view before playing the animation.

**detective-4-3**

> You'd thought a gust pushed the library atlas off the desk through a gap. A time-stamped photo shows it on the desk at 2:00, and the librarian closed and latched the window at 2:05. You found the atlas on the floor at 2:20; the window stayed latched after 2:05. Nobody watched the atlas between 2:00 and 2:20, and you're checking what the window detail rules out.

## Integration concerns and boundaries

- Detective runtime IDs contain the full serial. Resolve overlays using `detective-${level}-${serial % 4}`, not the raw runtime ID. Spatial variants use their per-level counts, including four variants at level 4; do not use a uniform modulo of three.
- Keep the original prompt below each story. For observation and logic, that prompt still carries the numerical, quoted, or conditional facts. The story by itself is not the question.
- Remove detective setup bullets only when the corresponding complete story is available; retain the original setup as a fallback for missing overlays.
- Some original detective cases intentionally revisit the same workshop, tins, campsite, and library. Their continuation clues were preserved rather than replaced with unrelated game scenarios. No prior case is required to answer a later one.
- The voice uses ordinary contractions and concrete situations, not forced teen slang, drill commands, or briefing language. Interest references are games, cars, camping, gear cases, and ear protection; there are no real-weapon procedures or blanket warnings.
- Longer detective scenes need a visual check at the app's minimum window size after integration. Reading comfort and enjoyment still require the learner's feedback.
