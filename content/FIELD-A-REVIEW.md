# Field pack A: content review

## Delivered scope

`field-pack-a.json` contains five new missions, f01 through f05, with six questions each. Only this pack and this review were authored for this task. The pilot file, app, installed application, and learner progress were not changed by this author.

| Mission | Coverage |
| --- | --- |
| f01: The Route Home Changed | North-up route map, current closure notice, confirmed family pickup, checked alternate route, one distance calculation, one flawed AI if/else rule, revised plan after a barrier |
| f02: The Observation Desk | One untimed six-card memory round, scene change, conflicting reports, flashlight readiness check, factual reporting without guessed motives |
| f03: A Conversation That Asks Too Much | Private routines, independently verified pickup authority, boundaries, a hunch as a reason to pause rather than proof, weather-appropriate ordinary clothing and secured valuables |
| f04: Read the Room | Marked exits and clear approaches, uncertain crowd movement, multiple explanations for bodily changes, following an alarm instruction, useful reporting, proportionate precautions |
| f05: A Clear Message | Location/change/request messages, findable locations, pre-agreed no-signal fallback, code versus encryption at a basic level, clarifying a letter with a word, confirmation of pickup |

## Verified inventory and reading limits

A Python validation run loaded the actual JSON and checked:

- 5 missions and 30 distinct question IDs in the required f01-q1 through f05-q6 pattern.
- 19 choice questions, 1 number question, and 10 ungraded reflection questions.
- Every mission ends with a reflection. Every reflection has an exemplar and two rubric points.
- Exactly 1 coding question, f01-q4. No missing-number algebra and no fit questions.
- Exactly 1 memory question, f02-q1, with 6 distinct supported card icons.
- All required shared question fields, three hints per question, and 2 to 4 evidence bullets per question.
- Every choice key names one of that question's distinct option IDs.
- Maximum main prompt: 20 words. Maximum teach: 36 words. Maximum hint: 18 words. Maximum option: 16 words. Maximum mission briefing: 42 words. Counts use whitespace-separated words.
- No em dashes.
- Reused map objects are identical; all nodes are within the 0 to 6 grid and all edge references resolve.

The pack is valid JSON; the write tool's JSON syntax check passed.

## Answer and consistency checks

A Node run used the repository's actual `src/core.js` answer checker against this pack:

- All 20 factual answer keys were accepted.
- Every distractor in all 19 choice questions was rejected.
- The number question rejected both a wrong number and a number with unit text appended, consistent with the existing input checker.
- All 10 reflection exemplars remained ungraded, returning null rather than a forced correct/incorrect result.

Independent arithmetic checks returned:

- Route legs: 2 + 4 + 2 = 8 squares.
- Distance: 8 times 100 = 800 meters.
- Labeled leg distances: 200 + 400 + 200 = 800 meters.

The map's top is north: the Garden and Library share x = 1, while the Garden's y = 1 is above the Library's y = 3. The Library to Old gate edge is closed. The Library to Garden to East path to Town Hall edges are open. Edge labels state distances explicitly; the learner does not need to measure the drawing. Event staff have checked the alternate route, and the known parent contact has confirmed the destination. These are separate evidence points, not an assumption that an unmarked route is safe.

The AI counterexample was exercised: its rule calls an open, flooded path 'safe to walk'. The evidence explicitly says flooded paths are unsafe, so the counterexample tests a stated requirement rather than an unstated hazard.

## Editorial and ambiguity review

Reviewed all authored prompts, evidence, answers, teaching notes, hints, explanations, misconceptions, exemplars, and rubrics for first-read clarity and answer ambiguity.

- Each choice asks a bounded factual question. Route choice uses both current route evidence and the confirmed destination. The pickup-authority question asks specifically for an independent check through an already known contact.
- Open decisions use reflection rubrics, not one secret preferred answer: changed routes, equipment checks, social pressure, crowd uncertainty, small precautions, family fallback planning, and personal message wording.
- Reflection exemplars illustrate one answer, not an exclusive script. Explanations name alternatives where useful.
- The memory round is self-paced and ungraded. Honest gaps are acceptable. Items are delivered only through `memory.items`, not repeated in visible evidence or hints; the exemplar belongs to the answer/walkthrough view.
- 'Verify', 'routine', 'fallback', and 'live location' are explained in ordinary language. The single coding exercise explains if/else through a short rule and concrete test case.
- Observation is not treated as proof of motive. Cold, nerves, and other possible causes remain possible; no body-language lie detection or trained-agent myth is taught.
- Hunches can justify a boundary or small precaution without being presented as proof of danger.
- Actions focus on leaving room, avoiding blocked routes, contacting family, and using trusted staff. No stranger tracking, surveillance evasion, private-information extraction, confrontation, combat, weapon use, or medical procedure appears.

## Sources

Ready.gov's **Make a Plan** page was successfully retrieved at `https://www.ready.gov/plan`. It supports familiar meeting places, household communication planning, documented contacts, and practicing a family plan. It is linked on f01 and f05. It does not authenticate the invented scene details, which are lesson evidence rather than historical claims.

The optional FBI brochure extraction timed out. No FBI source or unsupported claim attributed to it was included. This did not block the pack; the privacy activities are framed as everyday boundaries and verification, not operational espionage instruction.

## Integration limits

This is a reviewed content artifact, not a claim that the installed app already includes it. The parent integration must merge the pack, render the agreed optional `map` and `memory` fields, hide memory cards before recall, preserve pilot progress, and exercise the player and native build. The map assumes screen coordinates with smaller y values nearer the top.

No browser or native rendering test of this new pack was run by this content author. No installed app was replaced. Automated content checks establish structure and answer consistency, not learner enjoyment, actual session length, or learning transfer. About 20 minutes remains a low-pressure design target, not a measured duration.
