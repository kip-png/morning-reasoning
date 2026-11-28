# Mission story review

Author-pass review below. The parent subsequently adjusted contractions for natural spoken English without changing scene facts. Final wording is in `mission-stories.json`; all 60 scenes were exercised in the installed 1.2.1 bundle verification.

## Scope and checks

Authored a flat ID-to-story mapping in `content/mission-stories.json` for all active daily questions, `f01-q1` through `f10-q6`. Read the complete active questions in canonical `content/missions.json`, including evidence, options, answer keys, model restrictions, exemplars, and rubrics, before authoring. Reviewed each scene against those fields afterward.

- Coverage checked with Python against the canonical non-archived question IDs: 60 exact matches, no missing or extra IDs.
- Each story is two connected sentences, within the requested 25 to 55 word range.
- No em dashes. No answer calculations, directions, preferred options, or reasoning instructions added to the scenes.
- The sole active memory scene, `f02-q1`, names no tray item, position, or item count.
- No canonical content, source files, archived `m01` through `m05` questions, or learner data edited.
- These are narrative additions for integration, not a new installed build. Rendering and regression tests remain with the parent.

## IDs needing special caution

| IDs | Constraint preserved |
| --- | --- |
| `f01-q1`, `f01-q2`, `f01-q3`, `f01-q5`, `f01-q6` | Keep Library, Garden, East path, Old gate, and Town Hall exactly as canonical. Scenes do not supply compass direction, route distance, the confirmed destination, or a preferred response to the new barrier. |
| `f01-q4` | The AI helper is a proposed tool, not a verified route recommendation. No additional flood or closure fact is introduced. |
| `f02-q1` | No tray contents, positions, counts, grouping suggestions, or recall targets appear in the added story. This must remain true if the scene is revised. |
| `f02-q2` | Tidying supplies context but does not identify the changed item or say that any item moved. The before and after notes remain the only change evidence. |
| `f02-q3` | Lee and Sam retain their names. The scene provides no extra witness, photograph, timing explanation, or reason to trust one account over the other. |
| `f02-q5`, `f02-q6` | The visitor's motive stays unknown. No theft, permission, concealment, or return to the desk is added. Canonical time and shelf location stay in the existing evidence. |
| `f03-q1`, `f03-q2`, `f03-q3`, `f03-q5`, `f03-q6` | Requests remain requests, not proof of malicious intent. No private address, exact routine, newly trusted contact, or confirmed pickup permission is invented. |
| `f03-q4`, `f05-q3`, `f07-q6` | These scenes explicitly return to preparation time rather than implying that the learner can change clothes or repack at a later point in an outing. |
| `f04-q2`, `f04-q3`, `f04-q6` | No cause for the crowd's movement or student's behavior is supplied. The uneasy doorway scene is framed before the performance, not after the alarm. |
| `f04-q4`, `f04-q5` | The alarm scene and the earlier blocked-aisle report remain distinct moments. Neither scene names the preferred exit or gives the report's answer. |
| `f05-q1`, `f05-q2`, `f05-q6` | The canonical examples use different named buildings. Do not merge Oak Library with Pine Community Center or invent a walk between them. The scenes share the rain-disrupted-event setting without asserting a transfer. |
| `f05-q4` | The shooter-game comparison is only about short team callouts. It does not imply secrecy or tell the learner whether this code protects the location. |
| `f05-q5` | The added scene does not supply a letter or sample spelling word. The canonical B versus D distinction remains in the question. |
| `f06-q1`, `f06-q2`, `f06-q3` | No direction, distance, or gentler section is named in the scenes. Map orientation, scale, bends, and equal contour intervals remain canonical. |
| `f06-q4`, `f06-q5`, `f06-q6` | These are decisions within a park outing, not proof that every listed route is currently safe. The flood scene changes the earlier conditions; the final scene does not invent an all-clear from staff. |
| `f07-q2`, `f07-q4` | No shelter spot or water source is endorsed by the scene. A shelter discussion does not imply protection from hazards beyond those listed in the question. |
| `f07-q3`, `f10-q2` | Pocket and cargo-opening restrictions must remain visible beneath the stories. No bending, folding, diagonal placement, depth maneuver, or changed dimensions is introduced. |
| `f07-q5` | Heel rubbing remains early discomfort. No blister, injury severity, wet sock diagnosis, or need to end the outing is invented. |
| `f08-q1`, `f08-q2`, `f08-q6`, `f10-q1`, `f10-q6` | Faults stay unconfirmed causes, not diagnoses. Scenes do not make loading, lighting, or departure the immediate priority, so the written-response rubrics retain their alternatives. |
| `f08-q3`, `f08-q4`, `f10-q3` | Circuit, ramp, and wrench comparisons remain models. No extra resistance, friction, load, force value, defective part, or real-equipment repair procedure is added. |
| `f08-q5` | The added label story gives no missing length or arithmetic instruction. Canonical no-overlap and no-gap conditions remain decisive. |
| `f09-q1` | The contrasting incidents are discussed before the outing. They are not newly asserted simultaneous emergencies. |
| `f09-q2`, `f09-q3` | No attempt to approach the fallen wire, medical diagnosis, treatment, or additional casualty is introduced. Elm Park remains the named location in the call scene. |
| `f09-q4`, `f09-q5`, `f09-q6` | Waiting, evacuation, and a choice between safe locations remain separate stages or examples. No scene says a location stays safe after an evacuation order, or that an unconfirmed transfer has occurred. |
| `f10-q4` | The AI checker is proposed, not endorsed. The narrative gives neither the missing condition nor the failing test inputs. |
| `f10-q5` | Hearing protection and gear cases provide a natural club range-visit context only. They do not change the screenshot's private details or packing requirements. No firearm handling, acquisition, modification, or tactics are described. |

## Editorial choices

Existing named settings took priority over retheming. The event, library, hall, and park scenes therefore remain in place. A team-callout comparison and a car-clip comparison bring in gaming and cars where they fit naturally; the final club outing includes range accessories without turning the lessons into weapon instruction. The mystery element comes from conflicting desk accounts and unresolved equipment faults, not invented suspects or extra clues.

The six scenes in each mission share the relevant outing or preparation setting. Where canonical questions switch time or demonstrate a different location, the story signals preparation, an earlier moment, or a fresh example rather than manufacturing continuity that changes the facts.
