"""UI tests use an explicit isolated lesson fixture, not the shipping curriculum."""
import unittest, json, tempfile, pathlib, os
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[1]
class PlayerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(channel='chrome')
    @classmethod
    def tearDownClass(cls):
        cls.browser.close(); cls.pw.stop()
    def setUp(self):
        self.ctx = self.browser.new_context(viewport={"width":1180,"height":820})
        self.page = self.ctx.new_page()
        fixture = [{"id":"m01","title":"Test equipment cart","theme":"Outdoors","subtitle":"Test fixture","briefing":"Find a missing load.","concept":"Inverse operations","takeaway":"Check by adding back.","questions":[{"id":"q1","type":"number","skill":"algebra","label":"Find the load","prompt":"A cart is 8 kg empty and 20 kg loaded. What is the load?","teach":"Subtract the known part from the total.","answer":12,"unit":"kg","hints":["Separate cart from load.","20 - 8 = ?","The load is 12 kg."],"explanation":"8 + 12 = 20.","misconception":"The total includes the cart."},{"id":"q2","type":"reflect","skill":"reasoning","label":"Explain it","prompt":"How could you check?","teach":"Explain in your own words.","hints":["Think total.","Add the parts.","Check 8 + 12 = 20."],"explanation":"A check reverses your operation.","exemplar":"I can add the cart and load.","rubric":["Add the parts","Compare with total"]}]}]
        self.page.add_init_script('window.MISSIONS = '+json.dumps(fixture)+';')
        self.tmp = tempfile.TemporaryDirectory(dir=os.environ.get('TMPDIR',str(ROOT)))
        f = pathlib.Path(self.tmp.name)/'fixture.html'
        f.write_text('<!doctype html><html><head><meta charset="utf-8"><title>Morning Reasoning</title><link rel="stylesheet" href="'+(ROOT/'src/styles.css').as_uri()+'"></head><body><div id="app"></div><div id="status" role="status"></div><script src="'+(ROOT/'src/core.js').as_uri()+'"></script><script src="'+(ROOT/'src/app.js').as_uri()+'"></script></body></html>')
        self.page.goto(f.as_uri())
    def tearDown(self):
        self.ctx.close(); self.tmp.cleanup()
    def test_glossary_links_do_not_confuse_current_news_with_electric_current(self):
        p=self.page
        p.evaluate("window.GLOSSARY=[{term:'current',category:'Physics',definition:'Electric charge flowing.',example:'A lamp circuit.',related:[]}];window.MISSIONS[0].questions[0].skill='reasoning';window.MISSIONS[0].questions[0].teach='Use current notices.'")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        self.assertEqual(p.locator('.context-terms button[data-term="current"]').count(),0)
    def test_original_pilot_is_separate_from_new_daily_pack(self):
        p=self.page
        p.evaluate("() => {const m=JSON.parse(JSON.stringify(window.MISSIONS[0]));m.id='old';m.title='Original pilot lesson';m.archived=true;window.MISSIONS.push(m);}")
        p.get_by_role('button',name='Missions',exact=True).click()
        self.assertEqual(p.locator('.mission-list > .mission-row').count(),1)
        self.assertEqual(p.locator('details.original-pack').count(),1)
        p.locator('details.original-pack summary').click()
        p.get_by_role('button',name='Review original',exact=True).click()
        self.assertIn('OPTIONAL PREVIEW / REVIEW',p.locator('main').inner_text())
    def test_route_map_keeps_distances_and_closure_visible(self):
        p=self.page
        p.evaluate("""() => {window.MISSIONS[0].questions[0].map={northUp:true,nodes:[{id:'a',label:'Library',x:1,y:3},{id:'b',label:'Pickup',x:5,y:3}],edges:[{from:'a',to:'b',label:'Closed bridge',closed:true}]};}""")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        self.assertEqual(p.locator('#route-map').count(),1)
        self.assertIn('Closed bridge',p.locator('#route-map').text_content())
        self.assertEqual(p.locator('#route-map [data-closed="true"]').count(),1)
        self.assertIn('Library',p.locator('#route-map').get_attribute('aria-label'))
    def test_memory_tray_hides_before_answering_and_survives_glossary(self):
        p=self.page
        p.evaluate("""() => {let q=window.MISSIONS[0].questions[0];Object.assign(q,{type:'reflect',memory:{items:[{label:'Compass',icon:'compass'},{label:'Map',icon:'map'},{label:'Whistle',icon:'whistle'}],prompt:'Name two items you saw.'},exemplar:'Compass and map.',rubric:['Recall items','Do not fill gaps by guessing']});}""")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        self.assertEqual(p.get_by_label('Your thinking').count(),0)
        self.assertEqual(p.locator('.memory-item').count(),3)
        p.get_by_role('button',name='Hide the tray',exact=True).click(timeout=3000)
        self.assertEqual(p.locator('.memory-item').count(),0)
        p.get_by_label('Your thinking').fill('Compass and map')
        p.get_by_role('button',name='Glossary',exact=True).click()
        p.get_by_role('button',name='Back to my question',exact=True).click()
        self.assertEqual(p.locator('.memory-item').count(),0)
        self.assertEqual(p.get_by_label('Your thinking').input_value(),'Compass and map')
        state=p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        self.assertTrue(state['sessions']['m01']['responses']['q1']['hidden'])
        self.assertTrue(p.evaluate("() => {MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS);return true;}"))
        p.get_by_role('button',name='Compare my thinking',exact=True).click()
        self.assertIn('Compass and map.',p.locator('.feedback').inner_text())
    def test_complete_with_help_and_resume(self):
        p=self.page
        p.get_by_role('button',name='Start today’s mission',exact=True).click(timeout=3000)
        p.get_by_label('Your answer').fill('10')
        p.get_by_role('button',name='Check answer',exact=True).click()
        self.assertIn('Try a different approach',p.locator('#app').inner_text())
        p.get_by_role('button',name='Give me a hint',exact=True).click()
        self.assertIn('Separate cart from load.',p.locator('#app').inner_text())
        p.get_by_label('Your answer').fill('12')
        p.get_by_role('button',name='Check answer',exact=True).click()
        self.assertIn('You’ve got it',p.locator('#app').inner_text())
        p.get_by_role('button',name='Continue',exact=True).click()
        p.get_by_label('Your thinking').fill('Add the parts and check the total.')
        p.reload()
        p.get_by_role('button',name='Resume today’s mission',exact=True).click()
        self.assertEqual(p.get_by_label('Your thinking').input_value(),'Add the parts and check the total.')
        p.get_by_role('button',name='Compare my thinking',exact=True).click()
        self.assertIn('No automatic grade',p.locator('#app').inner_text())
        p.get_by_role('button',name='Finish mission',exact=True).click()
        self.assertIn('MISSION COMPLETE',p.locator('#app').inner_text())
        p.get_by_role('button',name='Just right',exact=True).click()
        p.get_by_role('button',name='Parent guide',exact=True).click()
        self.assertIn('just-right',p.locator('#app').inner_text())
    def test_home_refreshes_when_mac_returns_on_a_new_day(self):
        p=self.page
        p.evaluate("() => {const m=JSON.parse(JSON.stringify(window.MISSIONS[0]));m.id='m02';m.title='Second day';window.MISSIONS.push(m);}")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='Show me the walkthrough',exact=True).click()
        p.get_by_role('button',name='Continue',exact=True).click()
        p.get_by_role('button',name='Compare my thinking',exact=True).click()
        p.get_by_role('button',name='Finish mission',exact=True).click()
        p.get_by_role('button',name='Back to today',exact=True).click()
        p.evaluate("() => {const RealDate=Date;window.Date=class extends RealDate {constructor(...args){super(...(args.length?args:[RealDate.now()+172800000]));}};window.dispatchEvent(new Event('focus'));}")
        self.assertIn('Second day',p.locator('.mission-feature').inner_text())
    def test_import_reports_validation_failure_to_native_host(self):
        self.assertIs(self.page.evaluate("window.onNativeImport('{\"version\":99}')"),False)
    def test_review_can_restart_without_resetting_daily_work(self):
        p=self.page
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='Show me the walkthrough',exact=True).click()
        p.get_by_role('button',name='Continue',exact=True).click()
        p.get_by_role('button',name='Compare my thinking',exact=True).click()
        p.get_by_role('button',name='Finish mission',exact=True).click()
        p.get_by_role('button',name='Review this mission',exact=True).click(timeout=3000)
        self.assertEqual(p.get_by_label('Your answer').input_value(),'')
        saved=p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        self.assertTrue(saved['sessions']['m01']['finished'])
        self.assertFalse(saved['reviews']['m01']['finished'])
    def test_circuit_demo_changes_loop_without_grading(self):
        p=self.page
        p.evaluate("window.MISSIONS[0].questions[0].diagram='circuit'")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='Close the model switch',exact=True).click(timeout=3000)
        self.assertEqual(p.locator('#circuit-model').get_attribute('data-closed'),'true')
        self.assertEqual(p.get_by_role('button',name='Check answer',exact=True).count(),1)
    def test_glossary_returns_to_unsent_answer(self):
        p=self.page
        p.evaluate("window.GLOSSARY = [{term:'Force',category:'Physics',definition:'A push or pull.',example:'Push a cart.',related:['Mass']},{term:'Mass',category:'Physics',definition:'A measure of inertia.',example:'A loaded cart has more mass.',related:['Force']}]")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_label('Your answer').fill('12')
        p.get_by_role('button',name='Glossary',exact=True).click(timeout=3000)
        p.get_by_label('Search the glossary').fill('force')
        self.assertEqual(p.locator('.term').count(),1)
        self.assertIn('A push or pull.',p.locator('.term').inner_text())
        p.get_by_role('button',name='Back to my question',exact=True).click()
        self.assertEqual(p.get_by_label('Your answer').input_value(),'12')
    def test_choice_and_shape_rotation(self):
        p=self.page
        p.evaluate("""() => { window.MISSIONS[0].questions[0] = {id:'q1',type:'fit',skill:'geometry',label:'Fit the crate',prompt:'Which way fits?',teach:'A quarter-turn swaps width and height.',board:{width:4,height:6},piece:{width:5,height:3},answer:'rotated',hints:['Compare sides.','Turn it.','Rotated fits.'],explanation:'3 by 5 fits within 4 by 6.',misconception:'Check both sides, not just area.'}; }""")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='Rotate 90°',exact=True).click(timeout=3000)
        self.assertEqual(p.locator('#shape').get_attribute('data-rotated'),'true')
        p.get_by_role('button',name='After a quarter-turn',exact=True).click()
        p.get_by_role('button',name='Check answer',exact=True).click()
        self.assertIn('You’ve got it',p.locator('#app').inner_text())
    def test_choice_selection(self):
        p=self.page
        p.evaluate("""() => { window.MISSIONS[0].questions[0] = {id:'q1',type:'choice',skill:'reasoning',label:'Evidence',prompt:'What did you observe?',teach:'Observation is what was noticed.',options:[{id:'a',text:'A person stole it.'},{id:'b',text:'The box is empty.'}],answer:'b',hints:['What can you see?','Not motive.','Empty box.'],explanation:'An empty box is observed; theft is inferred.',misconception:'Do not assume intent.'}; }""")
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='The box is empty.',exact=True).click(timeout=3000)
        p.get_by_role('button',name='Check answer',exact=True).click()
        self.assertIn('You’ve got it',p.locator('#app').inner_text())
if __name__=='__main__': unittest.main()
