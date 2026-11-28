"""Acceptance checks against the actual bundled lesson pack, with the network offline."""
import json, pathlib, unittest
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
WEB=ROOT/'dist/Morning Reasoning.app/Contents/Resources/web'
ART=ROOT/'tests/artifacts'
class BundleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw=sync_playwright().start(); cls.browser=cls.pw.chromium.launch(channel='chrome')
        cls.all=json.loads((ROOT/'content/missions.json').read_text()); cls.ms=[m for m in cls.all if not m.get('archived')]
        ART.mkdir(exist_ok=True)
    @classmethod
    def tearDownClass(cls): cls.browser.close(); cls.pw.stop()
    def setUp(self):
        self.ctx=self.browser.new_context(viewport={'width':1180,'height':820},offline=True)
        self.p=self.ctx.new_page(); self.errors=[]; self.requests=[]
        self.p.on('pageerror',lambda e:self.errors.append(str(e)))
        self.p.on('request',lambda r:self.requests.append(r.url))
        self.p.goto((WEB/'index.html').as_uri())
    def tearDown(self): self.ctx.close()
    def test_all_real_missions_complete_offline(self):
        p=self.p
        p.screenshot(path=str(ART/'home.png'),full_page=True)
        for m in self.ms:
            p.get_by_role('button',name='Missions',exact=True).click()
            p.locator('button[data-action="start"][data-id="'+m['id']+'"]').click()
            for q in m['questions']:
                self.assertEqual(p.locator('#question-title').inner_text(),q['prompt'])
                self.assertEqual(p.locator('.question-story').inner_text(),p.evaluate('id=>STORIES[id]',q['id']))
                if q.get('map'): p.screenshot(path=str(ART/'route-map.png'),full_page=True)
                if q.get('memory'):
                    p.screenshot(path=str(ART/'memory-tray.png'),full_page=True)
                    p.get_by_role('button',name='Hide the tray',exact=True).click()
                    self.assertEqual(p.locator('#question-title').inner_text(),q['memory']['prompt'])
                if q['type']=='number': p.get_by_label('Your answer').fill(str(q['answer']))
                elif q['type']=='reflect': p.get_by_label('Your thinking').fill(q['exemplar'])
                else:
                    if q['type']=='fit':
                        p.get_by_role('button',name='Rotate 90°',exact=True).click()
                        p.screenshot(path=str(ART/'geometry.png'),full_page=True)
                    p.locator('button[data-action="choose"][data-value="'+q['answer']+'"]').click()
                if q.get('diagram')=='circuit':
                    p.get_by_role('button',name='Close the model switch',exact=True).click()
                    p.screenshot(path=str(ART/'physics.png'),full_page=True)
                p.get_by_role('button',name='Compare my thinking' if q['type']=='reflect' else 'Check answer',exact=True).click()
                self.assertEqual(p.locator('.feedback.success').count(),1,q['id'])
                p.get_by_role('button',name='Finish mission' if q is m['questions'][-1] else 'Continue',exact=True).click()
            self.assertIn('Good work.',p.locator('main').inner_text())
            p.get_by_role('button',name='Just right',exact=True).click()
        p.get_by_role('button',name='Glossary',exact=True).click()
        p.get_by_label('Search the glossary').fill('friction')
        self.assertGreater(p.locator('.term').count(),0)
        p.screenshot(path=str(ART/'glossary.png'),full_page=True)
        self.assertEqual(self.errors,[])
        self.assertEqual([r for r in self.requests if r.startswith(('http:','https:','ws:','wss:'))],[])
    def test_export_import_and_native_callback_contract(self):
        p=self.p
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        p.get_by_role('button',name='Give me a hint',exact=True).click()
        p.get_by_role('button',name='Parent guide',exact=True).click()
        with p.expect_download() as d:
            p.get_by_role('button',name='Export progress',exact=True).click()
        exported=json.loads(pathlib.Path(d.value.path()).read_text())
        self.assertEqual(exported['sessions'][self.ms[0]['id']]['responses'][self.ms[0]['questions'][0]['id']]['hints'],1)
        invalid=json.dumps({'version':99})
        p.evaluate('raw=>window.onNativeImport(raw)',invalid)
        self.assertIn('not a compatible',p.locator('#status').inner_text())
        p.evaluate('raw=>window.onNativeImport(raw)',json.dumps(exported))
        p.get_by_role('button',name='Replace with backup',exact=True).click()
        p.get_by_role('button',name='Resume today’s mission',exact=True).click()
        self.assertIn(self.ms[0]['questions'][0]['hints'][0],p.locator('main').inner_text())
        p.evaluate("window.onNativeStatus({ok:false,message:'Test storage failure',action:'save'})")
        self.assertEqual(p.locator('#status').inner_text(),'Test storage failure')
        self.assertEqual(self.errors,[])
    def test_old_progress_import_keeps_answers_and_opens_new_pack(self):
        p=self.p
        old=next(m for m in self.all if m.get('archived'))
        state=p.evaluate('MR.freshState()')
        state['day']={'date':p.evaluate("new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0')+'-'+String(new Date().getDate()).padStart(2,'0')"),'missionId':old['id']}
        state['sessions'][old['id']]={'index':1,'finished':False,'responses':{old['questions'][1]['id']:{'value':'12','hints':1,'attempts':0,'resolved':False}}}
        self.assertTrue(p.evaluate('raw=>window.onNativeImport(raw)',json.dumps(state)))
        p.get_by_role('button',name='Replace with backup',exact=True).click()
        self.assertIn(self.ms[0]['title'],p.locator('.mission-feature').inner_text())
        p.get_by_role('button',name='Start today’s mission',exact=True).click()
        after=p.evaluate("JSON.parse(localStorage.getItem('morning-reasoning.v1'))")
        self.assertEqual(after['sessions'][old['id']],state['sessions'][old['id']])
        self.assertEqual(after['day']['missionId'],self.ms[0]['id'])
        p.get_by_role('button',name='Parent guide',exact=True).click()
        original=p.locator('.answer-guide').filter(has=p.get_by_text(old['title'],exact=True))
        original.locator('summary').click()
        self.assertIn('Saved response: 12',original.inner_text())
        self.assertEqual(self.errors,[])
    def test_small_window_and_keyboard(self):
        p=self.p;p.set_viewport_size({'width':860,'height':620})
        self.assertFalse(p.evaluate('document.documentElement.scrollWidth>innerWidth'))
        p.get_by_role('button',name='Start today’s mission',exact=True).focus();p.keyboard.press('Enter')
        p.get_by_role('button',name='Give me a hint',exact=True).focus();p.keyboard.press('Enter')
        self.assertIn(self.ms[0]['questions'][0]['hints'][0],p.locator('main').inner_text())
        p.get_by_role('button',name='Show me the walkthrough',exact=True).focus();p.keyboard.press('Enter')
        self.assertEqual(p.locator('.feedback.success').count(),1)
        p.get_by_role('button',name='Continue',exact=True).focus();p.keyboard.press('Enter')
        key=self.ms[0]['questions'][1]['answer']
        p.locator('button[data-action="choose"][data-value="'+key+'"]').focus();p.keyboard.press('Space')
        p.get_by_role('button',name='Check answer',exact=True).focus();p.keyboard.press('Enter')
        self.assertEqual(p.locator('.feedback.success').count(),1)
        self.assertFalse(p.evaluate('document.documentElement.scrollWidth>innerWidth'))
        self.assertEqual(self.errors,[])
if __name__=='__main__':unittest.main()
