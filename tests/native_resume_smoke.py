"""Native resume regression uses only a synthetic paused Detective round."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'tests/artifacts';APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
store=ART/'native-smoke-resume-fixture';store.mkdir(parents=True,exist_ok=True)
tracks={k:{'level':1,'serial':0,'streak':0,'recovery':0,'seen':[],'history':[]} for k in ['spatial','observation','logic','detective']}
tracks['detective'].update(level=3,serial=5)
active={'track':'detective','count':4,'done':False,'pending':{'level':3,'serial':0,'response':{'value':'tray'},'assisted':False,'checked':False,'correct':False,'review':False}}
s={'version':1,'day':None,'sessions':{},'reviews':{},'settings':{'guided':False},'practice':{'version':1,'view':'home','tracks':tracks,'active':active}}
(store/'progress.json').write_text(json.dumps(s));receipt=ART/'native-resume.json'
subprocess.run([str(APP),'--smoke-test',str(receipt),'--smoke-storage',str(store),'--smoke-practice','--smoke-resume'],check=True,timeout=45)
r=json.loads(receipt.read_text());assert r.get('resumeSmoke'),'Native resume branch not exercised'
assert r['ok'] and r['roundtrip'];assert r['savedState']['practice']['active']==active
assert r['savedState']['practice']['paused']['spatial']['count']==0
assert r['savedState']['practice']['tracks']['detective']==tracks['detective']
print(json.dumps({'native_switch_to_spatial':'passed','native_resume_detective_exact_attempt':'passed','saved_spatial_round':'passed','receipt':str(receipt)},indent=2))
