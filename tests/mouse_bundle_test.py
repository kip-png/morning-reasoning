"""Real mouse gestures against the complete offline bundled app."""
import unittest
from lab_bundle_test import LabBundleTests,ART
class MouseBundleTests(LabBundleTests):
 def drag(self,selector,dx=60,dy=20,end=True):
  p=self.p;p.locator(selector).first.scroll_into_view_if_needed();b=p.locator(selector).first.bounding_box();x=b['x']+b['width']*.5;y=b['y']+b['height']*.4
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=8)
  if end:p.mouse.up()
 def test_orbit_survives_reload_and_keeps_assistance(self):
  p=self.p;self.start('spatial');self.load_level('spatial',2)
  before=p.locator('.spatial-stage svg').first.inner_html();self.drag('.spatial-stage svg')
  self.assertNotEqual(p.locator('.spatial-stage svg').first.inner_html(),before)
  pending=self.state()['practice']['active']['pending'];self.assertTrue(pending['assisted']);self.assertEqual(len(pending['response']['mouse']['quaternion']),4);self.assertNotEqual(pending['response']['mouse']['quaternion'],[0,0,0,1])
  self.assertTrue(p.evaluate("()=>!!MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS)"))
  p.reload();p.get_by_role('button',name='Practice lab',exact=True).click();self.assertEqual(self.state()['practice']['active']['pending'],pending)
 def test_mouse_moves_and_turns_selected_piece_and_resumes_it(self):
  p=self.p;self.start('spatial');self.load_level('spatial',6)
  p.locator('[data-action="practice-spatial-mode"][data-value="move"]').click()
  self.assertEqual(p.locator('[data-action="practice-spatial-mode"][data-value="move"]').get_attribute('aria-pressed'),'true')
  self.drag('.spatial-workbench figure:nth-child(2) svg',35,25)
  response=self.state()['practice']['active']['pending']['response'];self.assertNotEqual(response['pieces'][0]['position'],[-3,0,0])
  self.assertFalse(self.state()['practice']['active']['pending']['assisted'])
  p.locator('[data-action="practice-spatial-mode"][data-value="turn"]').click();p.locator('[data-action="practice-spatial-axis"][data-value="y"]').click()
  rotation=response['pieces'][0]['rotation'];self.drag('.spatial-workbench figure:nth-child(2) svg',42,0)
  expected=p.evaluate('r=>MRSpatial.geometry.turnOrientation(r,"y")',rotation);self.assertEqual(self.state()['practice']['active']['pending']['response']['pieces'][0]['rotation'],expected)
  response=self.state()['practice']['active']['pending']['response'];p.get_by_role('button',name='Practice tracks',exact=True).click();p.locator('[data-track="detective"]').click();p.get_by_role('button',name='Practice tracks',exact=True).click();p.locator('[data-track="spatial"]').click()
  self.assertEqual(self.state()['practice']['active']['pending']['response'],response)
  p.screenshot(path=str(ART/'mouse-assembly.png'),full_page=True)
 def test_cancelled_drag_retains_host_action_namespace(self):
  p=self.p;self.start('spatial');self.load_level('spatial',6)
  self.drag('.spatial-workbench svg',end=False);p.keyboard.press('Escape');p.mouse.up()
  self.assertEqual(p.locator('.spatial-lab [data-action^="spatial-"]').count(),0,'Cancelled preview must not leave unhandled bare spatial actions')
  p.locator('[data-action="practice-spatial-mode"][data-value="move"]').click()
  self.assertEqual(self.state()['practice']['active']['pending']['response']['mouse']['mode'],'move')
 def test_fit_zoom_roll_and_new_camera_survive_host_validation(self):
  p=self.p;self.start('spatial');self.load_level('spatial',6)
  p.locator('[data-action="practice-spatial-fit"]').click();before=self.state()['practice']['active']['pending']['response']['mouse']['frame']['scale']
  p.locator('[data-action="practice-spatial-zoom"][data-factor="1.25"]').click();self.assertGreater(self.state()['practice']['active']['pending']['response']['mouse']['frame']['scale'],before)
  p.locator('[data-action="practice-spatial-view"][data-roll-step="15"]').click();saved=self.state()['practice']['active']['pending']['response'];self.assertEqual(len(saved['mouse']['quaternion']),4)
  self.assertTrue(p.evaluate("()=>!!MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS)"))
  p.reload();p.get_by_role('button',name='Practice lab',exact=True).click();self.assertEqual(self.state()['practice']['active']['pending']['response'],saved)
 def test_rotation_requires_exploration_and_checked_answers_lock_mouse(self):
  p=self.p;self.start('spatial');self.load_level('spatial',3)
  before=p.locator('.spatial-stage svg').first.inner_html();self.drag('.spatial-stage svg')
  self.assertEqual(p.locator('.spatial-stage svg').first.inner_html(),before)
  p.locator('[data-action="practice-spatial-explore"]').click();self.drag('.spatial-stage svg')
  self.assertTrue(self.state()['practice']['active']['pending']['assisted'])
  p.locator('[data-action="practice-spatial-choose"][data-value="r1"]').click();p.get_by_role('button',name='Check answer',exact=True).click()
  saved=self.state()['practice']['active']['pending'];self.drag('.spatial-stage svg')
  self.assertEqual(self.state()['practice']['active']['pending'],saved)
if __name__=='__main__':
 suite=unittest.TestSuite(MouseBundleTests(n) for n in MouseBundleTests.__dict__ if n.startswith('test_'))
 result=unittest.TextTestRunner(verbosity=2).run(suite);raise SystemExit(not result.wasSuccessful())
