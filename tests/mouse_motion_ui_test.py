"""Regression receipts for the actual pointer/geometry failures, isolated Chrome."""
import unittest
import spatial_mouse_ui_test as harness

class MouseMotion(harness.SpatialMouseUI):
    def test_orbit_continues_past_old_yaw_wall(self):
        self.page.evaluate("live.response.mouse={yaw:180,pitch:0};draw()")
        before=self.page.locator('.spatial-stage svg').inner_html()
        self.drag('.spatial-stage svg',75,0)
        self.assertNotEqual(self.page.locator('.spatial-stage svg').inner_html(),before)

    def test_translation_does_not_move_origin_or_rescale(self):
        self.page.evaluate("load(6);MRSpatial.act(live.q,live.response,'spatial-mode',{dataset:{value:'move'}});draw()")
        svg=self.page.locator('.spatial-workbench figure:nth-child(2) svg')
        scale=svg.get_attribute('data-projection-scale')
        origin=svg.locator('[data-world-origin]').inner_html()
        self.start_drag('.spatial-workbench figure:nth-child(2) svg',-90,20)
        self.assertEqual(svg.get_attribute('data-projection-scale'),scale)
        self.assertEqual(svg.locator('[data-world-origin]').inner_html(),origin)
        self.page.mouse.up()
        self.assertEqual(svg.get_attribute('data-projection-scale'),scale)
        self.assertEqual(svg.locator('[data-world-origin]').inner_html(),origin)

    def test_screen_drag_tracks_pointer_at_edge_on_and_inverted_views(self):
        selector='.spatial-workbench figure:nth-child(2) svg'
        for camera in [{'pitch':45}, {'pitch':44.9999,'yaw':90}, {'pitch':80,'yaw':180}]:
            for dx,dy in [(65,0),(0,65)]:
                self.page.evaluate("c=>{load(6);live.response.pieces=live.q.pieces.map(()=>({position:[0,0,0],rotation:0}));live.response.mouse={...c,mode:'move'};draw()}",camera)
                svg=self.page.locator(selector)
                scale=float(svg.get_attribute('data-projection-scale'))*svg.bounding_box()['width']/300
                self.drag(selector,dx,dy)
                projected=self.page.evaluate("()=>{const p=MRSpatial.geometry.cameraPoint(live.response.pieces[0].position,live.response.mouse);return [.8660254*(p[0]-p[1]),.5*(p[0]+p[1])-p[2]]}")
                self.assertLess(abs(projected[0]*scale-dx),scale)
                self.assertLess(abs(projected[1]*scale-dy),scale)
                self.assertGreater(projected[0]*dx+projected[1]*dy,0)
                self.assertFalse(self.page.evaluate('!!live.response.assisted'))
        self.assertEqual(self.errors,[])

    def test_precision_axes_use_projected_direction_including_inverted_z(self):
        selector='.spatial-workbench figure:nth-child(2) svg'
        for axis in 'xyz':
            self.page.evaluate("axis=>{load(6);live.response.pieces=live.q.pieces.map(()=>({position:[0,0,0],rotation:0}));live.response.mouse={mode:axis,quaternion:MRSpatial.geometry.orbitQuaternion({},330,180)};draw()}",axis)
            svg=self.page.locator(selector)
            scale=float(svg.get_attribute('data-projection-scale'))*svg.bounding_box()['width']/300
            v=self.page.evaluate("a=>{const p=[0,0,0];p['xyz'.indexOf(a)]=1;const t=MRSpatial.geometry.cameraPoint(p,live.response.mouse);return [.8660254*(t[0]-t[1]),.5*(t[0]+t[1])-t[2]]}",axis)
            self.drag(selector,v[0]*2*scale,v[1]*2*scale)
            expected=[0,0,0];expected['xyz'.index(axis)]=2
            self.assertEqual(self.page.evaluate('live.response.pieces[0].position'),expected)
        # Exactly depth-aligned Z: no arbitrary screen direction exists. Up is explicit +Z.
        self.page.evaluate("load(6);const t=Math.acos(1/Math.sqrt(3))/2;live.response.mouse={mode:'z',quaternion:[-Math.sin(t)/Math.sqrt(2),Math.sin(t)/Math.sqrt(2),0,Math.cos(t)]};draw()")
        self.drag(selector,0,-50)
        self.assertGreater(self.page.evaluate('live.response.pieces[0].position[2]'),0)
        self.assertEqual(self.errors,[])

    def test_repeated_large_orbits_roll_and_keyboard_keep_framing(self):
        svg=self.page.locator('.spatial-stage svg')
        frame=[svg.get_attribute(a) for a in ['data-projection-scale','data-projection-cx','data-projection-cy']]
        for n in range(8):
            before=svg.inner_html()
            if n%3==2:self.page.keyboard.down('Alt')
            self.start_drag('.spatial-stage svg',300,200 if n%2 else -100)
            self.assertEqual([svg.get_attribute(a) for a in ['data-projection-scale','data-projection-cx','data-projection-cy']],frame)
            self.page.mouse.up()
            self.page.keyboard.up('Alt')
            self.assertNotEqual(svg.inner_html(),before)
            self.assertEqual([svg.get_attribute(a) for a in ['data-projection-scale','data-projection-cx','data-projection-cy']],frame)
            self.assertTrue(self.page.evaluate('MRSpatial.validateResponse(live.response)'))
        before=svg.inner_html()
        self.page.locator('[data-action="spatial-view"][data-yaw-step="15"]').click()
        self.assertNotEqual(svg.inner_html(),before)
        self.assertEqual(self.errors,[])

    def test_namespace_stale_and_checked_previews_cancel_without_saving(self):
        self.page.evaluate("draw=()=>app.innerHTML=MRSpatial.render(live.q,live.response).replace(/data-action=\"spatial-/g,'data-action=\"practice-spatial-');draw()")
        before=self.page.locator('.spatial-stage svg').inner_html()
        self.start_drag('.spatial-stage svg')
        self.page.keyboard.press('Escape');self.page.mouse.up()
        self.assertEqual(self.page.locator('.spatial-stage svg').inner_html(),before)
        self.assertEqual(self.page.locator('[data-action^="spatial-"]').count(),0)
        self.assertGreater(self.page.locator('[data-action^="practice-spatial-"]').count(),0)
        self.start_drag('.spatial-stage svg')
        self.page.evaluate('live.checked=true')
        self.page.mouse.up()
        self.assertEqual(self.page.locator('.spatial-stage svg').inner_html(),before)
        self.page.evaluate("live.checked=false")
        self.start_drag('.spatial-stage svg')
        self.page.evaluate("live.response.value='new-selection'")
        self.page.mouse.up()
        self.assertEqual(self.page.evaluate('live.response'),{'value':'new-selection'})
        self.assertEqual(self.page.evaluate('saves'),0)
        self.assertEqual(self.errors,[])

    def test_serialized_camera_pose_and_frame_restore_in_fresh_page(self):
        self.page.evaluate("load(6);live.response.mouse={mode:'move'};draw()")
        self.drag('.spatial-workbench figure:nth-child(2) svg',50,40)
        self.page.locator('[data-action="spatial-mode"][data-value="orbit"]').click()
        self.drag('.spatial-workbench figure:nth-child(2) svg',85,60)
        saved=self.page.evaluate('JSON.stringify(live.response)')
        html=self.page.locator('.spatial-workbench').inner_html()
        # New document/script instance, not an in-place object round trip.
        self.page.goto('about:blank')
        self.page.set_content('<main id="app"></main>')
        self.page.add_script_tag(path=str(harness.ROOT/'src/spatial.js'))
        self.page.evaluate("s=>{window.restored=JSON.parse(s);MRSpatial.validateResponse(restored,MRSpatial.makeQuestion(6,0));app.innerHTML=MRSpatial.render(MRSpatial.makeQuestion(6,0),restored)}",saved)
        self.assertEqual(self.page.locator('.spatial-workbench').inner_html(),html)
        self.assertEqual(self.page.evaluate('JSON.stringify(restored)'),saved)
        self.assertEqual(self.errors,[])

if __name__=='__main__':
    names=[n for n in MouseMotion.__dict__ if n.startswith('test_')]
    result=unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(MouseMotion(n) for n in names))
    raise SystemExit(not result.wasSuccessful())
