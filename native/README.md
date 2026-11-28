# Morning Reasoning native host

Build from the project root:

```sh
python3 scripts/build_mac.py
```

Produces `dist/Morning Reasoning.app`, an arm64 macOS 13+ Cocoa application with an ad hoc signature. Requires Apple's command line tools, Python 3.9+, AppKit and WebKit. No runtime server, package installation, cloud or publishing is involved. The script refuses installed application directories and does not launch the result. Existing output at the chosen build path is replaced only after the new bundle successfully compiles and signs.

The build reads both `content/missions.json` and `content/glossary.json`, and emits `window.MISSIONS` and `window.GLOSSARY` JavaScript files inside the bundle. The source HTML must reference these scripts rather than fetch JSON.

## Bridge

Document-start globals are `NATIVE_HOST = true`, `NATIVE_STATE = object | null`, and `NATIVE_LOAD_ERROR = string | null`. The native host accepts main-frame bundled file messages only:

```js
window.webkit.messageHandlers.host.postMessage({action:'save', state});
window.webkit.messageHandlers.host.postMessage({action:'export', state});
window.webkit.messageHandlers.host.postMessage({action:'import'});
```

Frontend handlers:

- `window.onNativeStatus({ok, message, action})`
- `window.onNativeImport(rawJSONString)`

The frontend validates the application schema and confirms imports. Native import never modifies learner progress. Save atomically writes and byte-verifies `~/Library/Application Support/Morning Reasoning/progress.json`. Invalid JSON or non-object data sets `NATIVE_LOAD_ERROR`, and its original bytes are copied to a verified `progress.corrupt-<UUID>.json` before a fresh write is permitted. Native limits state and import/export data to 1 MiB. Syntactically valid objects still require frontend schema validation.

Remote navigation, popups and HTTP/WebSocket/FTP subresources are blocked. This is an offline bundled-content boundary, not an App Sandbox security claim. No remote permissions or remote content are required. WebKit's data store is nonpersistent; learner progress belongs in the native progress file.

## Verification

```sh
python3 tests/native_test.py
"dist/Morning Reasoning.app/Contents/MacOS/MorningReasoning" --smoke-test /absolute/path/to/receipt.json
```

Smoke mode loads the actual frontend from the invoked bundle, checks its document title, mission count, heading, native bootstrap and `MR.freshState`, sends a fresh state through the real native save bridge, verifies the JSON disk roundtrip, writes a JSON receipt and exits. Its storage is always a unique `native-smoke-<UUID>` directory beside the receipt, never learner Application Support. It writes a failure receipt for load, frontend, save and timeout failures. The receipt and isolated storage remain for inspection.

`tests/native_test.py` uses only disposable scratch fixtures and creates an explicitly labeled fixture frontend. Those tests prove host build/sign/load/save plumbing, not the real educational UI. Parent integration should run smoke on the final bundle and verify real UI and import/export dialogs. The suite also proves atomic roundtrip, corrupt-byte preservation and oversize rejection.

The host has Quit, standard Edit shortcuts, View zoom, a 1180 by 820 initial window, an 860 by 620 minimum and reopen activation. Closing the last window keeps the application running; Command-Q terminates it. Signature is local ad hoc only, with no notarization or distributable installer.
