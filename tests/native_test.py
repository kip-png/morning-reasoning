"""Native tests use disposable fixtures, never learner Application Support data."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRATCH = Path(tempfile.gettempdir()) / 'morning-reasoning-tests'
SCRATCH.mkdir(parents=True, exist_ok=True)

class NativeTests(unittest.TestCase):
    def swift_case(self, body):
        source = ROOT / 'native/ProgressStore.swift'
        self.assertTrue(source.is_file(), 'native persistence implementation is missing')
        with tempfile.TemporaryDirectory(prefix='mr-native-', dir=SCRATCH) as temp:
            d = Path(temp)
            (d / 'main.swift').write_text('import Foundation\n' + body)
            result = subprocess.run(['xcrun', 'swiftc', str(source), str(d / 'main.swift'), '-o', str(d / 'test')], capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            run = subprocess.run([str(d / 'test'), str(d / 'data')], capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stdout + run.stderr)

    def test_explicit_recovery_preserves_even_syntactically_valid_unreadable_progress(self):
        self.swift_case('''
let root = URL(fileURLWithPath: CommandLine.arguments[1])
try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
let original = Data("{\\"version\\":99}".utf8)
try original.write(to: root.appendingPathComponent("progress.json"))
let store = ProgressStore(directory: root)
assert(store.load() != nil)
try store.save(["version": 1], preserveOriginal: true)
let files = try FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: nil)
let backups = files.filter { $0.lastPathComponent.hasPrefix("progress.preserved-") }
assert(backups.count == 1)
let saved = try Data(contentsOf: backups[0])
assert(saved == original)
''')

    def test_atomic_save_roundtrip(self):
        self.swift_case('''
let root = URL(fileURLWithPath: CommandLine.arguments[1])
let store = ProgressStore(directory: root)
assert(store.load() == nil)
try store.save(["version": 1, "name": "fixture"])
let loaded = store.load() as? [String: Any]
assert(loaded?["name"] as? String == "fixture")
let disk = try Data(contentsOf: root.appendingPathComponent("progress.json"))
let parsed = try JSONSerialization.jsonObject(with: disk) as? [String:Any]
assert(parsed?["version"] as? Int == 1)
''')

    def test_corrupt_progress_is_preserved_before_fresh_save(self):
        self.swift_case('''
let root = URL(fileURLWithPath: CommandLine.arguments[1])
try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
let original = Data("{broken json".utf8)
try original.write(to: root.appendingPathComponent("progress.json"))
let store = ProgressStore(directory: root)
assert(store.load() == nil)
assert(store.loadError != nil)
try store.save(["version": 1])
let files = try FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: nil)
let backups = files.filter { $0.lastPathComponent.hasPrefix("progress.corrupt-") }
assert(backups.count == 1, "Corrupt original must be backed up")
let saved = try Data(contentsOf: backups[0])
assert(saved == original)
do { try store.save(["large": String(repeating: "a", count: 1_048_577)]); assertionFailure("oversize accepted") } catch {}
''')

    def test_build_and_smoke_with_explicit_fixture_frontend(self):
        import shutil
        script = ROOT / 'scripts/build_mac.py'
        self.assertTrue(script.is_file(), 'native packaging implementation is missing')
        with tempfile.TemporaryDirectory(prefix='mr-bundle-', dir=SCRATCH) as temp:
            d = Path(temp)
            fixture = d / 'fixture'
            fixture.mkdir()
            shutil.copytree(ROOT / 'native', fixture / 'native')
            (fixture / 'src').mkdir()
            (fixture / 'content').mkdir()
            (fixture / 'content/missions.json').write_text('[{"id":"fixture"}]')
            (fixture / 'content/glossary.json').write_text('[{"term":"fixture","meaning":"test"}]')
            for name in ['mission-stories.json', 'practice-stories.json']:
                (fixture / 'content' / name).write_text('{}')
            (fixture / 'src/core.js').write_text('window.MR={freshState:()=>({version:1,day:null,sessions:{},reviews:{},settings:{guided:false}})};')
            (fixture / 'src/app.js').write_text('window.onNativeStatus=s=>window.fixtureStatus=s;window.onNativeImport=s=>window.fixtureImport=s;')
            (fixture / 'src/styles.css').write_text('body { color:black; }')
            for asset in ['lab.css', 'spatial.js', 'detective.js', 'practice.js', 'story.js', 'spatial-mouse.js', 'spatial-mouse.css']:
                shutil.copy2(ROOT / 'src' / asset, fixture / 'src' / asset)
            (fixture / 'index.html').write_text('<title>Morning Reasoning</title><h1>Fixture Morning Reasoning</h1><script src="content/missions.js"></script><script src="src/core.js"></script><script src="src/app.js"></script>')
            bundle = d / 'Morning Reasoning.app'
            result = subprocess.run(['python3', str(script), '--project-root', str(fixture), '--output', str(bundle)], capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            import plistlib
            plist = plistlib.loads((bundle / 'Contents/Info.plist').read_bytes())
            self.assertEqual(plist['CFBundleName'], 'Morning Reasoning')
            self.assertEqual(plist.get('CFBundleIconFile'), 'AppIcon.icns')
            self.assertTrue((bundle/'Contents/Resources/AppIcon.icns').is_file())
            self.assertIn('window.MISSIONS', (bundle / 'Contents/Resources/web/content/missions.js').read_text())
            glossary_js = bundle / 'Contents/Resources/web/content/glossary.js'
            self.assertTrue(glossary_js.is_file(), 'Offline glossary bundle is missing')
            self.assertIn('window.GLOSSARY', glossary_js.read_text())
            subprocess.run(['codesign', '--verify', '--deep', '--strict', str(bundle)], check=True, capture_output=True)
            receipt = d / 'receipt.json'
            run = subprocess.run([str(bundle / 'Contents/MacOS/MorningReasoning'), '--smoke-test', str(receipt)], capture_output=True, text=True, timeout=50)
            self.assertTrue(receipt.is_file(), run.stdout + run.stderr)
            evidence = json.loads(receipt.read_text())
            self.assertTrue(evidence['ok'], evidence)
            self.assertEqual(evidence['missionCount'], 1)
            self.assertEqual(evidence['header'], 'Fixture Morning Reasoning')
            self.assertTrue(evidence['roundtrip'])
            self.assertTrue(receipt.with_suffix('.png').is_file(), 'Native WKWebView screenshot missing')
            self.assertEqual(run.returncode, 0, run.stderr)
            receipt2=d/'reopen.json'
            again=subprocess.run([str(bundle/'Contents/MacOS/MorningReasoning'),'--smoke-test',str(receipt2),'--smoke-storage',str(Path(evidence['storagePath']).parent)],capture_output=True,text=True,timeout=50)
            self.assertEqual(again.returncode,0,again.stderr)
            reopened=json.loads(receipt2.read_text())
            self.assertEqual(reopened.get('initialState'),evidence['savedState'],'A separate app launch must restore native progress')

if __name__ == '__main__':
    unittest.main()
