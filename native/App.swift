import AppKit
import WebKit
import UniformTypeIdentifiers

@main
struct MorningReasoning {
    static func main() {
        let app = NSApplication.shared
        let delegate = AppDelegate()
        app.delegate = delegate
        app.setActivationPolicy(.regular)
        withExtendedLifetime(delegate) { app.run() }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var webView: WKWebView!
    var webRoot: URL!
    var store: ProgressStore!
    var smokeReceipt: URL?
    var smokeStarted = false
    var smokeSaved = false
    var smokePractice = false
    var smokeExpectedState: [String: Any]?
    var evidence: [String: Any] = [:]

    func applicationDidFinishLaunching(_ notification: Notification) {
        let args = CommandLine.arguments
        if let i = args.firstIndex(of: "--smoke-test"), i + 1 < args.count {
            smokeReceipt = URL(fileURLWithPath: args[i + 1]).standardizedFileURL
        }
        smokePractice = smokeReceipt != nil && (args.contains("--smoke-practice") || args.contains("--smoke-recovery"))
        let directory: URL
        if let receipt = smokeReceipt {
            let parent = receipt.deletingLastPathComponent().resolvingSymlinksInPath()
            if let i = args.firstIndex(of: "--smoke-storage"), i + 1 < args.count {
                let candidate = URL(fileURLWithPath: args[i + 1]).standardizedFileURL.resolvingSymlinksInPath()
                guard candidate.deletingLastPathComponent() == parent, candidate.lastPathComponent.hasPrefix("native-smoke-") else { fatal("Smoke storage must be an isolated native-smoke directory beside its receipt."); return }
                directory = candidate
            } else {
                directory = parent.appendingPathComponent("native-smoke-\(UUID().uuidString)", isDirectory: true)
            }
        } else {
            directory = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Morning Reasoning", isDirectory: true)
        }
        store = ProgressStore(directory: directory)
        let state = store.load()
        evidence["initialState"] = state ?? NSNull()
        evidence["storagePath"] = store.file.path
        guard let root = Bundle.main.resourceURL?.appendingPathComponent("web", isDirectory: true), FileManager.default.fileExists(atPath: root.appendingPathComponent("index.html").path) else {
            fatal("Bundled web/index.html is missing."); return
        }
        webRoot = root.standardizedFileURL.resolvingSymlinksInPath()
        let controller = WKUserContentController()
        controller.add(self, name: "host")
        let bootstrap = "window.NATIVE_HOST=true;window.NATIVE_STATE=\(json(state));window.NATIVE_LOAD_ERROR=\(json(store.loadError));" + "window.addEventListener('error',e=>window.webkit.messageHandlers.host.postMessage({action:'log',message:String(e.message)}));window.addEventListener('unhandledrejection',e=>window.webkit.messageHandlers.host.postMessage({action:'log',message:String(e.reason)}));"
        controller.addUserScript(WKUserScript(source: bootstrap, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        let config = WKWebViewConfiguration()
        config.userContentController = controller
        config.websiteDataStore = .nonPersistent()
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        webView = WKWebView(frame: .zero, configuration: config)
        webView.customUserAgent = "MorningReasoning/1.4.1 Offline"
        webView.navigationDelegate = self
        webView.uiDelegate = self
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1180, height: 820), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Morning Reasoning"
        window.minSize = NSSize(width: 860, height: 620)
        window.contentView = webView
        window.isReleasedWhenClosed = false
        window.center()
        makeMenu()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        // Content rules block network subresources as well as top-level navigation.
        let rules = """
        [{"trigger":{"url-filter":"^http"},"action":{"type":"block"}},{"trigger":{"url-filter":"^ws"},"action":{"type":"block"}},{"trigger":{"url-filter":"^ftp"},"action":{"type":"block"}}]
        """
        WKContentRuleListStore.default().compileContentRuleList(forIdentifier: "MorningReasoningOffline-v1", encodedContentRuleList: rules) { list, error in
            guard let list = list, error == nil else { self.fatal("Could not activate offline protection: \(error?.localizedDescription ?? "unknown error")"); return }
            controller.add(list)
            self.webView.loadFileURL(self.webRoot.appendingPathComponent("index.html"), allowingReadAccessTo: self.webRoot)
        }
        if smokeReceipt != nil {
            DispatchQueue.main.asyncAfter(deadline: .now() + 30) { self.finishSmoke(false, "Timed out waiting for bundled frontend and persistence bridge.") }
        }
    }

    func json(_ value: Any?) -> String {
        guard let value = value, let data = try? JSONSerialization.data(withJSONObject: value, options: [.fragmentsAllowed, .sortedKeys]), let text = String(data: data, encoding: .utf8) else { return "null" }
        return text.replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
    }

    func isLocal(_ url: URL?) -> Bool {
        guard let url = url, url.isFileURL, let root = webRoot else { return false }
        return url.standardizedFileURL.resolvingSymlinksInPath().path.hasPrefix(root.path + "/")
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(isLocal(navigationAction.request.url) && navigationAction.targetFrame?.isMainFrame == true ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { nil }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { fatal("Page load failed: \(error.localizedDescription)") }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { fatal("Page load failed: \(error.localizedDescription)") }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { fatal("The application web process stopped. Quit and reopen Morning Reasoning.") }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, isLocal(message.frameInfo.request.url), let body = message.body as? [String: Any], let action = body["action"] as? String else { return }
        guard let encoded = try? JSONSerialization.data(withJSONObject: body), encoded.count <= ProgressStore.maxBytes + 1024 else { status(false, "Request exceeds 1 MB.", "save"); return }
        if action == "log" {
            let text = String(String(describing: body["message"] ?? "JavaScript error").prefix(2000))
            NSLog("Morning Reasoning frontend error: %@", text)
            if smokeReceipt != nil { finishSmoke(false, "Frontend error: \(text)") }
            return
        }
        do {
            switch action {
            case "recover":
                guard let state = body["state"] as? [String: Any] else { throw store.failure("Recovery requires validated progress.") }
                try store.save(state, preserveOriginal: true)
                status(true, "Progress is ready. The previous file was preserved in a backup.", action)
                if smokeStarted { smokeSaved = true; smokeExpectedState = state }
                if smokeReceipt != nil && CommandLine.arguments.contains("--smoke-recovery") {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                        self.webView.evaluateJavaScript("window.webkit.messageHandlers.host.postMessage({action:'smoke-recovery-complete',info:{recoverySmoke:!document.querySelector('.recovery-screen')&&!!document.querySelector('[data-action=start]')}})") { _, error in
                            if let error = error { self.finishSmoke(false, "Recovery UI check failed: \(error.localizedDescription)") }
                        }
                    }
                }
            case "smoke-recovery-complete":
                guard smokeReceipt != nil, CommandLine.arguments.contains("--smoke-recovery"), let info = body["info"] as? [String:Any], info["recoverySmoke"] as? Bool == true, let expected = smokeExpectedState else { finishSmoke(false, "Recovery did not unlock after verified save."); return }
                evidence.merge(info) { _, new in new }
                verifySmokeSave(expected)
            case "save":
                guard let state = body["state"] as? [String: Any] else { throw store.failure("Save requires a JSON object.") }
                try store.save(state)
                status(true, "Progress saved and verified on this Mac.", action)
                if smokeStarted {
                    smokeSaved = true
                    smokeExpectedState = state
                    if !smokePractice { verifySmokeSave(state) }
                }
            case "smoke-mouse-drag":
                guard smokeReceipt != nil, smokePractice, CommandLine.arguments.contains("--smoke-mouse"), let x = body["x"] as? Double, let y = body["y"] as? Double else { return }
                let dx = body["dx"] as? Double ?? 45, dy = body["dy"] as? Double ?? 25
                // Test-only AppKit events travel through WebKit's real pointer handling.
                for step in 0...9 {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.05 * Double(step + 1)) {
                        let t = min(Double(step), 8) / 8
                        let point = NSPoint(x: x + dx * t, y: y + dy * t)
                        let local = NSPoint(x: point.x, y: self.webView.isFlipped ? point.y : self.webView.bounds.height - point.y)
                        let location = self.webView.convert(local, to: nil)
                        let type: NSEvent.EventType = step == 0 ? .leftMouseDown : step == 9 ? .leftMouseUp : .leftMouseDragged
                        if let event = NSEvent.mouseEvent(with: type, location: location, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: self.window.windowNumber, context: nil, eventNumber: step, clickCount: 1, pressure: step == 9 ? 0 : 1) { NSApp.sendEvent(event) }
                    }
                }
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                    self.webView.evaluateJavaScript("(()=>{const e=window.__mouseEvidence;window.webkit.messageHandlers.host.postMessage({action:'smoke-lab-complete',info:{practiceSmoke:true,sliderSmoke:window.__sliderSmoke===true,mouseSmoke:e.down>0&&e.moves>0&&e.up>0,pointerDown:e.down,pointerMoves:e.moves,pointerUp:e.up}});})()") { _, error in
                        if let error = error { self.finishSmoke(false, "Mouse evidence failed: \(error.localizedDescription)") }
                    }
                }
            case "smoke-lab-complete":
                guard smokeReceipt != nil, smokePractice, let info = body["info"] as? [String: Any], info["practiceSmoke"] as? Bool == true, let expected = smokeExpectedState, expected["practice"] != nil else { return }
                evidence.merge(info) { _, new in new }
                verifySmokeSave(expected)
            case "export":
                guard let state = body["state"] as? [String: Any] else { throw store.failure("Export requires a JSON object.") }
                let data = try JSONSerialization.data(withJSONObject: state, options: [.prettyPrinted, .sortedKeys])
                guard data.count <= ProgressStore.maxBytes else { throw store.failure("Export exceeds 1 MB.") }
                let panel = NSSavePanel()
                panel.allowedContentTypes = [.json]
                panel.nameFieldStringValue = "morning-reasoning-progress.json"
                panel.canCreateDirectories = true
                panel.beginSheetModal(for: window) { response in
                    guard response == .OK, let url = panel.url else { self.status(false, "Export cancelled.", action); return }
                    do {
                        try data.write(to: url, options: .atomic)
                        guard try Data(contentsOf: url) == data else { throw self.store.failure("Export verification failed.") }
                        self.status(true, "Progress exported and verified.", action)
                    } catch { self.status(false, error.localizedDescription, action) }
                }
            case "import":
                let panel = NSOpenPanel()
                panel.allowedContentTypes = [.json]
                panel.allowsMultipleSelection = false
                panel.canChooseDirectories = false
                panel.canChooseFiles = true
                panel.beginSheetModal(for: window) { response in
                    guard response == .OK, let url = panel.url else { self.status(false, "Import cancelled.", action); return }
                    do {
                        let size = try url.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
                        guard size <= ProgressStore.maxBytes else { throw self.store.failure("Import exceeds 1 MB.") }
                        let data = try Data(contentsOf: url)
                        guard data.count <= ProgressStore.maxBytes, let raw = String(data: data, encoding: .utf8) else { throw self.store.failure("Import must be UTF-8 JSON, at most 1 MB.") }
                        self.webView.evaluateJavaScript("if(typeof window.onNativeImport==='function'){window.onNativeImport(\(self.json(raw)));}else{throw new Error('Import handler is unavailable');}") { accepted, error in
                            if let error = error { self.status(false, error.localizedDescription, action) }
                            else if accepted as? Bool == true { self.status(true, "File read. Review and confirm in the app before replacing progress.", action) }
                        }
                    } catch { self.status(false, error.localizedDescription, action) }
                }
            default: status(false, "Unsupported native action.", action)
            }
        } catch { status(false, error.localizedDescription, action) }
    }

    func status(_ ok: Bool, _ message: String, _ action: String) {
        if !ok { NSLog("Morning Reasoning %@: %@", action, message) }
        webView.evaluateJavaScript("if(typeof window.onNativeStatus==='function'){window.onNativeStatus(\(json(["ok": ok, "message": message, "action": action])));}else if(!\(ok ? "true" : "false")){document.body.insertAdjacentText('afterbegin',\(json(message)));}")
        if !ok && smokeReceipt != nil { finishSmoke(false, message) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard smokeReceipt != nil, !smokeStarted else { return }
        smokeStarted = true
        if CommandLine.arguments.contains("--smoke-recovery") {
            webView.evaluateJavaScript("(()=>{if(!document.querySelector('.recovery-screen')||document.querySelector('[data-action=start]'))throw Error('Corrupt load did not gate lessons');document.querySelector('[data-action=recover-fresh]').click();})()") { _, error in
                if let error = error { self.finishSmoke(false, "Recovery gate failed: \(error.localizedDescription)") }
            }
            return
        }
        if smokePractice {
            let sliderIndex = CommandLine.arguments.firstIndex(of: "--smoke-slider")
            let sliderAxis = sliderIndex != nil && sliderIndex! + 1 < CommandLine.arguments.count ? CommandLine.arguments[sliderIndex! + 1] : ""
            let labScript = """
            (()=>{
              const click=s=>{const el=document.querySelector(s);if(!el||el.disabled)throw Error('Smoke control unavailable: '+s);el.click();};
              click('[data-action="practice"]');
              if(\(CommandLine.arguments.contains("--smoke-resume") ? "true" : "false")){
                click('[data-action="practice-start"][data-track="spatial"]');
                if(!document.querySelector('.spatial-lab'))throw Error('Spatial did not start');
                click('[data-action="practice-menu"]');click('[data-action="practice-start"][data-track="detective"]');
                const chosen=document.querySelector('[data-action="practice-choose"][data-value="tray"]');
                if(chosen?.getAttribute('aria-pressed')!=='true')throw Error('Detective answer was not restored');
                window.webkit.messageHandlers.host.postMessage({action:'smoke-lab-complete',info:{practiceSmoke:true,resumeSmoke:true}});return;
              }
              if(document.querySelector('[data-action="practice-start"][data-track="spatial"]'))click('[data-action="practice-start"][data-track="spatial"]');
              let mode;
              if(\(CommandLine.arguments.contains("--smoke-mouse") ? "true" : "false")){
                click(\(CommandLine.arguments.contains("--smoke-orbit") ? "\"[data-action='practice-spatial-mode'][data-value='orbit']\"" : "\"[data-action='practice-spatial-mode'][data-value='move']\""));
                const axis=\(json(sliderAxis));
                const slider=['x','y','z'].includes(axis)?document.querySelector('input[data-spatial-slider="piece"][data-axis="'+axis+'"]'):null;
                if(axis&&!slider)throw Error('Axis slider not available');
                const svg=slider||document.querySelector('.spatial-workbench figure:nth-child(2) svg');
                svg.scrollIntoView({block:'center'});
                window.__mouseEvidence={down:0,moves:0,up:0};
                document.addEventListener('pointerdown',()=>window.__mouseEvidence.down++);
                document.addEventListener('pointermove',()=>window.__mouseEvidence.moves++);
                document.addEventListener('pointerup',()=>window.__mouseEvidence.up++);
                const rect=svg.getBoundingClientRect();
                if(slider){
                  window.__sliderSmoke=true;
                  const span=Number(slider.max)-Number(slider.min),x=rect.x+8+(Number(slider.value)-Number(slider.min))/span*(rect.width-16);
                  window.webkit.messageHandlers.host.postMessage({action:'smoke-mouse-drag',x,y:rect.y+rect.height/2,dx:90/span*(rect.width-16),dy:0});
                }else window.webkit.messageHandlers.host.postMessage({action:'smoke-mouse-drag',x:rect.x+rect.width/2,y:rect.y+rect.height*.4});return;
              }
              if(document.querySelector('.spatial-assembly')){
                mode='assembly';click('[data-action="practice-spatial-move"][data-axis="x"][data-step="1"]');
                if(document.querySelectorAll('.spatial-workbench svg').length!==2)throw Error('Assembly models missing');
              }else{
                mode='choice';click('[data-action="practice-spatial-choose"][data-value="triangle"]');click('[data-action="practice-check"]');
                if(!document.querySelector('.practice-feedback'))throw Error('Practice result missing');
              }
              window.webkit.messageHandlers.host.postMessage({action:'smoke-lab-complete',info:{practiceSmoke:true,labMode:mode,labTitle:document.querySelector('#question-title').textContent,labStory:document.querySelector('.question-story')?.textContent||'',labSVGCount:document.querySelectorAll('.spatial-lab svg').length}});
            })()
            """
            webView.evaluateJavaScript(labScript) { _, error in
                if let error = error { self.finishSmoke(false, "Practice smoke failed: \(error.localizedDescription)") }
            }
            return
        }
        let script = """
        (()=>{const info={title:document.title,missionCount:Array.isArray(window.MISSIONS)?window.MISSIONS.length:0,header:(document.querySelector('h1')||document.querySelector('header'))?.textContent.trim()||'',nativeHost:window.NATIVE_HOST===true,primaryAction:document.querySelector('button[data-action="start"]')?.textContent||'',hasFreshState:typeof window.MR?.freshState==='function'};return info;})()
        """
        webView.evaluateJavaScript(script) { result, error in
            guard error == nil, let info = result as? [String: Any] else { self.finishSmoke(false, "Could not inspect frontend: \(error?.localizedDescription ?? "no result")"); return }
            self.evidence.merge(info) { _, new in new }
            guard (info["title"] as? String)?.contains("Morning Reasoning") == true, (info["missionCount"] as? Int ?? 0) > 0, !(info["header"] as? String ?? "").isEmpty, info["nativeHost"] as? Bool == true, info["hasFreshState"] as? Bool == true else { self.finishSmoke(false, "Bundled frontend inspection failed."); return }
            self.webView.evaluateJavaScript("window.webkit.messageHandlers.host.postMessage({action:'save',state:window.MR.freshState()});") { _, error in
                if let error = error { self.finishSmoke(false, "Save bridge invocation failed: \(error.localizedDescription)") }
            }
        }
    }

    func verifySmokeSave(_ expected: [String: Any]) {
        guard smokeSaved else { return }
        do {
            let disk = try Data(contentsOf: store.file)
            let loaded = try JSONSerialization.jsonObject(with: disk) as? [String: Any]
            let equal = json(loaded) == json(expected)
            evidence["roundtrip"] = equal
            evidence["savedState"] = loaded
            finishSmoke(equal, equal ? "Bundled frontend and native save roundtrip passed." : "Saved state did not roundtrip.")
        } catch { finishSmoke(false, error.localizedDescription) }
    }

    func finishSmoke(_ ok: Bool, _ message: String) {
        guard let receipt = smokeReceipt else { return }
        smokeReceipt = nil
        evidence["ok"] = ok
        evidence["message"] = message
        evidence["bundlePath"] = Bundle.main.bundlePath
        func writeReceipt(_ passed: Bool) {
            do {
                try FileManager.default.createDirectory(at: receipt.deletingLastPathComponent(), withIntermediateDirectories: true)
                let data = try JSONSerialization.data(withJSONObject: evidence, options: [.prettyPrinted, .sortedKeys])
                try data.write(to: receipt, options: .atomic)
                NSLog("Morning Reasoning smoke receipt: %@", receipt.path)
            } catch { NSLog("Could not write smoke receipt: %@", error.localizedDescription); exit(2) }
            exit(passed ? 0 : 1)
        }
        if ok {
            webView.takeSnapshot(with: nil) { image, error in
                do {
                    guard let tiff = image?.tiffRepresentation, let png = NSBitmapImageRep(data: tiff)?.representation(using: .png, properties: [:]) else { throw self.store.failure("Native screenshot failed: \(error?.localizedDescription ?? "no image")") }
                    let screenshot = receipt.deletingPathExtension().appendingPathExtension("png")
                    try FileManager.default.createDirectory(at: receipt.deletingLastPathComponent(), withIntermediateDirectories: true)
                    try png.write(to: screenshot, options: .atomic)
                    self.evidence["screenshot"] = screenshot.path
                    writeReceipt(true)
                } catch {
                    self.evidence["ok"] = false
                    self.evidence["message"] = error.localizedDescription
                    writeReceipt(false)
                }
            }
        } else { writeReceipt(false) }
    }

    func fatal(_ message: String) {
        NSLog("Morning Reasoning: %@", message)
        if smokeReceipt != nil { finishSmoke(false, message); return }
        let alert = NSAlert()
        alert.messageText = "Morning Reasoning"
        alert.informativeText = message
        alert.runModal()
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool { window?.makeKeyAndOrderFront(nil); return true }
    @objc func zoomIn() { webView.pageZoom = min(1.8, webView.pageZoom + 0.1) }
    @objc func zoomOut() { webView.pageZoom = max(0.7, webView.pageZoom - 0.1) }
    @objc func zoomReset() { webView.pageZoom = 1 }

    func makeMenu() {
        let bar = NSMenu()
        let appItem = NSMenuItem()
        let appMenu = NSMenu()
        appMenu.addItem(withTitle: "Quit Morning Reasoning", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        appItem.submenu = appMenu
        bar.addItem(appItem)
        let editItem = NSMenuItem()
        editItem.title = "Edit"
        let edit = NSMenu(title: "Edit")
        for (name, action, key) in [("Undo", "undo:", "z"), ("Cut", "cut:", "x"), ("Copy", "copy:", "c"), ("Paste", "paste:", "v"), ("Select All", "selectAll:", "a")] { edit.addItem(withTitle: name, action: Selector(action), keyEquivalent: key) }
        editItem.submenu = edit
        bar.addItem(editItem)
        let viewItem = NSMenuItem()
        viewItem.title = "View"
        let view = NSMenu(title: "View")
        for (title, selector, key) in [("Zoom In", #selector(zoomIn), "="), ("Zoom Out", #selector(zoomOut), "-"), ("Actual Size", #selector(zoomReset), "0")] {
            let item = view.addItem(withTitle: title, action: selector, keyEquivalent: key)
            item.target = self
        }
        viewItem.submenu = view
        bar.addItem(viewItem)
        NSApp.mainMenu = bar
    }
}
