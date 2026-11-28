"""Isolated offline fixture, real delegated controls, installed Chrome. No learner storage."""
from pathlib import Path
import tempfile
import unittest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class SpatialUI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        scratch = Path(tempfile.gettempdir()) / 'morning-reasoning-tests'
        scratch.mkdir(parents=True, exist_ok=True)
        cls.temp = tempfile.TemporaryDirectory(prefix='mr-spatial-', dir=scratch)
        fixture = Path(cls.temp.name) / 'fixture.html'
        fixture.write_text('''<!doctype html><meta charset="utf-8"><title>Spatial isolated fixture</title>
<link rel="stylesheet" href="''' + (ROOT / 'src/styles.css').as_uri() + '''">
<link rel="stylesheet" href="''' + (ROOT / 'src/lab.css').as_uri() + '''">
<main><h1 id="prompt"></h1><div id="stage"></div><button id="check">Check answer</button><output id="result"></output></main>
<script src="''' + (ROOT / 'src/spatial.js').as_uri() + '''"></script><script>
window.loadQuestion=(level,serial)=>{window.q=MRSpatial.makeQuestion(level,serial);window.r={};paint();document.querySelector('#result').textContent='';};
function paint(){document.querySelector('#prompt').textContent=q.prompt;document.querySelector('#stage').innerHTML=MRSpatial.render(q,r);}
document.querySelector('#stage').addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(el&&MRSpatial.act(q,r,el.dataset.action,el))paint();});
document.querySelector('#check').onclick=()=>{document.querySelector('#result').textContent=MRSpatial.check(q,r)?'Correct':'Not yet';};
loadQuestion(5,0);
</script>''')
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(channel='chrome', headless=True)
        cls.context = cls.browser.new_context(viewport={"width": 1100, "height": 1000}, offline=True)
        cls.page = cls.context.new_page()
        cls.errors = []
        cls.page.on('pageerror', lambda error: cls.errors.append(str(error)))
        cls.page.goto(fixture.as_uri())

    @classmethod
    def tearDownClass(cls):
        cls.context.close()
        cls.browser.close()
        cls.pw.stop()
        cls.temp.cleanup()

    def test_choices_are_keyboard_accessible_and_all_visual_variants_work_offline(self):
        for level, count in [(1, 3), (2, 3), (3, 3), (4, 4)]:
            for serial in range(count):
                with self.subTest(level=level, serial=serial):
                    self.page.evaluate('([l,s])=>loadQuestion(l,s)', [level, serial])
                    answer = self.page.evaluate('q.answer')
                    button = self.page.locator(f'[data-action="spatial-choose"][data-value="{answer}"]')
                    button.focus()
                    button.press('Enter')
                    self.assertEqual(self.page.evaluate('r.value'), answer)
                    self.assertEqual(button.get_attribute('aria-pressed'), 'true')
                    self.page.locator('#check').click()
                    self.assertEqual(self.page.locator('#result').inner_text(), 'Correct')
                    self.assertGreater(self.page.locator('#stage svg').count(), 0)
        self.assertEqual(self.errors, [])

    def test_predict_before_reveal_records_assistance(self):
        self.page.evaluate('loadQuestion(3,2)')
        self.assertFalse(self.page.evaluate('!!r.assisted'))
        reveal = self.page.locator('[data-action="spatial-reveal"]')
        reveal.focus()
        reveal.press('Space')
        self.assertTrue(self.page.evaluate('r.assisted && r.revealed'))
        self.assertIn('Revealed result', self.page.locator('#stage').inner_text())

    def test_all_assemblies_solve_through_actual_piece_turn_and_move_buttons(self):
        for level in [5, 6]:
            for serial in range(3):
                with self.subTest(level=level, serial=serial):
                    self.page.evaluate('([l,s])=>loadQuestion(l,s)', [level, serial])
                    self.page.locator('#check').click()
                    self.assertEqual(self.page.locator('#result').inner_text(), 'Not yet')
                    solution = self.page.evaluate('q.solution')
                    for index, target in enumerate(solution):
                        select = self.page.locator(f'[data-action="spatial-select"][data-value="{index}"]')
                        select.focus()
                        select.press('Enter')
                        path = self.page.evaluate('([i,t])=>MRSpatial.geometry.rotationPath(r.pieces[i].rotation,t)', [index, target['rotation']])
                        for axis in path:
                            self.page.locator(f'[data-action="spatial-rotate"][data-axis="{axis}"]').click()
                        position = self.page.evaluate('(i)=>r.pieces[i].position', index)
                        for a, axis in enumerate('xyz'):
                            delta = target['position'][a] - position[a]
                            for _ in range(abs(delta)):
                                button = self.page.locator(f'[data-action="spatial-move"][data-axis="{axis}"][data-step="{1 if delta > 0 else -1}"]')
                                button.focus()
                                button.press('Enter')
                    self.page.locator('#check').click()
                    self.assertEqual(self.page.locator('#result').inner_text(), 'Correct')
                    self.assertFalse(self.page.evaluate('!!r.assisted'))
                    self.assertIn('0 overlapping', self.page.locator('[role="status"]').inner_text())
        self.assertEqual(self.errors, [])

    def test_reset_preserves_assistance_and_work_is_roundtrip_serializable(self):
        self.page.evaluate('loadQuestion(6,1)')
        self.page.locator('[data-action="spatial-reveal"]').click()
        self.assertTrue(self.page.evaluate('MRSpatial.check(q,r)'))
        self.page.evaluate('r=JSON.parse(JSON.stringify(r));paint()')
        self.assertTrue(self.page.evaluate('MRSpatial.check(q,r)'))
        self.page.locator('[data-action="spatial-reset"]').click()
        self.assertTrue(self.page.evaluate('r.assisted'))
        self.assertFalse(self.page.evaluate('MRSpatial.check(q,r)'))

    def test_piece_labels_are_attached_to_the_projected_models(self):
        self.page.evaluate('loadQuestion(6, 0)')
        labels = self.page.locator('svg [data-piece-label]')
        self.assertEqual(labels.all_text_contents(), ['A', 'B', 'C'])
        self.assertEqual(self.errors, [])


if __name__ == '__main__':
    unittest.main(verbosity=2)
