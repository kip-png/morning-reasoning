# Field pack B: editorial and content review

## Delivered

`content/field-pack-b.json` is a standalone JSON array matching the mission/question structure in `content/missions.json`. It does not replace the pilot or change installed-app content or learner progress.

| Mission | Focus |
| --- | --- |
| f06: Find Your Way Back | Cardinal directions, one map-scale calculation, contour spacing, safe backtracking, asking for help |
| f07: Pack for the Weather | Adjustable layers, wetness, shelter hazards, one rectangle fit, flood warnings, early foot checks, packing priorities |
| f08: A Small Problem Before It Grows | Equipment checks, battery direction, complete circuits, ideal ramp physics, one missing label length |
| f09: When Help Takes Time | Immediate emergency recognition, scene safety, downed wires, a useful 911 message, waiting versus supervised movement |
| f10: The Crew Chief Test | Repeatable symptom reports, shape limits, lever reasoning, one tiny AI-rule test, clear AI requests, crew handoff |

Five missions, six questions each, 30 questions total:

- 22 choice questions, with correct positions varied: a = 5, b = 5, c = 6, d = 6.
- Two numeric questions: map scale and the missing paper-label length.
- One interactive fit question, uniquely `original`.
- Five final reflections, each with an exemplar and two reasoning criteria, not an exact-answer grade.
- Exactly one explicit missing-number equation, f08-q5.
- Exactly one pseudocode exercise, f10-q4. The following AI-request question is a plain-English specification choice, not another coding exercise.

## First-read editing

Setup is in two or three short evidence bullets per question. Prompts ask one clear question. No em dashes, repeated simulation disclaimers, human-behavior guilt tests, or forced time pressure.

Measured maxima, counting whitespace-separated words:

| Field | Maximum | Limit |
| --- | ---: | ---: |
| Prompt | 19 | 35 |
| Teaching note | 33 | 55 |
| Individual hint | 13 | 30 |
| Choice option | 18 | 20 |
| Briefing | 38 | 65 |

New terms are defined where used: contour lines, circuit, unresponsive, symptom versus diagnosis, lever, and if/then rule. The tasks use ordinary civilian situations, not combat or evasion. There is no graphic injury, invasive care, medication advice, live wiring task, or equipment-repair procedure.

## Content and answer checks

Executed a read-only Node assertion run against this exact JSON and `src/core.js`. It passed:

- Required mission and question fields, unique IDs, question ordering, six questions per mission, final reflections.
- All word limits, three hints per question, two to four evidence bullets, valid choice keys.
- Every choice option checked against the actual answer grader, including wrong options.
- Numeric verification: 3 × 200 = 600 meters; 18 - 11 = 7 centimeters. Correct values accepted and values one unit away rejected.
- Fit geometry: 7 × 4 fits inside 8 × 5 as shown; rotated 4 × 7 does not. Exactly one orientation fits.
- f10-q2 geometry: 8 × 4 has less area than 6 × 6, yet neither allowed straight orientation fits. Diagonal placement is explicitly excluded.
- Reflection grader returns null and no reflection has an exact answer field.
- Daily selection chooses f06 for a fresh state; progress serialization and validation accept the pack.
- JSON syntax and absence of em dashes.

Physics assumptions are explicit. The ramp comparison holds height and crate fixed, ignores friction, and compares steady pushes. It does not use the existing downhill-friction ramp drawing for mechanical advantage. The circuit question uses the existing circuit diagram; its prompt explicitly refers to the stated open-switch setup so the optional model toggle does not redefine the question. The wrench comparison states push direction and distance from the turning point.

Reflections accept defensible alternatives: asking staff versus returning on a known safe route; optional packing removals; equipment priority based on upcoming use; waiting versus a confirmed supervised move; crew-check ordering. They ask for evidence and changed conditions, not obedience to a hidden preference.

## Primary sources checked

Retrieved and read these agency pages; the relevant links are attached to f06, f07, or f09:

- National Park Service, [Hike Smart](https://www.nps.gov/articles/hiking-safety.htm): planning, park information, equipment, clothing, and walking precautions.
- National Weather Service, [During a Flood](https://www.weather.gov/safety/flood-during): avoid floodwater, respond to warnings and evacuation orders, move away from threatened low ground.
- National Weather Service La Crosse, [Downed Power Lines / Power Outage Safety](https://www.weather.gov/arx/powerprep): do not touch fallen lines or objects in contact with them; report via 911.
- National 911 Program, [Calling 911](https://www.911.gov/calling-911/): location, observed emergency, answering questions, following the call-taker, and remaining on the line.

An initial NPS URL containing `/000/` failed. The working canonical NPS URL above was subsequently retrieved. No unsupported heat-illness treatment details were introduced.

## Limits and handoff

Only the pack and this review were created. No app, runtime code, glossary, pilot mission file, installed bundle, progress, or other profile was changed. No delegation was used.

This is authored and structurally exercised content, not an installed release. The content was not added to the runtime mission list. Browser/native integration, visual layout, offline completion through the player, and student enjoyment or duration remain for the parent integration pass. Twenty minutes is a design target, not a measured outcome; no filler was added to force it.
