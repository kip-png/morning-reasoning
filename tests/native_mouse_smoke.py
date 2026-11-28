"""Real AppKit mouse events routed through the bundled WKWebView, isolated store."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'tests/artifacts';APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
store=ART/'native-smoke-mouse-fixture';store.mkdir(parents=True,exist_ok=True)
tracks={k:{'level':1,'serial':0,'streak':0,'recovery':0,'seen':[],'history':[]} for k in ['spatial','observation','logic','detective']};tracks['spatial']['level']=6
active={'track':'spatial','count':0,'done':False,'pending':{'level':6,'serial':0,'response':{'value':''},'assisted':False,'checked':False,'correct':False,'review':False}}
s={'version':1,'day':None,'sessions':{},'reviews':{},'settings':{'guided':False},'practice':{'version':1,'view':'player','tracks':tracks,'active':active}}
(store/'progress.json').write_text(json.dumps(s));receipt=ART/'native-mouse.json'
subprocess.run([str(APP),'--smoke-test',str(receipt),'--smoke-storage',str(store),'--smoke-practice','--smoke-mouse'],check=True,timeout=45)
r=json.loads(receipt.read_text());assert r.get('mouseSmoke'),'Native mouse drag was not exercised'
assert r['ok'] and r['roundtrip'];p=r['savedState']['practice']['active']['pending']
assert p['response']['pieces'][0]['position']!=[-3,0,0];assert not p['assisted']
assert r['pointerDown']>0 and r['pointerMoves']>0 and r['pointerUp']>0
print(json.dumps({'native_AppKit_drag':'passed','native_pose_save':'passed','pointer_counts':[r['pointerDown'],r['pointerMoves'],r['pointerUp']],'receipt':str(receipt)},indent=2))
s['practice']['active']['pending']['response']={'value':'','mouse':{'yaw':180,'pitch':80}}
(store/'progress.json').write_text(json.dumps(s));receipt=ART/'native-orbit.json'
subprocess.run([str(APP),'--smoke-test',str(receipt),'--smoke-storage',str(store),'--smoke-practice','--smoke-mouse','--smoke-orbit'],check=True,timeout=45)
r=json.loads(receipt.read_text());assert r['ok'] and r['mouseSmoke'] and r['roundtrip']
response=r['savedState']['practice']['active']['pending']['response']
assert len(response['mouse'].get('quaternion',[]))==4,'Native orbit did not get past the old angle wall'
assert 'pieces' not in response,'Orbit must not move pieces'
print(json.dumps({'native_free_orbit_from_old_boundary':'passed','receipt':str(receipt)}))
