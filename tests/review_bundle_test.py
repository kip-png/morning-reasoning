"""Review fixes exercised in the real offline bundle."""
import unittest
from lab_bundle_test import LabBundleTests
class ReviewBundle(LabBundleTests):
 def test_practice_keyboard_check_focuses_feedback(self):
  p=self.p;self.start('logic');p.locator('[data-action="practice-choose"][data-value="0"]').click();p.get_by_role('button',name='Check answer',exact=True).focus();p.keyboard.press('Enter')
  self.assertTrue(p.evaluate("!!document.activeElement.closest('.practice-feedback')"))
 def test_actual_daily_explanation_terms_wait_for_feedback(self):
  p=self.p;p.evaluate("()=>{const s=MR.freshState();s.sessions.f01={index:3,finished:false,responses:{}};localStorage.setItem('morning-reasoning.v1',JSON.stringify(s));}");p.reload();p.get_by_role('button',name='Resume today’s mission',exact=True).click()
  self.assertEqual(p.locator('.context-terms [data-term="condition"]').count(),0)
  p.get_by_role('button',name='Show me the walkthrough',exact=True).click()
  self.assertEqual(p.locator('.context-terms [data-term="condition"]').count(),1)
if __name__=='__main__':
 r=unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(ReviewBundle(n) for n in ReviewBundle.__dict__ if n.startswith('test_')));raise SystemExit(not r.wasSuccessful())
