"""Exercise each selected-piece rotation slider with real AppKit mouse events."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'tests/artifacts';APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
for axis in 'xyz':
 store=ART/('native-smoke-slider-'+axis);store.mkdir(parents=True,exist_ok=True)
 tracks={k:{'level':1,'serial':0,'streak':0,'recovery':0,'seen':[],'history':[]} for k in ['spatial','observation','logic','detective']};tracks['spatial']['level']=5
 active={'track':'spatial','count':0,'done':False,'pending':{'level':5,'serial':0,'response':{'value':''},'assisted':False,'checked':False,'correct':False,'review':False}}
 s={'version':1,'day':None,'sessions':{},'reviews':{},'settings':{'guided':False},'practice':{'version':1,'view':'player','tracks':tracks,'active':active}}
 (store/'progress.json').write_text(json.dumps(s));receipt=ART/('native-slider-'+axis+'.json')
 subprocess.run([str(APP),'--smoke-test',str(receipt),'--smoke-storage',str(store),'--smoke-practice','--smoke-mouse','--smoke-slider',axis],check=True,timeout=45)
 r=json.loads(receipt.read_text());assert r['ok'] and r.get('sliderSmoke') and r['roundtrip']
 response=r['savedState']['practice']['active']['pending']['response']
 expected=int(subprocess.check_output(['node','-e',"console.log(require('./src/spatial.js').geometry.turnOrientation(0,process.argv[1]))",axis],cwd=ROOT,text=True).strip())
 assert response['pieces'][0]['rotation']==expected,(axis,response)
 assert response['pieces'][1]['rotation']==0
 assert not r['savedState']['practice']['active']['pending']['assisted']
 assert r['pointerDown']>0 and r['pointerMoves']>0 and r['pointerUp']>0
 print(json.dumps({'axis':axis,'native_slider_drag':'passed','selected_piece_quarter_turn':'passed','receipt':str(receipt)}))
