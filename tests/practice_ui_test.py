"""Real browser tests with disposable storage. Never reads learner progress."""
import json
import os
import pathlib
import tempfile
import unittest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]

class PracticeUITest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(channel='chrome')

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.ctx = self.browser.new_context(viewport={'width': 1180, 'height': 820})
        self.page = self.ctx.new_page()
        self.errors = []
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.tmp = tempfile.TemporaryDirectory(dir=os.environ['TMPDIR'])
        f = pathlib.Path(self.tmp.name) / 'practice.html'
        scripts = ''.join('<script src="' + (ROOT / ('src/' + name + '.js')).as_uri() + '"></script>' for name in ['core', 'spatial', 'detective', 'practice', 'app'])
        fixture = '<!doctype html><meta charset="utf-8"><div id="app"></div><div id="status"></div>' + scripts
        self.page.add_init_script('window.MISSIONS=' + (ROOT/'content/missions.json').read_text() + ';window.GLOSSARY=' + (ROOT/'content/glossary.json').read_text() + ';')
        f.write_text(fixture)
        self.page.goto(f.as_uri())

    def tearDown(self):
        self.ctx.close()
        self.tmp.cleanup()

    def test_practice_layout_has_levels_help_and_pause_without_requiring_more_work(self):
        p = self.page
        p.get_by_role('button', name='Practice lab', exact=True).click()
        self.assertEqual(p.locator('.practice-grid .practice-card').count(), 4)
        self.assertIn('replace part', p.locator('main').inner_text())
        p.locator('[data-action="practice-start"][data-track="observation"]').click()
        self.assertEqual(p.locator('.practice-top').count(), 1)
        self.assertEqual(p.locator('.practice-layout .practice-question').count(), 1)
        self.assertEqual(p.locator('.practice-coach').count(), 1)
        self.assertEqual(p.locator('.practice-levels').count(), 1)
        self.assertEqual(p.locator('.practice-progress').count(), 1)
        p.locator('[data-action="practice-choose"][data-value="0"]').click()
        p.get_by_role('button', name='Check answer', exact=True).click()
        self.assertEqual(p.locator('.practice-feedback').count(), 1)
        p.get_by_role('button', name='Today', exact=True).click()
        p.get_by_role('button', name='Practice lab', exact=True).click()
        self.assertIn('That fits', p.locator('.practice-feedback').inner_text())
        self.assertEqual(self.errors, [])

    def test_choice_glossary_and_reload_preserve_checked_attempt_once(self):
        p = self.page
        p.get_by_role('button', name='Practice lab', exact=True).click()
        p.locator('[data-action="practice-start"][data-track="logic"]').click()
        self.assertTrue(p.get_by_role('button', name='Check answer', exact=True).is_disabled())
        p.locator('[data-action="practice-choose"][data-value="0"]').click()
        before = p.locator('#question-title').inner_text()
        p.get_by_role('button', name='Look up a word', exact=True).click()
        p.get_by_role('button', name='Back to my question', exact=True).click()
        self.assertEqual(p.locator('#question-title').inner_text(), before)
        self.assertEqual(p.locator('[data-value="0"]').get_attribute('aria-pressed'), 'true')
        p.reload()
        p.get_by_role('button', name='Practice lab', exact=True).click()
        self.assertEqual(p.locator('#question-title').inner_text(), before)
        self.assertEqual(p.locator('[data-value="0"]').get_attribute('aria-pressed'), 'true')
        p.get_by_role('button', name='Check answer', exact=True).click()
        p.evaluate("document.querySelector('#app').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        p.reload()
        p.get_by_role('button', name='Practice lab', exact=True).click()
        self.assertEqual(p.locator('.practice-feedback').count(), 1)
        self.assertTrue(p.locator('[data-value="0"]').is_disabled())
        state = p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        self.assertEqual(len(state['practice']['tracks']['logic']['history']), 1)
        self.assertTrue(p.evaluate("() => {MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS);return true;}"))
        self.assertEqual(self.errors, [])

    def test_real_detective_round_is_finite_and_keeps_cases_and_support_flags(self):
        p = self.page
        p.get_by_role('button', name='Practice lab', exact=True).click()
        p.locator('[data-action="practice-start"][data-track="detective"]').click()
        self.assertGreater(p.locator('.practice-question .evidence li').count(), 0)
        for i in range(6):
            p.get_by_role('button', name='Walk me through it', exact=True).click()
            self.assertIn('Supported practice', p.locator('.practice-feedback').inner_text())
            p.get_by_role('button', name='Finish round' if i == 5 else 'Continue', exact=True).click()
        self.assertIn('finished for now', p.locator('main').inner_text())
        self.assertEqual(p.locator('[data-action="practice-check"]').count(), 0)
        state = p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        track = state['practice']['tracks']['detective']
        self.assertEqual(track['level'], 1)
        self.assertEqual(len(track['history']), 6)
        self.assertTrue(track['history'][-1]['review'])
        self.assertTrue(p.evaluate("() => {MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS);return true;}"))
        self.assertEqual(self.errors, [])

    def test_real_spatial_assembly_moves_survive_glossary_reload_and_reveal_reset(self):
        p = self.page
        p.get_by_role('button', name='Practice lab', exact=True).click()
        p.locator('[data-action="practice-start"][data-track="spatial"]').click()
        p.evaluate("""() => {const s=JSON.parse(localStorage.getItem('morning-reasoning.v1'));s.practice.active.pending.level=5;s.practice.tracks.spatial.level=5;localStorage.setItem('morning-reasoning.v1',JSON.stringify(s));}""")
        p.reload()
        p.get_by_role('button', name='Practice lab', exact=True).click()
        self.assertEqual(p.locator('.spatial-assembly').count(), 1)
        p.locator('[data-action="practice-spatial-move"][data-axis="x"][data-step="1"]').click()
        initial = p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1')).practice.active.pending.response")
        p.get_by_role('button', name='Look up a word', exact=True).click()
        p.get_by_role('button', name='Back to my question', exact=True).click()
        p.reload()
        p.get_by_role('button', name='Practice lab', exact=True).click()
        current = p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1')).practice.active.pending.response")
        self.assertEqual(current, initial)
        p.locator('[data-action="practice-spatial-reveal"]').click()
        p.locator('[data-action="practice-spatial-reset"]').click()
        p.get_by_role('button', name='Walk me through it', exact=True).click()
        state = p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        self.assertTrue(state['practice']['active']['pending']['assisted'])
        self.assertEqual(state['practice']['tracks']['spatial']['streak'], 0)
        self.assertTrue(p.locator('[data-action="practice-spatial-move"]').first.is_disabled())
        self.assertTrue(p.evaluate("() => {MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS);return true;}"))
        self.assertEqual(self.errors, [])

if __name__ == '__main__':
    unittest.main()
