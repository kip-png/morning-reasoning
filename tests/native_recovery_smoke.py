"""Actual native recovery gate, verified backup, and separate-process reopen. Synthetic stores only."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[1];ART=ROOT/'tests/artifacts';APP=ROOT/'dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning'
for name,original in [('syntax',b'{broken-test-progress'),('schema',b'{"version":99}')]:
 store=ART/('native-smoke-recovery-'+name);store.mkdir(parents=True,exist_ok=True)
 (store/'progress.json').write_bytes(original);receipt=ART/('native-recovery-'+name+'.json')
 subprocess.run([str(APP),'--smoke-test',str(receipt),'--smoke-storage',str(store),'--smoke-recovery'],check=True,timeout=45)
 r=json.loads(receipt.read_text());assert r.get('recoverySmoke'),'Recovery UI was not exercised'
 assert r['ok'] and r['roundtrip'];assert r['savedState']['version']==1
 backups=[p for p in store.glob('progress.*-*.json') if p.read_bytes()==original];assert backups,'Original byte-preserved backup absent'
 reopen=ART/('native-recovery-'+name+'-reopen.json')
 subprocess.run([str(APP),'--smoke-test',str(reopen),'--smoke-storage',str(store)],check=True,timeout=45)
 second=json.loads(reopen.read_text());assert second['ok'] and second['initialState']==r['savedState']
 print(json.dumps({'case':name,'gated_recovery':'passed','original_preserved':'passed','separate_process_reopen':'passed','receipt':str(receipt)}))
