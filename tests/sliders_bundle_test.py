"""Axis sliders in the complete offline host, not a standalone geometry fixture."""
import unittest
from lab_bundle_test import LabBundleTests,ART
class SliderBundle(LabBundleTests):
 def slider(self,kind,axis):return self.p.locator(f'input[data-spatial-slider="{kind}"][data-axis="{axis}"]')
 def test_three_inspection_sliders_keyboard_preview_and_reload(self):
  p=self.p;self.start('spatial');self.load_level('spatial',2)
  self.assertEqual(p.locator('input[data-spatial-slider="inspect"]').count(),3)
  for axis in 'xyz':
   slider=self.slider('inspect',axis);before=p.locator('.spatial-stage svg').first.inner_html();v=slider.input_value();slider.focus();p.keyboard.press('ArrowRight')
   self.assertEqual(p.evaluate('document.activeElement.dataset.axis'),axis);p.keyboard.press('ArrowRight')
   self.assertNotEqual(self.slider('inspect',axis).input_value(),v);self.assertNotEqual(p.locator('.spatial-stage svg').first.inner_html(),before)
  pending=self.state()['practice']['active']['pending'];self.assertTrue(pending['assisted'])
  values=[self.slider('inspect',a).input_value() for a in 'xyz'];p.reload();p.get_by_role('button',name='Practice lab',exact=True).click()
  self.assertEqual([self.slider('inspect',a).input_value() for a in 'xyz'],values)
  self.assertTrue(p.evaluate("()=>!!MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS)"))
 def test_piece_sliders_rotate_selected_object_not_camera(self):
  p=self.p;self.start('spatial');self.load_level('spatial',5)
  self.assertEqual(p.locator('input[data-spatial-slider="piece"]').count(),3)
  self.slider('piece','x').focus();p.keyboard.press('ArrowRight')
  r=self.state()['practice']['active']['pending']['response'];expected=p.evaluate('MRSpatial.geometry.turnOrientation(0,"x")');self.assertEqual(r['pieces'][0]['rotation'],expected);self.assertEqual(r['pieces'][1]['rotation'],0)
  self.assertFalse(self.state()['practice']['active']['pending']['assisted'])
  p.locator('[data-action="practice-spatial-select"][data-value="1"]').click();self.slider('piece','z').focus();p.keyboard.press('ArrowRight')
  after=self.state()['practice']['active']['pending']['response'];self.assertEqual(after['pieces'][0]['rotation'],expected);self.assertEqual(after['pieces'][1]['rotation'],p.evaluate('MRSpatial.geometry.turnOrientation(0,"z")'))
  p.screenshot(path=str(ART/'axis-sliders.png'),full_page=True)
 def test_range_thumb_keeps_same_dom_during_drag_and_escape_cancels(self):
  p=self.p;self.start('spatial');self.load_level('spatial',2)
  self.assertEqual(self.slider('inspect','x').count(),1);slider=self.slider('inspect','x');slider.scroll_into_view_if_needed();slider.evaluate('el=>window.originalSlider=el');box=slider.bounding_box()
  value=float(slider.input_value());lo=float(slider.get_attribute('min'));hi=float(slider.get_attribute('max'));x=box['x']+8+(value-lo)/(hi-lo)*(box['width']-16);y=box['y']+box['height']/2
  saved=self.state()['practice']['active']['pending']['response'];p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+45,y,steps=8)
  self.assertTrue(p.evaluate('originalSlider.isConnected'));p.keyboard.press('Escape');p.mouse.up()
  self.assertEqual(self.state()['practice']['active']['pending']['response'],saved)
 def test_model_stays_visible_when_piece_slider_is_centered(self):
  p=self.p;self.start('spatial');self.load_level('spatial',5)
  self.slider('piece','z').evaluate("el=>el.scrollIntoView({block:'center'})")
  box=p.locator('.spatial-workbench').bounding_box()
  self.assertGreater(box['y']+box['height'],0,'The model must remain visible while turning its slider')
  self.assertLess(box['y'],p.viewport_size['height'])
 def test_prediction_gate_and_checked_slider_lock(self):
  p=self.p;self.start('spatial');self.load_level('spatial',3)
  self.assertEqual(p.locator('input[data-spatial-slider="inspect"]').count(),0)
  p.locator('[data-action="practice-spatial-explore"]').click();self.assertEqual(p.locator('input[data-spatial-slider="inspect"]').count(),3)
  self.slider('inspect','y').focus();p.keyboard.press('ArrowRight');p.locator('[data-action="practice-spatial-choose"][data-value="r1"]').click();p.get_by_role('button',name='Check answer',exact=True).click()
  self.assertTrue(self.slider('inspect','y').is_disabled());self.assertTrue(self.state()['practice']['active']['pending']['assisted'])
if __name__=='__main__':
 r=unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(SliderBundle(n) for n in SliderBundle.__dict__ if n.startswith('test_')));raise SystemExit(not r.wasSuccessful())
