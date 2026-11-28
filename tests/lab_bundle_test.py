"""Acceptance tests against the styled shipping bundle, offline and isolated."""
import json, pathlib, unittest
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
WEB=ROOT/'dist/Morning Reasoning.app/Contents/Resources/web'
ART=ROOT/'tests/artifacts'
class LabBundleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw=sync_playwright().start();cls.browser=cls.pw.chromium.launch(channel='chrome');ART.mkdir(exist_ok=True)
    @classmethod
    def tearDownClass(cls):cls.browser.close();cls.pw.stop()
    def setUp(self):
        self.ctx=self.browser.new_context(offline=True,viewport={'width':1180,'height':820});self.p=self.ctx.new_page();self.errors=[];self.requests=[]
        self.p.on('pageerror',lambda e:self.errors.append(str(e)))
        self.p.on('request',lambda r:self.requests.append(r.url))
        self.p.goto((WEB/'index.html').as_uri())
        self.p.get_by_role('button',name='Practice lab',exact=True).click()
    def tearDown(self):
        self.assertEqual(self.errors,[])
        self.assertEqual([r for r in self.requests if r.startswith(('http:','https:'))],[])
        self.ctx.close()
    def start(self,track):self.p.locator('[data-action="practice-start"][data-track="'+track+'"]').click()
    def state(self):return self.p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
    def load_level(self,track,level,serial=0):
        s=self.state();s['practice']['tracks'][track]['level']=level;s['practice']['tracks'][track]['streak']=0
        s['practice']['active']={'track':track,'count':0,'done':False,'pending':{'level':level,'serial':serial,'response':{'value':''},'assisted':False,'checked':False,'correct':False,'review':False}}
        s['practice']['view']='player'
        self.p.evaluate("s=>localStorage.setItem('morning-reasoning.v1',JSON.stringify(s))",s);self.p.reload()
        self.p.get_by_role('button',name='Practice lab',exact=True).click()
    def test_keyboard_focus_survives_spatial_moves_and_choices(self):
        p=self.p;self.start('spatial');self.load_level('spatial',5)
        move=p.locator('[data-action="practice-spatial-move"][data-axis="x"][data-step="1"]')
        move.focus();p.keyboard.press('Enter')
        self.assertEqual(p.evaluate('document.activeElement.dataset.action'),'practice-spatial-move')
        self.assertEqual(p.evaluate('document.activeElement.dataset.axis'),'x')
        p.keyboard.press('Enter')
        self.assertEqual(self.state()['practice']['active']['pending']['response']['pieces'][0]['position'][0],-1)
    def test_all_spatial_variants_render_check_and_roundtrip_offline(self):
        p=self.p;self.start('spatial')
        counts=p.evaluate('MRSpatial.VARIANT_COUNTS')
        for level,n in counts.items():
            for serial in range(n):
                self.load_level('spatial',int(level),serial)
                self.assertFalse(p.evaluate('document.documentElement.scrollWidth>innerWidth'))
                self.assertEqual(p.locator('.question-story').inner_text(),p.evaluate('([l,s])=>MRStory.get(MRSpatial.makeQuestion(l,s),"spatial")',[int(level),serial]))
                if int(level)<5:
                    key=p.evaluate('([l,s])=>MRSpatial.makeQuestion(l,s).answer',[int(level),serial])
                    p.locator('[data-action="practice-spatial-choose"][data-value="'+key+'"]').click()
                    p.get_by_role('button',name='Check answer',exact=True).click()
                else:
                    p.get_by_role('button',name='Walk me through it',exact=True).click()
                self.assertTrue(self.state()['practice']['active']['pending']['correct'])
                self.assertTrue(p.evaluate("()=>!!MR.parseProgress(localStorage.getItem('morning-reasoning.v1'),MISSIONS)"))
        for level,serial in [(3,0),(4,3),(5,0),(6,0)]:
            self.load_level('spatial',level,serial)
            p.screenshot(path=str(ART/f'lab-spatial-{level}.png'),full_page=True)
            p.set_viewport_size({'width':860,'height':620})
            self.assertFalse(p.evaluate('document.documentElement.scrollWidth>innerWidth'))
            p.set_viewport_size({'width':1180,'height':820})
    def test_detective_bank_and_export_import(self):
        p=self.p;self.start('detective')
        for level in range(1,5):
            for serial in range(4):
                self.load_level('detective',level,serial)
                key=p.evaluate('([l,s])=>MRDetective.makeQuestion(l,s).answer',[level,serial])
                self.assertEqual(p.locator('.question-story').inner_text(),p.evaluate('([l,s])=>MRStory.get(MRDetective.makeQuestion(l,s),"detective")',[level,serial]))
                self.assertEqual(p.locator('.practice-question ul.evidence').count(),0)
                p.locator('[data-action="practice-choose"][data-value="'+key+'"]').click()
                p.get_by_role('button',name='Check answer',exact=True).click()
                self.assertTrue(self.state()['practice']['active']['pending']['correct'])
        p.screenshot(path=str(ART/'lab-detective.png'),full_page=True)
        p.get_by_role('button',name='Parent guide',exact=True).click()
        with p.expect_download() as download:p.get_by_role('button',name='Export progress',exact=True).click()
        saved=json.loads(pathlib.Path(download.value.path()).read_text());self.assertIn('practice',saved)
        self.assertTrue(p.evaluate('s=>onNativeImport(JSON.stringify(s))',saved))
        p.get_by_role('button',name='Replace with backup',exact=True).click()
        p.get_by_role('button',name='Practice lab',exact=True).click()
        self.assertEqual(saved['practice'],self.state()['practice'])
    def test_every_observation_and_logic_scene_keeps_its_question_answerable(self):
        p=self.p;self.start('logic')
        for track in ['observation','logic']:
            for level in range(1,5):
                for serial in range(3):
                    self.load_level(track,level,serial)
                    self.assertEqual(p.locator('.question-story').inner_text(),p.evaluate('id=>STORIES[id]',f'{track}-{level}-{serial}'))
                    p.locator('[data-action="practice-choose"][data-value="0"]').click()
                    p.get_by_role('button',name='Check answer',exact=True).click()
                    self.assertTrue(self.state()['practice']['active']['pending']['correct'])
        p.screenshot(path=str(ART/'story-logic.png'),full_page=True)
    def test_adaptation_up_down_and_two_recovery_examples(self):
        p=self.p;self.start('observation')
        for i in range(2):
            p.locator('[data-action="practice-choose"][data-value="0"]').click();p.get_by_role('button',name='Check answer',exact=True).click();p.get_by_role('button',name='Continue',exact=True).click()
        self.assertEqual(self.state()['practice']['active']['pending']['level'],2)
        p.locator('[data-action="practice-choose"][data-value="1"]').click();p.get_by_role('button',name='Check answer',exact=True).click();p.get_by_role('button',name='Continue',exact=True).click()
        self.assertEqual(self.state()['practice']['active']['pending']['level'],1)
        prompts=[]
        for i in range(2):
            prompts.append(p.locator('#question-title').inner_text())
            p.locator('[data-action="practice-choose"][data-value="0"]').click();p.get_by_role('button',name='Check answer',exact=True).click();p.get_by_role('button',name='Continue',exact=True).click()
        self.assertNotEqual(*prompts);self.assertEqual(self.state()['practice']['active']['pending']['level'],2)
    def test_polished_lab_home_is_usable_at_minimum_window(self):
        p=self.p;p.screenshot(path=str(ART/'lab-home.png'),full_page=True)
        self.assertEqual(p.locator('.practice-card').count(),4)
        self.assertEqual(p.locator('.practice-grid').evaluate("e=>getComputedStyle(e).display"),'grid')
        p.set_viewport_size({'width':860,'height':620})
        self.assertFalse(p.evaluate('document.documentElement.scrollWidth>innerWidth'))
        self.start('logic');p.get_by_role('button',name='Hint',exact=True).click()
        self.assertTrue(self.state()['practice']['active']['pending']['assisted'])
if __name__=='__main__':unittest.main()
