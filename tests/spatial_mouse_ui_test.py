"""Isolated offline mouse harness: no learner data, host or server required."""
import unittest
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]

class SpatialMouseUI(unittest.TestCase):
    def setUp(self):
        self.pw = sync_playwright().start()
        self.browser = self.pw.chromium.launch(channel='chrome', headless=True)
        self.page = self.browser.new_page(viewport={'width':1100,'height':1000})
        self.errors=[]
        self.page.on('pageerror',lambda e:self.errors.append(str(e)))
        self.page.set_content('<main id="app"></main>')
        self.page.add_style_tag(content='#app{width:800px}.spatial-stage{width:380px}.spatial-workbench{display:flex}figure{width:360px;margin:10px}svg{width:100%}')
        self.page.add_style_tag(path=str(ROOT/'src/spatial-mouse.css'))
        self.page.add_script_tag(path=str(ROOT/'src/spatial.js'))
        mouse=ROOT/'src/spatial-mouse.js'
        if mouse.exists(): self.page.add_script_tag(path=str(mouse))
        self.page.evaluate('''() => {
          window.saves=0;window.live=null;
          window.draw=()=>app.innerHTML=MRSpatial.render(live.q,live.response);
          window.load=(level)=>{live={q:MRSpatial.makeQuestion(level,0),response:{value:''},checked:false,track:'spatial'};draw()};
          app.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&live&&!live.checked){MRSpatial.act(live.q,live.response,b.dataset.action,b);saves++;draw()}});
          if(window.MRSpatialMouse) window.cleanup=MRSpatialMouse.bind(app,()=>live,()=>{saves++;draw()});
          load(2);
        }''')
    def tearDown(self):
        self.browser.close();self.pw.stop()
    def start_drag(self,selector,dx=70,dy=25):
        box=self.page.locator(selector).first.bounding_box()
        x,y=box['x']+box['width']*.5,box['y']+box['height']*.4
        self.page.mouse.move(x,y);self.page.mouse.down();self.page.mouse.move(x+dx,y+dy,steps=8)
    def drag(self,selector,dx=70,dy=25):
        self.start_drag(selector,dx,dy);self.page.mouse.up()
    def test_orbit_preview_commits_once_and_preserves_answer(self):
        self.page.evaluate('live.response.value=live.q.answer')
        before=self.page.locator('.spatial-stage svg').inner_html()
        self.start_drag('.spatial-stage svg')
        self.assertNotEqual(self.page.locator('.spatial-stage svg').inner_html(),before)
        self.assertEqual(self.page.evaluate('saves'),0)
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('saves'),1)
        self.assertTrue(self.page.evaluate('live.response.assisted && MRSpatial.check(live.q,live.response)'))
        self.page.locator('[data-action="spatial-view-reset"]').click()
        self.assertEqual(self.page.locator('.spatial-stage svg').inner_html(),before)
        self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.assertEqual(self.errors,[])

    def test_prediction_explore_and_slice_inspection(self):
        self.page.evaluate('load(3)')
        before=self.page.locator('.spatial-stage svg').first.inner_html()
        self.drag('.spatial-stage svg')
        self.assertEqual(self.page.locator('.spatial-stage svg').first.inner_html(),before)
        self.assertEqual(self.page.evaluate('saves'),0)
        self.page.locator('[data-action="spatial-explore"]').click()
        self.drag('.spatial-stage svg')
        self.assertNotEqual(self.page.locator('.spatial-stage svg').first.inner_html(),before)
        self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.page.locator('[data-action="spatial-reveal"]').click()
        self.page.locator('[data-action="spatial-view-reset"]').click()
        self.assertTrue(self.page.evaluate('live.response.assisted && live.response.revealed'))
        for serial in range(4):
            self.page.evaluate('(serial)=>{load(4);live.q=MRSpatial.makeQuestion(4,serial);draw()}',serial)
            before=self.page.locator('.spatial-stage svg').inner_html()
            self.drag('.spatial-stage svg')
            self.assertNotEqual(self.page.locator('.spatial-stage svg').inner_html(),before)
            self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.assertEqual(self.errors,[])

    def test_assembly_orbit_shift_and_reset_keep_exact_grading(self):
        self.page.evaluate('load(6); live.response.pieces=JSON.parse(JSON.stringify(live.q.solution));draw()')
        poses=self.page.evaluate('JSON.stringify(live.response.pieces)')
        self.drag('.spatial-workbench svg')
        self.assertEqual(self.page.evaluate('JSON.stringify(live.response.pieces)'),poses)
        self.assertTrue(self.page.evaluate('MRSpatial.check(live.q,live.response)'))
        self.assertFalse(self.page.evaluate('!!live.response.assisted'))
        self.page.locator('[data-action="spatial-mode"][data-value="move"]').click()
        before=self.page.evaluate('live.response.pieces[0].position')
        self.page.keyboard.down('Shift')
        self.drag('.spatial-workbench figure:nth-child(2) svg',0,-45)
        self.page.keyboard.up('Shift')
        after=self.page.evaluate('live.response.pieces[0].position')
        self.assertEqual(before[:2],after[:2]);self.assertGreater(after[2],before[2])
        self.page.locator('[data-action="spatial-reveal"]').click()
        self.assertTrue(self.page.evaluate('MRSpatial.check(live.q,live.response) && live.response.assisted'))
        self.page.locator('[data-action="spatial-reset"]').click()
        self.page.locator('[data-action="spatial-view-reset"]').click()
        self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.assertEqual(self.errors,[])

    def test_keyboard_camera_and_scroll_outside_model(self):
        self.page.locator('[data-action="spatial-view"]').nth(1).focus()
        self.page.keyboard.press('Enter')
        self.assertEqual(self.page.evaluate('live.response.mouse.yaw'),15)
        self.page.evaluate("document.body.style.height='3000px'")
        self.page.mouse.move(950,700);self.page.mouse.wheel(0,500)
        self.page.wait_for_function('scrollY>0')
        self.assertEqual(self.errors,[])

    def test_escape_cancels_drag_even_without_a_focused_control(self):
        self.start_drag('.spatial-stage svg')
        self.page.keyboard.press('Escape')
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('saves'),0)
        self.assertEqual(self.page.evaluate('live.response'),{'value':''})

    def test_cancel_navigation_checked_and_cleanup_never_commit(self):
        self.start_drag('.spatial-stage svg')
        self.page.evaluate("app.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true}))")
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('saves'),0)
        self.assertEqual(self.page.evaluate('live.response'),{'value':''})
        self.start_drag('.spatial-stage svg')
        self.page.evaluate("window.dispatchEvent(new Event('blur'))")
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('saves'),0)
        self.start_drag('.spatial-stage svg')
        self.page.evaluate('load(4)')
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('live.response'),{'value':''})
        self.page.evaluate('live.checked=true')
        self.drag('.spatial-stage svg')
        self.assertEqual(self.page.evaluate('saves'),0)
        self.page.evaluate('live.checked=false;cleanup()')
        self.drag('.spatial-stage svg')
        self.assertEqual(self.page.evaluate('saves'),0)
        self.assertEqual(self.errors,[])

    def test_move_xy_z_and_quarter_turns_persist_without_assistance(self):
        self.page.evaluate('load(6)')
        self.page.locator('[data-action="spatial-select"][data-value="1"]').click()
        self.page.locator('[data-action="spatial-mode"][data-value="move"]').click()
        before=self.page.evaluate('JSON.stringify(live.response.pieces)')
        self.drag('.spatial-workbench figure:nth-child(2) svg',35,30)
        self.assertNotEqual(self.page.evaluate('JSON.stringify(live.response.pieces)'),before)
        self.assertEqual(self.page.evaluate('live.response.pieces[0].position'),[-3,0,0])
        self.page.locator('[data-action="spatial-mode"][data-value="z"]').click()
        z=self.page.evaluate('live.response.pieces[1].position[2]')
        self.drag('.spatial-workbench figure:nth-child(2) svg',0,-50)
        self.assertGreater(self.page.evaluate('live.response.pieces[1].position[2]'),z)
        self.page.locator('[data-action="spatial-mode"][data-value="turn"]').click()
        for axis in 'xyz':
            self.page.locator(f'[data-action="spatial-axis"][data-value="{axis}"]').click()
            before=self.page.evaluate('live.response.pieces[1].rotation')
            self.drag('.spatial-workbench figure:nth-child(2) svg',42,0)
            self.assertTrue(self.page.evaluate(f'live.response.pieces[1].rotation===MRSpatial.geometry.turnOrientation({before},"{axis}")'))
        self.assertFalse(self.page.evaluate('!!live.response.assisted'))
        self.page.evaluate('window.saved=JSON.parse(JSON.stringify(live.response)); live.response=JSON.parse(JSON.stringify(saved));draw()')
        self.assertTrue(self.page.evaluate('JSON.stringify(saved)===JSON.stringify(live.response)'))
        self.assertEqual(self.errors,[])

if __name__=='__main__': unittest.main()
