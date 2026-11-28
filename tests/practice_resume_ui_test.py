"""Reproduce the misleading disabled Resume buttons and verify track switching."""
import pathlib,unittest
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1];WEB=ROOT/'dist/Morning Reasoning.app/Contents/Resources/web'
class ResumeTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):cls.pw=sync_playwright().start();cls.browser=cls.pw.chromium.launch(channel='chrome')
 @classmethod
 def tearDownClass(cls):cls.browser.close();cls.pw.stop()
 def setUp(self):
  self.ctx=self.browser.new_context(offline=True);self.p=self.ctx.new_page();self.errors=[];self.p.on('pageerror',lambda e:self.errors.append(str(e)))
  self.p.goto((WEB/'index.html').as_uri());self.p.get_by_role('button',name='Practice lab',exact=True).click()
 def tearDown(self):self.assertEqual(self.errors,[]);self.ctx.close()
 def track(self,name):return self.p.locator('[data-action="practice-start"][data-track="'+name+'"]')
 def test_only_saved_tracks_say_resume_and_other_tracks_are_actionable(self):
  p=self.p;self.track('detective').click();p.get_by_role('button',name='Practice tracks',exact=True).click()
  snapshot=p.locator('.practice-card button').evaluate_all('els=>els.map(e=>({track:e.dataset.track,text:e.textContent,disabled:e.disabled}))')
  print('Track controls:',snapshot)
  self.assertTrue(self.track('spatial').is_enabled(),'An unfinished detective round must not disable Spatial')
  self.assertEqual(p.get_by_role('button',name='Resume round',exact=True).count(),1)
  self.assertEqual(self.track('spatial').inner_text(),'Start a short round')
 def test_switch_and_resume_preserves_both_answers_through_reload(self):
  p=self.p;self.track('detective').click();p.locator('[data-action="practice-choose"][data-value="mark"]').click()
  title=p.locator('#question-title').inner_text();p.get_by_role('button',name='Practice tracks',exact=True).click()
  self.assertTrue(self.track('spatial').is_enabled())
  self.track('spatial').click();p.locator('[data-action="practice-spatial-choose"][data-value="triangle"]').click()
  p.get_by_role('button',name='Practice tracks',exact=True).click();self.track('detective').click()
  self.assertEqual(p.locator('#question-title').inner_text(),title);self.assertEqual(p.locator('[data-value="mark"]').get_attribute('aria-pressed'),'true')
  p.reload();p.get_by_role('button',name='Practice lab',exact=True).click()
  self.assertEqual(p.locator('[data-value="mark"]').get_attribute('aria-pressed'),'true')
  p.get_by_role('button',name='Practice tracks',exact=True).click();self.track('spatial').click()
  self.assertEqual(p.locator('[data-value="triangle"]').get_attribute('aria-pressed'),'true')
  self.assertTrue(p.evaluate("()=>!!MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS)"))
 def test_checked_round_resumes_without_regrading_or_restarting(self):
  p=self.p;self.track('logic').click();p.locator('[data-action="practice-choose"][data-value="0"]').click();p.get_by_role('button',name='Check answer',exact=True).click()
  p.get_by_role('button',name='Practice tracks',exact=True).click();self.track('logic').click()
  self.assertEqual(p.locator('.practice-feedback').count(),1)
  self.assertEqual(p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1')).practice.tracks.logic.history.length"),1)
if __name__=='__main__':unittest.main()
