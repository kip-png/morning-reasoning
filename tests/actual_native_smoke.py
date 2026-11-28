"""Actual compiled-app launch and reopen proof, using isolated test state."""
from pathlib import Path
import json, subprocess, datetime
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests/artifacts'
APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
ART.mkdir(exist_ok=True)
receipt=ART/'native-smoke.json'
subprocess.run([str(APP),'--smoke-test',str(receipt)],check=True,timeout=45)
first=json.loads(receipt.read_text())
assert first['ok'] and first['missionCount']==len(json.loads((ROOT/'content/missions.json').read_text())) and first['roundtrip']
store=Path(first['storagePath'])
assert store.parent.name.startswith('native-smoke-') and store.parent.parent==ART
# This is an explicitly labeled test fixture, never the learner's Application Support file.
fixture={'version':1,'day':{'date':datetime.date.today().isoformat(),'missionId':'f01'},'sessions':{'f01':{'index':1,'finished':False,'responses':{'f01-q1':{'value':'b','hints':0,'attempts':1,'correct':True,'resolved':True},'f01-q2':{'value':'12','hints':1,'attempts':0,'resolved':False}}}},'reviews':{},'settings':{'guided':False}}
store.write_text(json.dumps(fixture))
reopen=ART/'native-reopen.json'
subprocess.run([str(APP),'--smoke-test',str(reopen),'--smoke-storage',str(store.parent)],check=True,timeout=45)
second=json.loads(reopen.read_text())
assert second['ok'] and second['initialState']==fixture
assert second['primaryAction']=='Resume today’s mission', second
print(json.dumps({'native_launch':'passed','native_save_roundtrip':'passed','separate_process_restore':'passed','resume_button':'passed','test_storage_only':str(store),'receipt':str(reopen)},indent=2))
