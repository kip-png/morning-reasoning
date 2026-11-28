"""Narrative rendering contracts use explicit fixtures and disposable browser storage."""
import pathlib,tempfile,os,unittest
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class StoryUI(unittest.TestCase):
 @classmethod
 def setUpClass(cls):cls.pw=sync_playwright().start();cls.browser=cls.pw.chromium.launch(channel='chrome')
 @classmethod
 def tearDownClass(cls):cls.browser.close();cls.pw.stop()
 def setUp(self):
  self.ctx=self.browser.new_context(offline=True);self.p=self.ctx.new_page();self.errors=[];self.p.on('pageerror',lambda e:self.errors.append(str(e)))
  self.temp=tempfile.TemporaryDirectory(dir=os.environ['TMPDIR']);f=pathlib.Path(self.temp.name)/'story.html'
  scripts=''.join('<script src="'+(ROOT/('src/'+n+'.js')).as_uri()+'"></script>' for n in ['story','core','spatial','detective','practice','app'])
  f.write_text('<!doctype html><meta charset="utf-8"><div id="app"></div><div id="status"></div>'+scripts)
  self.p.add_init_script('window.MISSIONS='+(ROOT/'content/missions.json').read_text()+';window.STORIES={"f01-q1":"Narrative route fixture <not markup>.","detective-1-0":"Narrative detective fixture.","spatial-1-0":"Narrative block fixture.","f02-q1":"Memory introduction fixture."};')
  self.p.goto(f.as_uri())
 def tearDown(self):self.assertEqual(self.errors,[]);self.ctx.close();self.temp.cleanup()
 def test_daily_story_is_readable_text_before_question_and_does_not_change_clues(self):
  p=self.p;p.get_by_role('button',name='Start today’s mission',exact=True).click()
  self.assertEqual(p.locator('.question-story').inner_text(),'Narrative route fixture <not markup>.')
  self.assertGreater(p.locator('.evidence li').count(),0)
  self.assertTrue(p.evaluate("!!(document.querySelector('.question-story').compareDocumentPosition(document.querySelector('#question-title'))&Node.DOCUMENT_POSITION_FOLLOWING)"))
 def test_detective_story_replaces_bullets_without_changing_answer_or_glossary(self):
  p=self.p;p.get_by_role('button',name='Practice lab',exact=True).click();p.locator('[data-track="detective"]').click()
  self.assertEqual(p.locator('.question-story').inner_text(),'Narrative detective fixture.')
  self.assertEqual(p.locator('.practice-question ul.evidence').count(),0)
  p.locator('[data-action="practice-choose"][data-value="mark"]').click();p.get_by_role('button',name='Look up a word',exact=True).click();p.get_by_role('button',name='Back to my question',exact=True).click()
  self.assertEqual(p.locator('.question-story').inner_text(),'Narrative detective fixture.')
  p.get_by_role('button',name='Check answer',exact=True).click();self.assertIn('That fits',p.locator('.practice-feedback').inner_text())
 def test_spatial_scene_keeps_visual_question_and_controls(self):
  p=self.p;p.get_by_role('button',name='Practice lab',exact=True).click();p.locator('[data-track="spatial"]').click()
  self.assertEqual(p.locator('.question-story').inner_text(),'Narrative block fixture.');self.assertGreater(p.locator('.spatial-lab svg').count(),0)
 def test_memory_story_hides_with_tray(self):
  p=self.p;p.get_by_role('button',name='Missions',exact=True).click();p.locator('[data-action="start"][data-id="f02"]').click()
  self.assertEqual(p.locator('.question-story').count(),1)
  p.get_by_role('button',name='Hide the tray',exact=True).click();self.assertEqual(p.locator('.question-story').count(),0)
if __name__=='__main__':unittest.main()
