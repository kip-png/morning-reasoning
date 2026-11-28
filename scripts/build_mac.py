#!/usr/bin/env python3
"""Build the offline arm64 Cocoa application. Requires Apple's command line tools only."""
import argparse
import json
from pathlib import Path
import plistlib
import shutil
import subprocess
import tempfile


def build(root, output):
    root, output = root.resolve(), output.resolve()
    if output.suffix != '.app':
        raise ValueError('Output must end in .app')
    if any(output.is_relative_to(Path(p)) for p in ['/Applications', str(Path.home() / 'Applications')]):
        raise ValueError('Refusing to build over an installed application')
    required = ['index.html', 'src/core.js', 'src/app.js', 'src/styles.css', 'src/lab.css', 'src/spatial.js', 'src/detective.js', 'src/practice.js', 'src/story.js', 'src/spatial-mouse.js', 'src/spatial-mouse.css', 'content/missions.json', 'content/glossary.json', 'content/mission-stories.json', 'content/practice-stories.json', 'native/App.swift', 'native/ProgressStore.swift']
    for name in required:
        if not (root / name).is_file():
            raise FileNotFoundError(f'Missing required source: {root / name}')
    missions = json.loads((root / 'content/missions.json').read_text())
    glossary = json.loads((root / 'content/glossary.json').read_text())
    if not isinstance(missions, list) or not isinstance(glossary, list):
        raise ValueError('Missions and glossary JSON must contain arrays')
    stories = {}
    for name in ['mission-stories.json', 'practice-stories.json']:
        entries = json.loads((root / 'content' / name).read_text())
        if not isinstance(entries, dict) or any(not isinstance(v, str) for v in entries.values()) or set(entries) & set(stories):
            raise ValueError('Narratives must be unique ID-to-text mappings')
        stories.update(entries)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.morning-build-', dir=output.parent) as temp:
        bundle = Path(temp) / output.name
        contents = bundle / 'Contents'
        binary = contents / 'MacOS/MorningReasoning'
        web = contents / 'Resources/web'
        binary.parent.mkdir(parents=True)
        (web / 'src').mkdir(parents=True)
        (web / 'content').mkdir()
        for name in ['index.html', 'src/core.js', 'src/app.js', 'src/styles.css', 'src/lab.css', 'src/spatial.js', 'src/detective.js', 'src/practice.js', 'src/story.js', 'src/spatial-mouse.js', 'src/spatial-mouse.css']:
            shutil.copy2(root / name, web / name)
        (web / 'content/missions.js').write_text('window.MISSIONS = ' + json.dumps(missions, ensure_ascii=False) + ';\n')
        (web / 'content/glossary.js').write_text('window.GLOSSARY = ' + json.dumps(glossary, ensure_ascii=False) + ';\n')
        (web / 'content/stories.js').write_text('window.STORIES = ' + json.dumps(stories, ensure_ascii=False) + ';\n')
        shutil.copy2(root / 'native/AppIcon.icns', contents / 'Resources/AppIcon.icns')
        plist = dict(CFBundleIconFile='AppIcon.icns', CFBundleName='Morning Reasoning', CFBundleDisplayName='Morning Reasoning', CFBundleExecutable='MorningReasoning', CFBundleIdentifier='com.local.morningreasoning', CFBundlePackageType='APPL', CFBundleShortVersionString='1.4.1', CFBundleVersion='7', LSMinimumSystemVersion='13.0', NSHighResolutionCapable=True, NSPrincipalClass='NSApplication', NSSupportsAutomaticTermination=False)
        (contents / 'Info.plist').write_bytes(plistlib.dumps(plist))
        subprocess.run(['xcrun', 'swiftc', '-O', '-target', 'arm64-apple-macosx13.0', '-framework', 'AppKit', '-framework', 'WebKit', str(root / 'native/ProgressStore.swift'), str(root / 'native/App.swift'), '-o', str(binary)], check=True)
        subprocess.run(['codesign', '--force', '--sign', '-', str(bundle)], check=True)
        subprocess.run(['codesign', '--verify', '--deep', '--strict', str(bundle)], check=True)
        if output.exists():
            shutil.rmtree(output)
        shutil.move(str(bundle), str(output))
    print(output)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project-root', type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    build(args.project_root, args.output or args.project_root / 'dist/Morning Reasoning.app')
