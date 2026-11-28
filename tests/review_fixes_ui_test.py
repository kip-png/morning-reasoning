"""Regression tests for the accepted independent-review findings; isolated fixtures."""
import unittest
from player_test import PlayerTest
class ReviewFixes(PlayerTest):
 def test_check_moves_keyboard_focus_to_feedback(self):
  p=self.page;p.get_by_role('button',name='Start today’s mission',exact=True).click();p.get_by_label('Your answer').fill('12');p.get_by_role('button',name='Check answer',exact=True).focus();p.keyboard.press('Enter')
  self.assertTrue(p.evaluate("!!document.activeElement.closest('.feedback')"))
 def test_enter_from_input_moves_focus_to_feedback(self):
  p=self.page;p.get_by_role('button',name='Start today’s mission',exact=True).click();p.get_by_label('Your answer').fill('12');p.get_by_label('Your answer').press('Enter')
  self.assertTrue(p.evaluate("!!document.activeElement.closest('.feedback')"))
 def test_glossary_uses_explanation_only_after_resolution(self):
  p=self.page;p.evaluate("window.GLOSSARY=[{term:'substitution',category:'Reasoning',definition:'Check a value.',example:'A check.',related:[]}];MISSIONS[0].questions[0].explanation='Use substitution to check this value.'")
  p.get_by_role('button',name='Start today’s mission',exact=True).click();self.assertEqual(p.locator('.context-terms [data-term="substitution"]').count(),0)
  p.get_by_label('Your answer').fill('12');p.get_by_role('button',name='Check answer',exact=True).click();self.assertEqual(p.locator('.context-terms [data-term="substitution"]').count(),1)
 def test_corrupt_load_blocks_lessons_until_verified_recovery_and_keeps_original(self):
  p=self.page;p.evaluate("localStorage.setItem('morning-reasoning.v1','{broken-review-fixture')");p.reload()
  self.assertEqual(p.locator('.recovery-screen').count(),1)
  self.assertEqual(p.get_by_role('button',name='Start today’s mission',exact=True).count(),0)
  self.assertEqual(p.evaluate("localStorage.getItem('morning-reasoning.v1')"),'{broken-review-fixture')
  p.get_by_role('button',name='Start fresh with backup',exact=True).click()
  self.assertEqual(p.locator('.recovery-screen').count(),0)
  backups=p.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('morning-reasoning.v1.unreadable.')).map(k=>localStorage.getItem(k))")
  self.assertEqual(backups,['{broken-review-fixture'])
  p.get_by_role('button',name='Start today’s mission',exact=True).click();p.get_by_label('Your answer').fill('12');p.reload();p.get_by_role('button',name='Resume today’s mission',exact=True).click();self.assertEqual(p.get_by_label('Your answer').input_value(),'12')
 def test_failed_recovery_backup_does_not_unlock_or_overwrite(self):
  p=self.page;p.evaluate("localStorage.setItem('morning-reasoning.v1','{broken-review-fixture')");p.reload()
  self.assertEqual(p.locator('.recovery-screen').count(),1)
  p.evaluate("()=>{Storage.prototype.setItem=function(){throw Error('simulated quota');};}")
  p.get_by_role('button',name='Start fresh with backup',exact=True).click()
  self.assertEqual(p.locator('.recovery-screen').count(),1);self.assertEqual(p.evaluate("localStorage.getItem('morning-reasoning.v1')"),'{broken-review-fixture')
 def test_valid_import_recovers_without_overwriting_unreadable_original(self):
  p=self.page;p.evaluate("localStorage.setItem('morning-reasoning.v1','{broken-review-fixture')");p.reload()
  self.assertTrue(p.evaluate("()=>onNativeImport(JSON.stringify(MR.freshState()))"))
  p.get_by_role('button',name='Replace with backup',exact=True).click()
  self.assertEqual(p.locator('.recovery-screen').count(),0)
  self.assertEqual(p.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('morning-reasoning.v1.unreadable.')).length"),1)
 def test_native_recovery_waits_for_success_and_failure_keeps_gate(self):
  p=self.page;p.add_init_script("window.NATIVE_HOST=true;window.NATIVE_LOAD_ERROR='Synthetic unreadable file';window.sent=[];window.webkit={messageHandlers:{host:{postMessage:x=>sent.push(x)}}};")
  p.reload();p.get_by_role('button',name='Start fresh with backup',exact=True).click()
  self.assertEqual(p.evaluate('sent.at(-1).action'),'recover');self.assertEqual(p.locator('.recovery-screen').count(),1)
  p.evaluate("onNativeStatus({action:'recover',ok:false,message:'Backup failed'})")
  self.assertEqual(p.locator('.recovery-screen').count(),1);self.assertTrue(p.get_by_role('button',name='Start fresh with backup',exact=True).is_enabled())
  p.get_by_role('button',name='Start fresh with backup',exact=True).click();p.evaluate("onNativeStatus({action:'recover',ok:true,message:'Verified backup and save'})")
  self.assertEqual(p.locator('.recovery-screen').count(),0)
if __name__=='__main__':
 names=[n for n in ReviewFixes.__dict__ if n.startswith('test_')];r=unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(ReviewFixes(n) for n in names));raise SystemExit(not r.wasSuccessful())
