"""Host contract tests. The practice double isolates host routing, never ships."""
import unittest
from player_test import PlayerTest

class PracticeHostTest(PlayerTest):
    def setUp(self):
        super().setUp()
        self.page.add_init_script("""
        window.MRPractice={validate(p){if(p.version!==1)throw Error('Invalid practice');},create(host){return {
          render(){return '<main><h1 id="question-title">Practice contract</h1><button data-action="practice-test">Save practice</button></main>';},
          act(action){if(action!=='practice-test')return false;host.getState().practice={version:1};host.save();host.render();return true;},
          summary(){return '<section id="practice-summary">Practice activity</section>';}
        };}};
        """)
        self.page.reload()
    def test_practice_navigation_and_glossary_preserve_host_contract(self):
        p=self.page
        p.get_by_role('button',name='Practice lab',exact=True).click(timeout=1500)
        p.get_by_role('button',name='Save practice',exact=True).click()
        p.get_by_role('button',name='Glossary',exact=True).click()
        p.get_by_role('button',name='Back to my question',exact=True).click()
        self.assertEqual(p.locator('#question-title').inner_text(),'Practice contract')
        saved=p.evaluate("localStorage.getItem('morning-reasoning.v1')")
        self.assertTrue(p.evaluate('s=>!!MR.parseProgress(s,MISSIONS).practice',saved))
        p.get_by_role('button',name='Parent guide',exact=True).click()
        self.assertEqual(p.locator('#practice-summary').count(),1)
    def test_bad_practice_import_is_rejected(self):
        p=self.page
        self.assertFalse(p.evaluate("()=>{const s=MR.freshState();s.practice={version:99};return onNativeImport(JSON.stringify(s));}"))
    def test_home_offers_short_practice_instead_of_extra_homework(self):
        self.assertIn('instead of',self.page.locator('main').inner_text())
        self.assertEqual(self.page.locator('[data-action="practice"]').count(),2)

# Run the new cases only; original PlayerTest has its own suite.
if __name__=='__main__':
    suite=unittest.TestSuite(PracticeHostTest(n) for n in [
      'test_practice_navigation_and_glossary_preserve_host_contract',
      'test_bad_practice_import_is_rejected',
      'test_home_offers_short_practice_instead_of_extra_homework'])
    result=unittest.TextTestRunner(verbosity=2).run(suite)
    raise SystemExit(not result.wasSuccessful())
