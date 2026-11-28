"""Actual WKWebView practice clicks, native persistence, and separate-process restore."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'tests/artifacts'
APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
ART.mkdir(exist_ok=True)
def run(name,storage=None):
 receipt=ART/name;args=[str(APP),'--smoke-test',str(receipt),'--smoke-practice']
 if storage:args+=['--smoke-storage',str(storage)]
 subprocess.run(args,check=True,timeout=45)
 r=json.loads(receipt.read_text());assert r['ok'],r
 assert r.get('practiceSmoke'), 'Native smoke did not exercise the Practice Lab'
 assert len(r.get('labStory','').split()) >= 20, 'Native practice scene did not render'
 assert r['roundtrip'];return r
first=run('native-lab.json')
assert first['labMode']=='choice'
state=first['savedState'];p=state['practice'];assert p['active']['pending']['checked']
assert p['tracks']['spatial']['history'][0]['correct']
store=Path(first['storagePath']);assert store.parent.name.startswith('native-smoke-') and store.parent.parent==ART
# Advanced geometry fixture is isolated, never real learner state.
p['active']={'track':'spatial','count':0,'done':False,'pending':{'level':6,'serial':0,'response':{'value':''},'assisted':False,'checked':False,'correct':False,'review':False}}
p['tracks']['spatial']['level']=6
store.write_text(json.dumps(state))
second=run('native-lab-assembly.json',store.parent)
assert second['initialState']==state
assert second['labMode']=='assembly'
assert second['savedState']['practice']['active']['pending']['response']['pieces'][0]['position']==[-2,0,0]
third=run('native-lab-reopen.json',store.parent)
assert third['initialState']==second['savedState']
assert third['savedState']['practice']['active']['pending']['response']['pieces'][0]['position']==[-1,0,0]
print(json.dumps({'native_practice_choice':'passed','native_assembly_move':'passed','separate_process_pose_restore':'passed','receipt':str(ART/'native-lab-reopen.json')},indent=2))
