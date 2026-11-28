# Morning Reasoning: five-mission pilot review

## Scope

`missions.json` contains five self-contained missions, each with six challenges: an accessible opening, a taught main idea, an evidence or comparison task, an applied transfer, a familiar revisit, and a final ungraded reflection. There are 30 challenges: 16 choices, 5 numbers, 4 rectangle-fit tasks, and 5 reflections.

The progression is intentional:

| Mission | Setting | Main idea | Revisit |
| --- | --- | --- | --- |
| m01 | Trail-cache mystery | Inverse operations for a missing added amount | Check a proposed answer by substitution |
| m02 | Game inventory | Quarter-turn rectangle fit | Missing game credits |
| m03 | Campsite sled simulation | Sliding friction on a fixed ramp | Rotated rectangle fit |
| m04 | Virtual garage lamp | Complete conducting loop | Missing reward credits |
| m05 | Ranger-station adventure | Mixed transfer, no new formula | Evidence limits and circuit reasoning |

Observation versus explanation supports the missions throughout. Mission 2 includes a short area example to clarify why area alone cannot prove a fit; it does not require area calculations as a separate assessed idea. Mission 3 holds ramp angle fixed and does not introduce mechanical advantage, ramp-force calculations, speed formulas, or rolling resistance. Mission 4 uses an explicitly simplified circuit rather than actual vehicle wiring.

## Verification performed

Python validated the authored data before writing:

- Root array, required mission and question fields, allowed themes, types, skills, and diagram names.
- Exactly five missions, six questions per mission, 30 unique sequential question IDs, and a final reflection in each mission.
- Three nonempty, content-specific hints per question, including guiding questions for reflections.
- Valid choice answer IDs and unique option IDs. Correct positions vary across a, b, c, and d.
- Finite numeric answers, explicit units, tolerance 0.001, and independent arithmetic verification metadata.
- Positive integer rectangle dimensions, unequal piece sides, and dimension-by-dimension fit tests for both allowed orientations. No fit task admits both orientations.
- Two short rubric criteria and an exemplar for each reflection.
- No em dashes. JSON writer syntax validation passed.

### Independent numeric answer calculations

| Question | Calculation | Verified answer |
| --- | --- | --- |
| m01-q2 | 19 - 7 | 12 bars |
| m01-q4 | 23 - 9 | 14 tokens |
| m02-q5 | 21 - 8 | 13 credits |
| m04-q5 | 30 - 16 | 14 credits |
| m05-q2 | 28 - 11 | 17 packs |

Python also checked all 14 remaining numerical worked-example and area assertions, including the deliberately incorrect proposal's check, 7 + 26 = 33, and the 4-by-4 versus 2-by-7 area comparison, 16 versus 14. A failed proposed solution remains explicitly labeled as failed.

### Independent geometry checks

| Question | Bay width x height | Piece width x height | Original fits | Rotated fits | Answer |
| --- | --- | --- | --- | --- | --- |
| m02-q2 | 5 x 3 | 3 x 5 | No | Yes | rotated |
| m02-q4 | 7 x 4 | 6 x 3 | Yes | No | original |
| m03-q5 | 6 x 4 | 3 x 5 | No | Yes | rotated |
| m05-q3 | 5 x 4 | 2 x 6 | No | No | neither |

The m02-q3 choice example also fails in both orientations: its side of length 7 exceeds either side of a 4-by-4 slot. Fit tasks allow touching the boundary, but prohibit bending, cutting, diagonal tilt, and overhang. Translation to another corner cannot rescue any failed fit here.

## Editorial and factual review

Each prompt, option, hint ladder, explanation, and misconception received an author review for agreement with the stated facts. Choice distractors contradict the supplied model or assert more than the evidence supports. Missing supplies never imply theft. Unchecked trails never imply safety. Two lamp checks never prove the remaining parts work.

Friction questions concern a sled or block already sliding downhill, so friction opposes that sliding along the ramp. No question asserts that greater friction guarantees a stop, predicts an exact stopping distance, or reverses gravity. The comparison task explicitly holds the sled, load, angle, and release method fixed. Covering material names do not stand in for measured friction.

Circuit questions explicitly assume a single loop, trusted simulator reports, and working parts where stated. A complete path connects the bulb to both battery terminals. A dark lamp can have several causes. No item asks the learner to touch real wiring, inspect the moving car, handle tools, or distract the driver.

All evidence needed for an answer appears in text. Optional `balance`, `ramp`, and `circuit` sketches are supporting illustrations only. The app must not draw a misleading current path, force arrow, dimension, or numerical label. Content checks do not verify the parent's renderer.

Reflections are self/parent reviewed, not automatically graded. Exemplars are examples rather than required wording; rubrics should support a conversation, not create another high-pressure test. Hints include full walkthroughs without penalties.

## Timing and release caveats

The design target is a relaxed morning session of about 20 minutes, with roughly 5 to 7 minutes of thoughtful problem work plus mini-lessons, optional hint discussion, checking, and reflection. These are design aims, not observed or guaranteed completion times. A confident learner may finish far sooner. Do not add forced waiting or extra work just to fill the target.

No learner session, timing study, comprehension assessment, accessibility test, app interaction test, or offline launch test has occurred in this authoring task. Text uses short blocks, but reading comfort still needs real pilot feedback. The numerical work stays with positive whole numbers and one-step addition/subtraction. Do not interpret a correct choice or mission completion as independent mastery or generalized reasoning improvement.

Run the five missions before commissioning a longer pack. Ask which parts felt too easy, comfortable, or frustrating; whether another mission sounds appealing; and how hints affected the experience. Record actual time without a countdown. Adjust the reading load and challenge depth after observation. Stop screen use if it causes discomfort during travel; unfinished work creates no debt.

Only the two requested content files were created. No app code or runtime behavior was built or tested here.
