(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MRDetective = api;
}(typeof window !== 'undefined' ? window : null, function () {
  'use strict';
  const bank = [[{
    caseTitle: 'The Crescent on the Cloth',
    setup: ['Rain taps the bike workshop roof. Your repair cloth is on the bench.', 'You see a crescent-shaped grease mark on it. Kit says, "Someone wiped the missing spanner on that."'],
    prompt: 'Which statement records an observation rather than an explanation?',
    teach: 'An observation describes what you directly notice. An inference suggests what it might mean.',
    hint: 'A shape can be seen. What made it is a separate question.',
    explanation: 'You observed the grease mark. A spanner might have made it, but the mark alone does not establish its source or anyone\'s actions.',
    options: [
      { id: 'mark', text: 'There is a crescent-shaped grease mark on the cloth.' },
      { id: 'spanner', text: 'The missing spanner made the mark.' },
      { id: 'kit', text: 'Kit moved the spanner.' },
      { id: 'hiding', text: 'Someone is hiding the spanner.' }
    ], answer: 'mark'
  }, {
    caseTitle: 'The Empty Token Tin',
    setup: ['The game room smells of warm dust. The blue token tin is empty.', 'Rae says, "I saw Jo carrying a blue tin yesterday." You did not see that happen.'],
    prompt: 'Which note keeps testimony separate from your own observation?',
    teach: 'Testimony is someone\'s account. Record who said it instead of turning it into something you witnessed.',
    hint: 'Which note makes the source of the information clear?',
    explanation: 'You saw the empty tin and heard Rae\'s account. You did not see Jo carry it, check its contents then, or learn why it was moved.',
    options: [{ id: 'source', text: 'Rae reports seeing Jo carry a blue tin yesterday.' }, { id: 'saw', text: 'I saw Jo take the tokens yesterday.' }, { id: 'purpose', text: 'Jo carried the tin to hide the tokens.' }, { id: 'certain', text: 'Rae proved that Jo has the tokens.' }], answer: 'source'
  }, {
    caseTitle: 'The Damp Map Corner',
    setup: ['At the public campsite, you find your folded route map on the picnic table.', 'You see that one corner is wet. The rest feels dry. A cup stands nearby, but you did not see a spill.'],
    prompt: 'Which claim goes beyond what you directly observed?',
    teach: 'A nearby object can suggest an explanation without establishing it.',
    hint: 'Separate the wet patch from a claim about how it happened.',
    explanation: 'The cup may have spilled, but proximity is not proof. Rain, a wet hand, or another source could also explain the wet corner.',
    options: [{ id: 'spill', text: 'The cup spilled onto the map.' }, { id: 'wet', text: 'One corner of the map is wet.' }, { id: 'dry', text: 'Most of the map feels dry.' }, { id: 'cup', text: 'A cup stands near the map.' }], answer: 'spill'
  }, {
    caseTitle: 'The Atlas Shelf',
    setup: ['Late sunlight crosses the library desk. You are looking for the club\'s atlas.', 'The librarian offers three possible shelves: A has green labels, B has white labels, C has orange labels.', 'You directly saw the atlas placed beside an orange shelf label this morning.'],
    prompt: 'Which clue is relevant to choosing the first shelf to check?',
    teach: 'A relevant clue helps distinguish between the possibilities you are considering.',
    hint: 'Which detail connects the atlas to one of the three shelves?',
    explanation: 'The orange label points to shelf C as a sensible first check. The atlas could have moved since morning, so this is a lead, not a guarantee.',
    options: [{ id: 'orange', text: 'The atlas was beside an orange shelf label.' }, { id: 'sun', text: 'Sunlight crosses the desk.' }, { id: 'club', text: 'The atlas belongs to the club.' }, { id: 'late', text: 'It is late in the day.' }], answer: 'orange'
  }], [{
    caseTitle: 'The Workshop Closing Order',
    setup: ['At the bike workshop, the closing checklist has lost its numbers.', 'All three tasks happened once: cover the bikes, sweep the floor, lock the door.', 'The bikes were covered before sweeping. The door was locked after sweeping.'],
    prompt: 'Which order fits both clues?',
    teach: 'Deduction means finding what must follow if the given facts are true.',
    hint: 'Place sweeping between the two other tasks.',
    explanation: 'Covering comes before sweeping, and locking comes after it. Only cover, sweep, lock satisfies both constraints.',
    options: [{ id: 'csl', text: 'Cover, sweep, lock.' }, { id: 'scl', text: 'Sweep, cover, lock.' }, { id: 'cls', text: 'Cover, lock, sweep.' }, { id: 'lsc', text: 'Lock, sweep, cover.' }], answer: 'csl'
  }, {
    caseTitle: 'The Game Room Window',
    setup: ['The game room\'s wall clock was checked and is accurate.', 'At 4:00 you directly saw the scorebook on the desk. At 4:10 it was gone.', 'The attendant continuously watched Lee outside from 3:55 to 4:15. Moving the book requires being inside.'],
    prompt: 'Taking these records as accurate, what can you rule out?',
    teach: 'An alibi places someone elsewhere during the relevant time. It rules out only what that timing actually excludes.',
    hint: 'The book moved during the interval Lee was continuously outside.',
    explanation: 'Lee could not personally move it during that interval. This does not identify who moved it or rule out every possible earlier involvement.',
    options: [{ id: 'lee', text: 'Lee personally moved the book between 4:00 and 4:10.' }, { id: 'earlier', text: 'Lee saw the book before 3:55.' }, { id: 'attendant', text: 'The attendant knows where the book is now.' }, { id: 'drawer', text: 'Someone put the book in a drawer.' }], answer: 'lee'
  }, {
    caseTitle: 'The Three Trail Cards',
    setup: ['The camp host has three route cards in a row: Pine, Creek, and Ridge.', 'Each card appears exactly once. Pine is somewhere left of Ridge.', 'Creek is not in the first or last position.'],
    prompt: 'Which card must be last?',
    teach: 'Use fixed positions first, then apply the remaining constraint.',
    hint: 'Creek occupies the middle. Which order can the other two have?',
    explanation: 'Creek must be in the middle. Pine must be left of Ridge, leaving Pine, Creek, Ridge as the only possible order.',
    options: [{ id: 'ridge', text: 'Ridge.' }, { id: 'pine', text: 'Pine.' }, { id: 'creek', text: 'Creek.' }, { id: 'unknown', text: 'The clues allow more than one last card.' }], answer: 'ridge'
  }, {
    caseTitle: 'The Library Bell',
    setup: ['An accurate library log records the reading bell at 5:00 and the desk lamp going out at 5:05.', 'Ash says, "I returned the atlas after the lamp went out, but before the bell rang."', 'Both events happened only once that afternoon.'],
    prompt: 'What conflicts with the recorded order?',
    teach: 'A contradiction means claims cannot all be true together. It need not mean someone deliberately lied.',
    hint: 'Could one return happen after 5:05 and before 5:00 that afternoon?',
    explanation: 'The claimed interval is impossible under the accurate log. Ash might have mixed up the events or remembered incorrectly; intent is not established.',
    options: [{ id: 'interval', text: 'The return cannot be both after the lamp went out and before the bell.' }, { id: 'lie', text: 'The log proves Ash deliberately lied.' }, { id: 'lamp', text: 'The lamp must have gone out before the bell.' }, { id: 'absent', text: 'Ash could not have visited the library that day.' }], answer: 'interval'
  }], [{
    caseTitle: 'The Rolling Spanner',
    setup: ['The bike workshop\'s small spanner has vanished from a sloping bench.', 'Kit suggests it rolled into the open tray below. Mo suggests it was put in the cupboard.', 'The owner permits you to inspect the tray and cupboard. You want the most direct first test of Kit\'s explanation.'],
    prompt: 'Which check most directly tests the rolling explanation?',
    teach: 'Test an explanation where it predicts evidence, rather than treating a good story as a solved case.',
    hint: 'Kit\'s explanation predicts a specific destination.',
    explanation: 'Inspecting the tray checks the predicted destination directly. An empty tray would weaken this explanation, not prove someone hid the tool.',
    options: [{ id: 'tray', text: 'Look in the open tray beneath the bench.' }, { id: 'nerves', text: 'Decide whether Kit looks nervous.' }, { id: 'paint', text: 'Check the cupboard\'s paint color.' }, { id: 'repeat', text: 'Ask Kit to repeat the same suggestion more confidently.' }], answer: 'tray'
  }, {
    caseTitle: 'One More Question at the Arcade',
    setup: ['In the game room, the club\'s token tin is now under the side table.', 'Rae says, "Jo was carrying a blue tin." Jo says, "I carried the biscuit tin."', 'The token tin has a star on its lid. The biscuit tin has a moon. Both tins are blue. Rae is willing to clarify.'],
    prompt: 'Which neutral question best distinguishes the two tins in Rae\'s account?',
    teach: 'Patient questioning asks for a useful detail without supplying the answer or assuming wrongdoing.',
    hint: 'Ask about a feature that differs, without suggesting which symbol Rae should remember.',
    explanation: 'An open question about the lid can distinguish star from moon without planting either answer. Rae may not remember, which is useful to record too.',
    options: [{ id: 'lid', text: 'What, if anything, do you remember seeing on the lid?' }, { id: 'admit', text: 'Why will Jo not admit taking our tokens?' }, { id: 'star', text: 'You saw a star on it, didn\'t you?' }, { id: 'blue', text: 'Was the tin blue?' }], answer: 'lid'
  }, {
    caseTitle: 'The Covered Camp Map',
    setup: ['Your favorite explanation for the wet route map is rain through the shelter roof.', 'The map stayed under the shelter all afternoon. A friend suggests a leaking bottle instead.', 'The host has time for one safe check now. You want evidence that could weaken your rain explanation.'],
    prompt: 'Which finding would most directly weaken rain through the roof as the cause?',
    teach: 'Disconfirming evidence counts against your favorite explanation. Look for it on purpose.',
    hint: 'Which result challenges the proposed path the rain took?',
    explanation: 'An intact, dry roof underside directly above the map after rain weakens the proposed leak path. It does not by itself prove a bottle leaked.',
    options: [{ id: 'roof', text: 'The roof directly above the map is intact and dry underneath after the rain.' }, { id: 'cloud', text: 'Dark clouds were visible earlier.' }, { id: 'wet', text: 'The map still has a wet corner.' }, { id: 'prefer', text: 'Your friend agrees that rain sounds likely.' }], answer: 'roof'
  }, {
    caseTitle: 'The Atlas Under the Desk',
    setup: ['You find the missing atlas under the library desk, directly below a wide gap at the back.', 'It was last seen open on that desk. The librarian had the window open during strong gusts.', 'Nobody saw it fall or saw anyone move it.'],
    prompt: 'Which is the best current explanation, without claiming certainty?',
    teach: 'Abduction means choosing the explanation that best fits the clues so far. It remains open to revision.',
    hint: 'Prefer a modest explanation that connects the known location, gap, and gusts.',
    explanation: 'A gust moving the atlas through the gap fits several clues without inventing a person\'s motive. It is a working explanation, not an observed event.',
    options: [{ id: 'gust', text: 'A gust may have pushed the atlas through the gap.' }, { id: 'plot', text: 'The librarian hid it to stop the club reading.' }, { id: 'certain', text: 'The atlas certainly fell because of the wind.' }, { id: 'none', text: 'No explanation is worth considering until someone confesses.' }], answer: 'gust'
  }], [{
    caseTitle: 'The Spanner Beyond the Tray',
    setup: ['At the workshop, you thought the missing spanner had rolled into the tray below the sloping bench.', 'With permission, you find the tray empty and the spanner inside the closed cupboard.', 'Nobody saw it moved. Kit had suggested the tray; Mo had suggested the cupboard.'],
    prompt: 'How should you update your explanation?',
    teach: 'New evidence can settle a location without settling the route, the person, or the reason.',
    hint: 'Finding an object where someone predicted does not prove they put it there.',
    explanation: 'The cupboard finding defeats the simple claim that the spanner is still in the tray. It does not reveal who moved it, whether it rolled earlier, or anyone\'s motive.',
    options: [{ id: 'update', text: 'It is in the cupboard; who put it there and why remain unresolved.' }, { id: 'mo', text: 'Mo must have hidden it because Mo guessed correctly.' }, { id: 'kit', text: 'Kit must have lied about the tray.' }, { id: 'never', text: 'It cannot ever have rolled off the bench.' }], answer: 'update'
  }, {
    caseTitle: 'The Two Blue Tins',
    setup: ['In the game room, the token tin has a star and the biscuit tin has a moon. Both are blue.', 'Rae first said, "Jo carried a blue tin." Asked neutrally about the lid, Rae recalls a moon.', 'With permission, you open the star tin under the side table. All club tokens are inside. Nobody saw who put it there.'],
    prompt: 'Which conclusion best fits both new clues?',
    teach: 'Update each claim separately. Resolving a mix-up does not answer every remaining question.',
    hint: 'The lid detail concerns Jo\'s tin; the token count concerns what is missing.',
    explanation: 'Rae\'s clarified account points to the biscuit tin, and the tokens have been found. Neither clue identifies who placed the token tin under the table.',
    options: [{ id: 'resolved', text: 'Rae\'s account points to the biscuit tin; the tokens are found, but their mover is unknown.' }, { id: 'jo', text: 'Jo must have placed the token tin under the table.' }, { id: 'false', text: 'Rae\'s entire original account was false.' }, { id: 'missing', text: 'The tokens must still be missing because the tins were confused.' }], answer: 'resolved'
  }, {
    caseTitle: 'The Bottle Test',
    setup: ['At camp, you considered rain and a bottle leak as causes of the map\'s wet corner.', 'The host confirms the map stayed beneath an intact roof, dry underneath during the rain.', 'With permission, you place the same closed bottle on dry paper. It leaks at the cap. Nobody watched the map when it became wet.'],
    prompt: 'What is the strongest justified update?',
    teach: 'Several independent clues can favor one explanation without proving the unobserved event.',
    hint: 'Separate showing that the bottle can leak from showing that it caused this particular wet patch.',
    explanation: 'The dry shelter weakens direct rain, while the test demonstrates a possible bottle leak. Together they favor the bottle, but do not establish the map\'s exact history.',
    options: [{ id: 'bottle', text: 'A bottle leak is now better supported than direct rain, but the actual cause is not certain.' }, { id: 'proof', text: 'The bottle test proves exactly how the map became wet.' }, { id: 'rain', text: 'Direct rain is still better supported because it rained nearby.' }, { id: 'equal', text: 'The new evidence gives no reason to favor either explanation.' }], answer: 'bottle'
  }, {
    caseTitle: 'The Atlas and the Window Catch',
    setup: ['You thought a gust pushed the library atlas off the desk through a gap.', 'A time-stamped photo shows it on the desk at 2:00. The librarian then closed and latched the window at 2:05.', 'You found it on the floor at 2:20. The window stayed latched after 2:05. Nobody watched the atlas between 2:00 and 2:20.'],
    prompt: 'Does the latched window rule out your gust explanation?',
    teach: 'Compare the evidence\'s time range with the whole possible event window before ruling something out.',
    hint: 'There is an unwatched interval before the window was latched.',
    explanation: 'The atlas could have fallen between 2:00 and 2:05, before the window was latched. That keeps the gust explanation possible, but does not establish it.',
    options: [{ id: 'possible', text: 'No. It could have fallen before 2:05; a gust remains possible, not proven.' }, { id: 'excluded', text: 'Yes. A closed window at 2:20 rules out any earlier gust.' }, { id: 'proved', text: 'No. The photo proves a gust moved it.' }, { id: 'person', text: 'Yes. The latch proves a person deliberately hid it.' }], answer: 'possible'
  }]];
  return { variantCount: 4, makeQuestion(level, serial) {
    if (!Number.isInteger(level) || level < 1 || level > 4) {
      throw new RangeError('level must be an integer from 1 to 4');
    }
    if (!Number.isSafeInteger(serial) || serial < 0) {
      throw new RangeError('serial must be a nonnegative safe integer');
    }
    const entry = JSON.parse(JSON.stringify(bank[level - 1][serial % 4]));
    // Offset both within a bank pass and on repeat visits to the same case.
    const offset = (serial % 4 + Math.floor(serial / 4) % 4 + level - 1) % 4;
    entry.options = entry.options.slice(offset).concat(entry.options.slice(0, offset));
    return { id: `detective-${level}-${serial}`, type: 'choice', ...entry };
  } };
}));
