import Foundation
import JavaScriptCore
import Compression

/// What the engine needs from the text field.
protocol SwatiEngineHost: AnyObject {
    func commit(_ text: String)
    func compose(_ text: String)
    func deleteBackward(_ n: Int)
    func enter()
    func textBefore(_ n: Int) -> String
    func stateChanged(_ state: SwatiState)
}

struct SwatiState {
    var mode = "phonetic"
    var candidates: [String] = []
    var selected = 0
    var typed = ""
    var dictionaryReady = false
    var suggest = true
}

/// Runs Swati's JavaScript engine (Avro phonetic, dictionary suggestions, keyboard logic) in JavaScriptCore.
/// It is the same code as the web and Android keyboards: Engine/swati-engine.js is made by build.py.
final class SwatiEngine {
    private let ctx: JSContext
    private var core: JSValue!
    private weak var host: SwatiEngineHost?
    private(set) var layouts: [String: Any] = [:]

    init(host: SwatiEngineHost) {
        self.host = host
        ctx = JSContext()!
        ctx.exceptionHandler = { _, e in NSLog("Swati JS: %@", e?.toString() ?? "?") }

        // localStorage for the words the user picks (Avro remembers them)
        let defaults = UserDefaults.standard
        let getItem: @convention(block) (String) -> Any = { k in defaults.string(forKey: "swk." + k) ?? NSNull() }
        let setItem: @convention(block) (String, String) -> Void = { k, v in defaults.set(v, forKey: "swk." + k) }
        let storage = JSValue(newObjectIn: ctx)!
        storage.setObject(getItem, forKeyedSubscript: "getItem" as NSString)
        storage.setObject(setItem, forKeyedSubscript: "setItem" as NSString)
        ctx.setObject(storage, forKeyedSubscript: "localStorage" as NSString)
        let log: @convention(block) (String) -> Void = { NSLog("Swati: %@", $0) }
        let console = JSValue(newObjectIn: ctx)!
        console.setObject(log, forKeyedSubscript: "log" as NSString)
        console.setObject(log, forKeyedSubscript: "error" as NSString)
        ctx.setObject(console, forKeyedSubscript: "console" as NSString)

        if let url = Bundle(for: SwatiEngine.self).url(forResource: "swati-engine", withExtension: "js"),
           let js = try? String(contentsOf: url, encoding: .utf8) {
            ctx.evaluateScript(js, withSourceURL: url)
        }

        // The host object that keyboard-core.js talks to
        let h = JSValue(newObjectIn: ctx)!
        let commit: @convention(block) (String) -> Void = { [weak self] t in self?.host?.commit(t) }
        let compose: @convention(block) (String) -> Void = { [weak self] t in self?.host?.compose(t) }
        let del: @convention(block) (Int) -> Void = { [weak self] n in self?.host?.deleteBackward(n) }
        let enter: @convention(block) () -> Void = { [weak self] in self?.host?.enter() }
        let before: @convention(block) (Int) -> String = { [weak self] n in self?.host?.textBefore(n) ?? "" }
        let state: @convention(block) (JSValue) -> Void = { [weak self] v in
            guard let d = v.toDictionary() else { return }
            var s = SwatiState()
            s.mode = d["mode"] as? String ?? "phonetic"
            s.candidates = d["cands"] as? [String] ?? []
            s.selected = (d["sel"] as? NSNumber)?.intValue ?? 0
            s.typed = d["typed"] as? String ?? ""
            s.dictionaryReady = d["dictReady"] as? Bool ?? false
            s.suggest = d["suggest"] as? Bool ?? true
            self?.host?.stateChanged(s)
        }
        h.setObject(commit, forKeyedSubscript: "commit" as NSString)
        h.setObject(compose, forKeyedSubscript: "compose" as NSString)
        h.setObject(del, forKeyedSubscript: "del" as NSString)
        h.setObject(enter, forKeyedSubscript: "enter" as NSString)
        h.setObject(before, forKeyedSubscript: "before" as NSString)
        h.setObject(state, forKeyedSubscript: "state" as NSString)

        core = ctx.objectForKeyedSubscript("SwatiKeyboardCore")?.invokeMethod("create", withArguments: [h])
        if let json = ctx.objectForKeyedSubscript("SwatiLayouts")?.invokeMethod("json", withArguments: [])?.toString(),
           let data = json.data(using: .utf8),
           let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
            layouts = obj
        }
    }

    // MARK: keys
    func key(_ s: String) { call("key", s) }
    func space() { call("space") }
    func backspace() { call("backspace") }
    func enter() { call("enter") }
    func pick(_ i: Int) { call("pick", i) }
    func setMode(_ m: String) { call("setMode", m) }
    @discardableResult func nextMode() -> String { core?.invokeMethod("nextMode", withArguments: [])?.toString() ?? "phonetic" }
    func setSuggest(_ on: Bool) { call("setSuggest", on) }
    func reset() { call("reset") }
    func finish() { call("finish") }
    var isComposing: Bool { core?.invokeMethod("isComposing", withArguments: [])?.toBool() ?? false }

    private func call(_ name: String, _ args: Any...) { core?.invokeMethod(name, withArguments: args) }

    /// Loads the 1.6 lakh-word Avro dictionary (gzip in the app bundle).
    func loadDictionary() {
        guard let url = Bundle(for: SwatiEngine.self).url(forResource: "avro-dict.json", withExtension: "gz"),
              let gz = try? Data(contentsOf: url),
              let raw = SwatiEngine.gunzip(gz),
              let text = String(data: raw, encoding: .utf8) else { NSLog("Swati: dictionary not loaded"); return }
        ctx.setObject(text, forKeyedSubscript: "__dict" as NSString)
        ctx.evaluateScript("SwatiSuggest.setDictionary(JSON.parse(__dict)); __dict = null;")
        call("dictionaryLoaded")
    }

    /// gzip → bytes, using Apple's Compression framework (raw DEFLATE after the gzip header).
    static func gunzip(_ data: Data) -> Data? {
        let b = [UInt8](data)
        guard b.count > 18, b[0] == 0x1f, b[1] == 0x8b, b[2] == 8 else { return nil }
        let flags = b[3]
        var p = 10
        if flags & 4 != 0 { p += 2 + Int(b[p]) + Int(b[p + 1]) << 8 }           // FEXTRA
        if flags & 8 != 0 { while p < b.count && b[p] != 0 { p += 1 }; p += 1 } // FNAME
        if flags & 16 != 0 { while p < b.count && b[p] != 0 { p += 1 }; p += 1 } // FCOMMENT
        if flags & 2 != 0 { p += 2 }                                              // FHCRC
        let n = b.count
        let size = Int(b[n - 4]) | Int(b[n - 3]) << 8 | Int(b[n - 2]) << 16 | Int(b[n - 1]) << 24
        var out = Data(count: size)
        let written = out.withUnsafeMutableBytes { dst -> Int in
            b.withUnsafeBufferPointer { src -> Int in
                compression_decode_buffer(dst.bindMemory(to: UInt8.self).baseAddress!, size,
                                          src.baseAddress! + p, n - p - 8, nil, COMPRESSION_ZLIB)
            }
        }
        return written == size ? out : nil
    }
}
