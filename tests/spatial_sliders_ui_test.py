"""Real native range gestures against the spatial modules, isolated from learner data."""
import unittest
import spatial_mouse_ui_test as harness

class SpatialSliders(harness.SpatialMouseUI):
    def slider(self,kind='inspect',axis='x'):
        return self.page.locator(f'input[data-spatial-slider="{kind}"][data-axis="{axis}"]')
    def begin_range(self,kind='inspect',axis='x'):
        slider=self.slider(kind,axis)
        slider.scroll_into_view_if_needed()
        self.page.evaluate('(el)=>window.rangeNode=el',slider.element_handle())
        box=slider.bounding_box()
        # Thumb is centered for inspection's zero; piece starts at its left endpoint.
        x=box['x']+(box['width']/2 if kind=='inspect' else 8)
        y=box['y']+box['height']/2
        self.page.mouse.move(x,y);self.page.mouse.down()
        return box,x,y
    def test_live_mouse_thumb_retained_multiple_inputs_one_save(self):
        svg=self.page.locator('.spatial-stage > svg').first
        before=svg.inner_html()
        box,x,y=self.begin_range()
        frames=[]
        for step in [12,25,40,55]:
            self.page.mouse.move(x+step,y,steps=3)
            self.assertTrue(self.page.evaluate('rangeNode===document.querySelector(\'input[data-spatial-slider="inspect"][data-axis="x"]\')'))
            self.assertEqual(self.page.evaluate('saves'),0)
            frames.append(svg.inner_html())
            self.assertEqual(self.page.locator('[data-spatial-degrees="inspect-x"]').inner_text(),self.slider().input_value()+'°')
        self.assertNotEqual(frames[0],before)
        self.assertNotEqual(frames[0],frames[-1])
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('saves'),1)
        self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.assertEqual(self.errors,[])

    def test_cancel_mid_drag_ignores_remaining_native_input_events(self):
        for cancel in ["document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))", "window.dispatchEvent(new Event('blur'))", "rangeNode.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:1}))", "rangeNode.blur()"]:
            self.page.evaluate('load(2);saves=0')
            before=self.page.locator('.spatial-stage > svg').first.inner_html()
            box,x,y=self.begin_range()
            self.page.mouse.move(x+20,y,steps=3)
            self.page.evaluate(cancel)
            self.page.mouse.move(x+45,y,steps=3)
            self.page.mouse.up()
            self.assertEqual(self.page.evaluate('saves'),0,cancel)
            self.assertEqual(self.page.evaluate('live.response'),{'value':''})
            self.assertEqual(self.page.locator('.spatial-stage > svg').first.inner_html(),before)
            self.assertEqual(self.slider().input_value(),'0')
        self.assertEqual(self.errors,[])

    def test_labeled_accessible_keyboard_sliders_are_wide_and_independent(self):
        for axis in 'xyz':
            self.page.evaluate('load(4);saves=0')
            slider=self.slider(axis=axis)
            self.assertGreaterEqual(slider.bounding_box()['width'],180)
            self.assertIn(axis.upper()+' rotation',slider.get_attribute('aria-label'))
            self.assertIsNone(slider.get_attribute('data-action'))
            before=self.page.locator('.spatial-stage > svg').first.inner_html()
            slider.focus();self.page.keyboard.press('ArrowRight');self.page.keyboard.press('ArrowRight')
            self.assertEqual(self.slider(axis=axis).input_value(),'2')
            self.assertEqual(self.page.locator(f'[data-spatial-degrees="inspect-{axis}"]').inner_text(),'2°')
            self.assertNotEqual(self.page.locator('.spatial-stage > svg').first.inner_html(),before)
            self.assertEqual(self.page.evaluate('saves'),2)
            for other in set('xyz')-{axis}:self.assertEqual(self.slider(axis=other).input_value(),'0')
            self.page.locator('[data-action="spatial-view-reset"]').click()
            self.assertTrue(self.page.evaluate('live.response.assisted'))
            for other in 'xyz':self.assertEqual(self.slider(axis=other).input_value(),'0')
        self.assertEqual(self.errors,[])

    def test_piece_native_thumb_drag_turns_selected_piece_not_camera(self):
        for axis in 'xyz':
            self.page.evaluate("load(5);MRSpatial.act(live.q,live.response,'spatial-select',{dataset:{value:'1'}});draw();saves=0")
            original=self.page.evaluate('JSON.stringify(live.response)')
            before=self.page.locator('.spatial-workbench figure:nth-child(2) svg').inner_html()
            camera=self.page.locator('.spatial-workbench figure:first-child svg').inner_html()
            scale=self.page.locator('.spatial-workbench svg').first.get_attribute('data-projection-scale')
            box,x,y=self.begin_range('piece',axis)
            self.page.mouse.move(x+(box['width']-16)/3,y,steps=8)
            self.assertTrue(self.page.evaluate('rangeNode.isConnected'))
            self.assertEqual(self.page.evaluate('JSON.stringify(live.response)'),original)
            self.assertEqual(self.page.locator(f'[data-spatial-degrees="piece-{axis}"]').inner_text(),'90°')
            self.assertNotEqual(self.page.locator('.spatial-workbench figure:nth-child(2) svg').inner_html(),before)
            self.assertEqual(self.page.locator('.spatial-workbench figure:first-child svg').inner_html(),camera)
            self.assertEqual(self.page.locator('.spatial-workbench svg').first.get_attribute('data-projection-scale'),scale)
            self.page.mouse.up()
            self.assertEqual(self.page.evaluate('saves'),1)
            self.assertTrue(self.page.evaluate(f'live.response.pieces[1].rotation===MRSpatial.geometry.turnOrientation(0,"{axis}")'))
            self.assertEqual(self.page.evaluate('live.response.pieces[0].rotation'),0)
            self.assertFalse(self.page.evaluate('!!live.response.assisted'))
        self.page.locator('[data-action="spatial-select"][data-value="0"]').click()
        for axis in 'xyz':self.assertEqual(self.slider('piece',axis).input_value(),'0')
        self.page.locator('[data-action="spatial-select"][data-value="1"]').click()
        self.assertEqual(self.slider('piece','z').input_value(),'90')
        self.assertEqual(self.errors,[])

    def test_checked_stale_navigation_and_namespace_cancel_without_save(self):
        self.page.evaluate("draw=()=>app.innerHTML=MRSpatial.render(live.q,live.response).replace(/data-action=\"spatial-/g,'data-action=\"practice-spatial-');draw()")
        for invalidate in ["live.checked=true", "live.response.value='new-selection'", "load(4)"]:
            self.page.evaluate('load(2);saves=0')
            box,x,y=self.begin_range()
            self.page.mouse.move(x+20,y,steps=3)
            self.page.evaluate(invalidate)
            self.page.mouse.up()
            self.assertEqual(self.page.evaluate('saves'),0)
            self.assertFalse(self.page.evaluate('!!live.response.mouse'))
            self.assertEqual(self.page.locator('[data-action^="spatial-"]').count(),0)
            self.assertGreater(self.page.locator('[data-action^="practice-spatial-"]').count(),0)
        self.assertEqual(self.errors,[])

    def test_explore_gate_serialization_and_repeated_piece_keyboard(self):
        self.page.evaluate('load(3)')
        self.assertEqual(self.page.locator('input[data-spatial-slider]').count(),0)
        self.page.locator('[data-action="spatial-explore"]').click()
        self.slider(axis='y').focus();self.page.keyboard.press('ArrowRight')
        self.assertTrue(self.page.evaluate('live.response.assisted'))
        self.page.evaluate('load(6)')
        self.slider('piece','x').focus()
        self.page.keyboard.press('ArrowRight');self.page.keyboard.press('ArrowRight')
        self.assertEqual(self.slider('piece','x').input_value(),'180')
        self.assertTrue(self.page.evaluate('document.activeElement.matches(\'input[data-spatial-slider="piece"][data-axis="x"]\')'))
        self.slider(axis='z').focus();self.page.keyboard.press('ArrowRight')
        saved=self.page.evaluate('JSON.stringify(live.response)')
        expected=self.page.locator('.spatial-lab').inner_html()
        self.page.goto('about:blank');self.page.set_content('<main id="app"></main>')
        self.page.add_script_tag(path=str(harness.ROOT/'src/spatial.js'))
        self.page.evaluate("s=>{window.restored=JSON.parse(s);MRSpatial.validateResponse(restored,MRSpatial.makeQuestion(6,0));app.innerHTML=MRSpatial.render(MRSpatial.makeQuestion(6,0),restored)}",saved)
        self.assertEqual(self.page.locator('.spatial-lab').inner_html(),expected)
        self.assertEqual(self.page.evaluate('JSON.stringify(restored)'),saved)
        self.assertEqual(self.errors,[])

    def test_checked_before_gesture_restores_native_thumb_without_mutation(self):
        self.page.evaluate('live.checked=true;saves=0')
        box,x,y=self.begin_range()
        self.page.mouse.move(x+40,y,steps=5);self.page.mouse.up()
        self.assertEqual(self.slider().input_value(),'0')
        self.assertEqual(self.page.evaluate('live.response'),{'value':''})
        self.assertEqual(self.page.evaluate('saves'),0)

if __name__=='__main__':
    names=[n for n in SpatialSliders.__dict__ if n.startswith('test_')]
    result=unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(SpatialSliders(n) for n in names))
    raise SystemExit(not result.wasSuccessful())
