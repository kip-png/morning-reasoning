# Morning Reasoning

A Mac app for short, low-pressure morning practice in observation, field skills, practical physics, geometry, communication and judgment. I built it for a teenage learner at home.

## Why it is here

This is the project where I learned the most about teaching with AI in the loop:

- **AI wrote drafts, reviews decided.** AI agents drafted the lessons and code at my direction. Every lesson pack then went through a written review (see the `content/*REVIEW.md` files), and a second editing pass rewrote the stories into language a teenager would use.
- **It teaches before it tests.** Each new idea opens with a short teaching note. Hints and full walkthroughs are always available and carry no penalty.
- **It is honest about what it measures.** Progress describes activity, not intelligence. Help used is recorded as supported practice, not as independent success.
- **It got better in rounds.** Versions 1.2 through 1.4 each fixed something a review round caught: misleading Resume buttons, awkward 3D controls, questions that read like a textbook.
- **Nothing leaves the device.** No account, no analytics, no live AI, no internet connection.

The app has 10 daily missions with six challenges each, a practice lab with 59 examples across four tracks, and an 84-term glossary. The automated tests check the software and the answer keys. They do not prove anyone learned anything, and the Limits section below says so.

The rest of this page is the user and developer guide.

## Use it

Open **Morning Reasoning** from your user Applications folder. Choose **Start today's mission**. The next unseen mission becomes available on the next calendar day after completion. An unfinished mission stays available until finished. Missed days create no backlog.

Version **1.4.1** adds separate X/Y/Z rotation sliders with live degree readouts. Inspection sliders cover −180° to 180°; selected-piece sliders snap to 90° turns. Models stay visible while using the lower controls. Existing mouse and keyboard controls remain available.

Version **1.4.0** fixes the independent-review recovery, keyboard-focus and glossary-cue issues, and replaces limited-angle dragging with unrestricted 3D orbit, screen-plane movement, projected X/Y/Z precision modes and stable framing. The original six-question round length is now defined once; practice calibration rules are unchanged.

Version **1.3.0** fixes misleading Resume buttons, preserves a paused round per track, and adds mouse-driven 3D inspection and assembly. You can switch tracks without losing unfinished work.

Version **1.2.1** gives every active question a short story in natural teenage language, with game, gear, range-day, car and outdoor contexts. This editorial update covers all 60 daily questions and 59 practice examples, while preserving their facts, answers and saved-progress meanings.

Version **1.2** adds an adaptive **Practice Lab** alongside the **10 daily missions**. It remains a finite offline curriculum, not an endless content generator:

1. **The Route Home Changed:** map reading, changing routes, and checking a simple AI rule.
2. **The Observation Desk:** a visual memory tray, noticing changes, and accurate reports.
3. **A Conversation That Asks Too Much:** privacy, boundaries, and checking pickup claims.
4. **Read the Room:** exits, crowd changes, hunches, and reasonable precautions.
5. **A Clear Message:** useful location reports and family fallback plans.
6. **Find Your Way Back:** directions, scale, slopes, and known landmarks.
7. **Pack for the Weather:** layers, shelter hazards, drinking water, and foot care.
8. **A Small Problem Before It Grows:** equipment checks, circuits, ramps, and one missing length.
9. **When Help Takes Time:** emergency recognition, safe waiting, and clear calls for help.
10. **The Crew Chief Test:** useful symptom reports, geometry, leverage, and checking AI.

The original five missions and their saved answers remain under **Missions > Original pilot and saved answers**, and in the Parent guide. They no longer appear in daily rotation. New lessons have new IDs so previous answers are never reused for different questions. You can try any new mission immediately from Missions.

Each mission has six challenges, including an ungraded explanation. About 20 minutes is a design target, not a tested duration. Finishing sooner is fine. Do not add extra work merely to fill time.

## Practice Lab: complementary skills

Choose **Practice lab** in the navigation or **Open the practice lab** on Today. A six-question round can replace part of the morning mission rather than add more schoolwork. Four tracks remember their own difficulty:

- **Spatial reasoning:** six levels from drawn 2D shapes and 3D solids to mental rotation, cross-sections, rebuilding separated pieces, and fitting three pieces into a 3D target. The models use real coordinates projected into SVG. Buttons move along X/Y/Z and turn pieces through 24 rigid orientations; no dragging is required.
- **Detective desk:** 16 original mini-cases across four levels. Close observation, timelines, contradictions, patient neutral follow-up questions, competing explanations, and revising a theory. Cases borrow the investigative approach, not copyrighted characters or stories.
- **Observation & evidence:** four levels of separating observations from interpretations, checking sources, and testing explanations.
- **Practical logic & AI checks:** four levels of following instructions, AND/OR conditions, source limits, and checking outputs. No algebra drills.

Two consecutive independent correct first checks raise the difficulty. An incorrect answer steps the next question down one level, then provides at least two different successful practice examples before advancing again. Hints, reveals, walkthroughs, and the parent first-hint setting count as supported practice, not independent successes. Answers lock after checking so repeated clicks cannot earn advancement.

There are **59 distinct practice examples**: 19 spatial, 16 detective, 12 observation, and 12 logic. Repeats are labeled **REVIEW**. Review can recalibrate difficulty but is not claimed as fresh mastery. The latest 120 checked attempts per track are retained. Each track keeps its own unfinished round. A card says Resume only when that track has saved work; other tracks remain available to start. The Parent guide shows each track's current level and recent activity.

**Geometry boundary:** cutting questions ask the learner to predict a cut face from a drawn plane, including an ideal curved banana-like tube. Hands-on reassembly uses rigid block pieces, not a freeform fruit-cutting simulator. Rotation reveals and worked assemblies are explicitly supported practice. This is not an intelligence test or evidence of hands-on competence.

## Axis sliders

Each 3D model has X, Y and Z rotation sliders under **Inspect view/object**, with live angle readouts. In assembly questions, choose Piece A/B/C and use **Rotate selected piece** to turn that actual piece rather than the view. Piece sliders use 0°, 90°, 180° and 270° so the pieces continue to fit the grid.

Sliders use fixed reference axes in X, then Y, then Z order. Dragging previews the model without replacing the active slider; release saves. Arrow keys work repeatedly without losing focus. Escape cancels a pending drag. Mental rotation remains Explore-gated, and supported inspection remains marked as assistance. Models are kept in sight while scrolling to the sliders.

## Mouse controls in spatial practice

- On 3D questions, drag the model to rotate the view. The coordinate system and answer do not change. Reset view returns to the original angle.
- Mental-rotation questions stay fixed until **Explore in 3D (supported)**. Inspecting an ungraded identification, slice or rotation question counts as supported practice, not an independent success.
- In assemblies, select Piece A/B/C, then use **Move piece · screen** for movement following your pointer in the current view. Use **Move · X**, **Move · Y**, or **Move · Z** for one world axis; follow its projected arrow. Shift temporarily selects Z. Choose **Turn piece** and X/Y/Z, then drag horizontally for rigid quarter-turns.
- **Rotate view** or dragging the target changes both views together without moving any pieces. Assembly movement/turning is the intended answer interaction and does not itself mark assistance.
- Axis buttons and keyboard camera controls remain available. Escape cancels an unfinished drag. A completed drag saves once; cancelled gestures do not change saved work.
- Orbit has no yaw wall or pole limit. Alt/Option-drag rolls the view. Framing no longer shifts or rescales while manipulating; use **Fit view**, **Zoom in/out**, or **Reset view** explicitly when needed.
- If a precision axis points directly into the screen, it has no visible projected direction; upward dragging explicitly means positive on that axis. Screen-plane mode remains usable at those angles. Positions still snap to the grid within the original ±6 work area.

## Help without pressure

- Read the short teaching note before a new concept.
- Request up to three hints or open a full walkthrough. No penalty.
- The **Glossary** has 84 searchable definitions, everyday examples, categories, and related terms. Open it during a question, then use **Back to my question**. Typed work remains in place.
- Relevant glossary terms appear beside challenges. Worked-explanation terms appear only after resolution. Checking an answer moves keyboard focus to its feedback.
- The visual memory tray waits until you choose **Hide the tray**. Recall is ungraded; remembered items and honest gaps are both useful.
- Geometry puzzles have a **Rotate 90°** button; no dragging is required.
- The circuit model lets you open and close a switch without submitting your answer.
- Pause any time. Your daily progress is saved automatically.
- **Missions** lets you preview or review. These records are separate from the original daily attempt.
- The finish screen asks whether the challenge felt right and whether another mission sounds appealing. This feedback is stored locally for parent review, not sent anywhere.

## Parent guide

The guide contains worked answers, common misunderstandings, hint and walkthrough use, saved written responses, a first-hint support setting, and progress import/export. This view is not password-protected. Progress describes activity, not intelligence or independent mastery. The app does not automatically grade free-written explanations.

Use this revised pack to judge reading comfort, interest, effort, and actual duration. Questions now open with short narrative scenes rather than relying on compressed prompts and disconnected setup bullets. The detective scenes incorporate their clues in prose; other exercises retain a separate facts panel where useful. There is only one missing-number algebra question in the 60 new challenges. No account, subscription, analytics, live AI, or internet connection is required.

## Privacy and backup

Native app progress is saved to:

`~/Library/Application Support/Morning Reasoning/progress.json`

Use **Parent guide > Export progress** to make a JSON backup. Backups contain written answers; keep them private. **Import backup** validates the file and asks before replacing current progress. Quit and reopen the app to load saved work. App updates should preserve Application Support data.

If saved progress cannot load, a recovery screen blocks lessons before any new unsavable work can begin. Import a compatible backup, or explicitly choose **Start fresh with backup**. Starting fresh does not recover old answers: it copies the unreadable original to a separate verified backup, then verifies the new blank file before unlocking lessons. Native recovery preserves both malformed JSON and readable JSON with an incompatible schema. A failed backup/save leaves the recovery gate in place.

All bundled resources are local. Native navigation and resource rules block remote content, and the web page's security policy denies network connections. The app does not interact with hardware, wiring, vehicles, or firearms. While traveling, use only as a passenger; stop screen use if it causes motion sickness.

## Mac compatibility

This build targets **Apple silicon Macs, macOS 13 or later**. It is a self-contained Cocoa application with a bundled WKWebView interface. No Python, Node, web server, browser installation, or developer tools are needed to use the packaged app.

The app is locally ad hoc signed, not Apple-notarized. This is suitable for this local installation; transferring a downloaded copy to another Mac can trigger Gatekeeper review. An Intel build and public notarized distribution are not included.

## Development

- `content/missions.json`: canonical combined pack, including archived original lessons, answer keys, hints, and validation metadata. The field-pack fragments are authoring drafts; the combined file includes the parent editorial changes.
- `content/glossary.json`: plain-English reference terms.
- `content/mission-stories.json`, `content/practice-stories.json`: canonical narrative text, bundled into `stories.js`.
- `src/story.js`: stable narrative lookup, including repeated detective variants. This layer does not alter answer keys or saved attempt IDs.
- `src/core.js`: daily selection, answer checking, progress validation.
- `src/practice.js`, `src/spatial.js`, `src/detective.js`: adaptive rounds, geometry, and case files.
- `src/lab.css`: incremental interface polish and spatial workbench styling.
- `src/spatial-mouse.js`, `src/spatial-mouse.css`: stable-root pointer handling, preview, gesture cancellation and mouse controls.
- `content/practice-notes.md`: adaptive rules, finite-bank behavior, persistence and integration.
- `src/app.js`, `src/styles.css`, `index.html`: local lesson player and interface.
- `native/`: Swift host and verified atomic persistence.
- `scripts/build_mac.py`: compiles, bundles content as local scripts, and signs the Mac application.
- `tests/`: content, progress, browser interaction, offline bundle, and native tests.

Build using Apple's command line tools and Python 3.9+:

```sh
python3 scripts/build_mac.py
```

Output: `dist/Morning Reasoning.app`. The builder refuses to overwrite an installed application. Generated `missions.js` and `glossary.js` exist inside the bundle; opening the unbuilt source `index.html` directly is not the supported distribution.

Verification commands:

```sh
node --test tests/*.test.cjs
python3 tests/player_test.py
python3 tests/practice_host_test.py
python3 tests/practice_ui_test.py
python3 tests/spatial_ui_test.py
python3 tests/spatial_mouse_ui_test.py
python3 tests/mouse_motion_ui_test.py
python3 tests/spatial_sliders_ui_test.py
python3 tests/review_fixes_ui_test.py
python3 tests/story_ui_test.py
python3 tests/native_test.py
python3 scripts/build_mac.py
python3 tests/bundle_test.py
python3 tests/lab_bundle_test.py
python3 tests/practice_resume_ui_test.py
python3 tests/mouse_bundle_test.py
python3 tests/sliders_bundle_test.py
python3 tests/review_bundle_test.py
python3 tests/actual_native_smoke.py
python3 tests/native_lab_smoke.py
python3 tests/native_resume_smoke.py
python3 tests/native_mouse_smoke.py
python3 tests/native_sliders_smoke.py
python3 tests/native_recovery_smoke.py
"dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning" --smoke-test "$PWD/tests/artifacts/native-smoke.json"
```

Browser tests use Python Playwright with the locally installed Chrome channel. Native tests use disposable data directories, never learner progress. The smoke test writes its own isolated progress, receipt, and WKWebView screenshot. Runtime use has no such testing dependencies.

## Limits

The pack covers introductory, non-combat practical skills, not the full planned practical-life curriculum. Additional reviewed packs are needed after ten daily missions. The app does not automatically review written answers with AI, and Wispr Flow integration has not been exercised end to end. Session timing, student enjoyment, and learning transfer require actual use. Automated tests verify software and answer consistency, not educational outcomes.
