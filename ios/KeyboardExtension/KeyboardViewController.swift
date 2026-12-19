import UIKit

/// Swati Bangla keyboard for iPhone and iPad.
/// Keys are drawn here with UIKit; what each key does comes from Swati's shared JavaScript engine (SwatiEngine).
final class KeyboardViewController: UIInputViewController, SwatiEngineHost {

    private var engine: SwatiEngine!
    private var state = SwatiState()
    private var level = 0          // 0 letters, 1 symbols, 2 more symbols
    private var shift = 0          // 0 off, 1 one letter, 2 caps lock
    private var lastShiftTap = Date.distantPast
    private var marked = ""        // phonetic word shown as marked (underlined) text
    private var ownEdit = false    // true while we change the text ourselves
    private var drawnLayer = ""

    private let bar = UIView()
    private let keysView = UIView()
    private var heightConstraint: NSLayoutConstraint?
    private var repeatTimer: Timer?

    private let barHeight: CGFloat = 44
    private var keyHeight: CGFloat { UIDevice.current.userInterfaceIdiom == .pad ? 54 : 44 }
    private let rowGap: CGFloat = 8
    private let keyGap: CGFloat = 5

    // MARK: life cycle
    override func loadView() {
        // An input view that allows the standard key click sound (works without Full Access)
        let v = SwatiInputView(frame: UIScreen.main.bounds, inputViewStyle: .keyboard)
        v.allowsSelfSizing = true
        inputView = v
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        engine = SwatiEngine(host: self)
        if let m = UserDefaults.standard.string(forKey: "swk.mode") { engine.setMode(m) }
        if UserDefaults.standard.string(forKey: "swk.suggest") == "0" { engine.setSuggest(false) }

        bar.translatesAutoresizingMaskIntoConstraints = false
        keysView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bar)
        view.addSubview(keysView)
        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: view.topAnchor),
            bar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            bar.heightAnchor.constraint(equalToConstant: barHeight),
            keysView.topAnchor.constraint(equalTo: bar.bottomAnchor),
            keysView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            keysView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            keysView.bottomAnchor.constraint(equalTo: view.bottomAnchor)
        ])
        let total = barHeight + 5 * (keyHeight + rowGap) + 6
        let hc = view.heightAnchor.constraint(equalToConstant: total)
        hc.priority = UILayoutPriority(999)
        hc.isActive = true
        heightConstraint = hc

        // Load the dictionary just after the keyboard appears, so it opens fast
        DispatchQueue.main.async { [weak self] in self?.engine.loadDictionary() }
    }

    override func viewWillLayoutSubviews() {
        super.viewWillLayoutSubviews()
        drawKeysIfNeeded(force: false)
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        layoutKeys()
    }

    override func textWillChange(_ textInput: UITextInput?) {}

    override func textDidChange(_ textInput: UITextInput?) {
        // The text or cursor changed outside the keyboard (user tapped elsewhere, app changed it)
        if !ownEdit && (engine.isComposing || !state.candidates.isEmpty) {
            if !marked.isEmpty { textDocumentProxy.unmarkText(); marked = "" }
            engine.reset()
        }
        drawKeysIfNeeded(force: true)   // return key label and light/dark may have changed
    }

    // MARK: SwatiEngineHost
    func commit(_ text: String) {
        edit {
            if !marked.isEmpty {
                textDocumentProxy.setMarkedText(text, selectedRange: NSRange(location: (text as NSString).length, length: 0))
                textDocumentProxy.unmarkText()
                marked = ""
            } else {
                textDocumentProxy.insertText(text)
            }
        }
    }

    func compose(_ text: String) {
        edit {
            if text.isEmpty {
                if !marked.isEmpty {
                    textDocumentProxy.setMarkedText("", selectedRange: NSRange(location: 0, length: 0))
                    textDocumentProxy.unmarkText()
                }
                marked = ""
            } else {
                textDocumentProxy.setMarkedText(text, selectedRange: NSRange(location: (text as NSString).length, length: 0))
                marked = text
            }
        }
    }

    /// Delete n UTF-16 units before the cursor. iOS deletes whole characters, so check the text as we go.
    func deleteBackward(_ n: Int) {
        edit {
            guard n > 1, let before = textDocumentProxy.documentContextBeforeInput else {
                textDocumentProxy.deleteBackward(); return
            }
            let target = max(0, (before as NSString).length - n)
            var guardCount = 0
            while ((textDocumentProxy.documentContextBeforeInput ?? "") as NSString).length > target && guardCount < n {
                textDocumentProxy.deleteBackward()
                guardCount += 1
            }
        }
    }

    func enter() { edit { textDocumentProxy.insertText("\n") } }

    func textBefore(_ n: Int) -> String {
        guard let b = textDocumentProxy.documentContextBeforeInput else { return "" }
        let ns = b as NSString
        return ns.substring(from: max(0, ns.length - n))
    }

    func stateChanged(_ s: SwatiState) {
        let modeChanged = s.mode != state.mode
        state = s
        if modeChanged { level = 0; shift = 0 }
        drawBar()
        if modeChanged { drawKeysIfNeeded(force: true) }
    }

    private func edit(_ block: () -> Void) {
        ownEdit = true
        block()
        DispatchQueue.main.async { [weak self] in self?.ownEdit = false }
    }

    // MARK: colours
    private var dark: Bool {
        textDocumentProxy.keyboardAppearance == .dark || traitCollection.userInterfaceStyle == .dark
    }
    private var cBg: UIColor { dark ? UIColor(white: 0.12, alpha: 1) : UIColor(red: 0.82, green: 0.83, blue: 0.86, alpha: 1) }
    private var cKey: UIColor { dark ? UIColor(white: 0.28, alpha: 1) : .white }
    private var cFn: UIColor { dark ? UIColor(white: 0.18, alpha: 1) : UIColor(red: 0.68, green: 0.70, blue: 0.75, alpha: 1) }
    private var cText: UIColor { dark ? UIColor(white: 0.95, alpha: 1) : .black }
    private var cSub: UIColor { dark ? UIColor(white: 0.72, alpha: 1) : UIColor(white: 0.30, alpha: 1) }
    private var cAccent: UIColor { dark ? UIColor(red: 0.12, green: 0.64, blue: 0.50, alpha: 1) : UIColor(red: 0.04, green: 0.48, blue: 0.37, alpha: 1) }
    private var cPress: UIColor { dark ? UIColor(white: 0.40, alpha: 1) : UIColor(red: 0.77, green: 0.78, blue: 0.82, alpha: 1) }

    private func banglaFont(_ size: CGFloat, bold: Bool = false) -> UIFont {
        // Kohinoor Bangla ships with iOS; fall back to the system font
        UIFont(name: bold ? "KohinoorBangla-Semibold" : "KohinoorBangla-Regular", size: size) ?? .systemFont(ofSize: size, weight: bold ? .semibold : .regular)
    }

    // MARK: suggestion bar / toolbar
    private func drawBar() {
        bar.subviews.forEach { $0.removeFromSuperview() }
        bar.backgroundColor = cBg

        if !state.candidates.isEmpty {
            let scroll = UIScrollView(frame: bar.bounds)
            scroll.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            scroll.showsHorizontalScrollIndicator = false
            var x: CGFloat = 4
            for (i, w) in state.candidates.enumerated() {
                let b = UIButton(type: .custom)
                b.setTitle(w.replacingOccurrences(of: "\n", with: "↵"), for: .normal)
                b.titleLabel?.font = banglaFont(20, bold: i == state.selected)
                b.setTitleColor(i == state.selected ? cAccent : cText, for: .normal)
                b.contentEdgeInsets = UIEdgeInsets(top: 0, left: 14, bottom: 0, right: 14)
                b.sizeToFit()
                b.frame = CGRect(x: x, y: 0, width: max(b.frame.width, 44), height: barHeight)
                b.tag = i
                b.addTarget(self, action: #selector(candidateTapped(_:)), for: .touchUpInside)
                scroll.addSubview(b)
                x += b.frame.width
                let sep = UIView(frame: CGRect(x: x, y: 10, width: 1 / UIScreen.main.scale, height: barHeight - 20))
                sep.backgroundColor = cSub.withAlphaComponent(0.4)
                scroll.addSubview(sep)
            }
            scroll.contentSize = CGSize(width: x + 4, height: barHeight)
            bar.addSubview(scroll)
            return
        }

        let stack = UIStackView(frame: bar.bounds.insetBy(dx: 8, dy: 5))
        stack.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        stack.axis = .horizontal
        stack.spacing = 8
        stack.alignment = .center

        let modes = state.mode
        let names = ["phonetic": "অ ফোনেটিক", "bangla": "ক বাংলা", "english": "A English"]
        let mode = pill(names[modes] ?? modes, filled: true)
        mode.addTarget(self, action: #selector(modeTapped), for: .touchUpInside)
        stack.addArrangedSubview(mode)

        let sg = pill(state.suggest ? "💡 পরামর্শ চালু" : "পরামর্শ বন্ধ", filled: false)
        sg.setTitleColor(state.suggest ? cAccent : cSub, for: .normal)
        sg.addTarget(self, action: #selector(suggestTapped), for: .touchUpInside)
        stack.addArrangedSubview(sg)

        stack.addArrangedSubview(UIView())   // spacer
        if !state.dictionaryReady {
            let l = UILabel(); l.text = "অভিধান লোড হচ্ছে…"; l.font = banglaFont(12); l.textColor = cSub
            stack.addArrangedSubview(l)
        }
        bar.addSubview(stack)
    }

    private func pill(_ title: String, filled: Bool) -> UIButton {
        let b = UIButton(type: .custom)
        b.setTitle(title, for: .normal)
        b.titleLabel?.font = banglaFont(15)
        b.setTitleColor(cText, for: .normal)
        b.contentEdgeInsets = UIEdgeInsets(top: 6, left: 12, bottom: 6, right: 12)
        b.layer.cornerRadius = 16
        if filled { b.backgroundColor = cKey }
        return b
    }

    @objc private func candidateTapped(_ b: UIButton) { UIDevice.current.playInputClick(); engine.pick(b.tag) }
    @objc private func modeTapped() { nextMode() }
    @objc private func suggestTapped() {
        engine.setSuggest(!state.suggest)
        UserDefaults.standard.set(state.suggest ? "1" : "0", forKey: "swk.suggest")
    }
    private func nextMode() {
        let m = engine.nextMode()
        UserDefaults.standard.set(m, forKey: "swk.mode")
    }

    // MARK: keys
    private struct Key { let type: String; let text: String; let label: String; let width: CGFloat; let small: Bool }

    private func layerName() -> String {
        let modes = engine.layouts["modes"] as? [String: Any]
        let mode = modes?[state.mode] as? [String: Any]
        let names = mode?["layers"] as? [String] ?? ["qwerty", "qwertyShift", "symbols", "symbols2"]
        if level == 0 { return names[shift > 0 ? 1 : 0] }
        return names[level == 1 ? 2 : 3]
    }

    private func rows(_ name: String) -> [[Key]] {
        let layers = engine.layouts["layers"] as? [String: Any]
        let raw = layers?[name] as? [[[String: Any]]] ?? []
        return raw.map { row in row.compactMap { k in
            let t = k["t"] as? String ?? ""
            if t == "globe" && !needsInputModeSwitchKey { return nil }
            var w = CGFloat((k["w"] as? NSNumber)?.doubleValue ?? 1)
            if t == "space" && !needsInputModeSwitchKey { w += 1 }
            return Key(type: t, text: k["s"] as? String ?? "", label: k["l"] as? String ?? (k["s"] as? String ?? ""),
                       width: w, small: k["small"] as? Bool ?? false)
        } }
    }

    private var keyButtons: [[(KeyButton, Key)]] = []

    private func drawKeysIfNeeded(force: Bool) {
        let name = layerName() + "|\(shift)|\(dark)|\(textDocumentProxy.returnKeyType?.rawValue ?? 0)|\(needsInputModeSwitchKey)"
        if !force && name == drawnLayer && !keyButtons.isEmpty { return }
        drawnLayer = name
        view.backgroundColor = cBg
        keysView.subviews.forEach { $0.removeFromSuperview() }
        keyButtons = rows(layerName()).map { row in row.map { k in
            let b = KeyButton(frame: .zero)
            style(b, k)
            if k.type != "gap" {
                b.addTarget(self, action: #selector(keyDown(_:)), for: .touchDown)
                b.addTarget(self, action: #selector(keyUp(_:)), for: [.touchUpInside, .touchUpOutside, .touchCancel])
                if k.type == "globe" {
                    b.addTarget(self, action: #selector(handleInputModeList(from:with:)), for: .allTouchEvents)
                }
            }
            keysView.addSubview(b)
            return (b, k)
        } }
        drawBar()
        layoutKeys()
    }

    private func layoutKeys() {
        let W = keysView.bounds.width
        guard W > 0 else { return }
        var y: CGFloat = 4
        for row in keyButtons {
            let total = row.reduce(0) { $0 + $1.1.width }
            let unit = (W - 6) / total
            var x: CGFloat = 3
            for (b, k) in row {
                let w = unit * k.width
                b.frame = CGRect(x: x + keyGap / 2, y: y + rowGap / 2, width: w - keyGap, height: keyHeight)
                x += w
            }
            y += keyHeight + rowGap
        }
    }

    private func style(_ b: KeyButton, _ k: Key) {
        b.layer.cornerRadius = 6
        b.layer.shadowColor = UIColor.black.cgColor
        b.layer.shadowOpacity = dark ? 0.6 : 0.3
        b.layer.shadowOffset = CGSize(width: 0, height: 1)
        b.layer.shadowRadius = 0
        b.setTitleColor(cText, for: .normal)
        b.tintColor = cText
        b.titleLabel?.font = banglaFont(22)
        let fn = !k.type.isEmpty && k.type != "space" && k.type != "gap"
        b.normalColor = fn ? cFn : cKey
        b.pressedColor = cPress
        func icon(_ n: String) { b.setImage(UIImage(systemName: n, withConfiguration: UIImage.SymbolConfiguration(pointSize: 18, weight: .medium)), for: .normal) }
        func small(_ t: String) { b.setTitle(t, for: .normal); b.titleLabel?.font = banglaFont(15) }

        switch k.type {
        case "gap": b.normalColor = .clear; b.layer.shadowOpacity = 0; b.isUserInteractionEnabled = false
        case "back": icon("delete.left")
        case "shift":
            if level > 0 { small(k.label.isEmpty ? "=\\<" : k.label) }
            else { icon(shift == 2 ? "capslock.fill" : shift == 1 ? "shift.fill" : "shift") }
            if level == 0 && shift > 0 { b.normalColor = cKey; b.tintColor = cAccent }
        case "enter":
            b.normalColor = cAccent; b.tintColor = .white; b.setTitleColor(.white, for: .normal)
            switch textDocumentProxy.returnKeyType ?? .default {
            case .search, .google, .yahoo: icon("magnifyingglass")
            case .send: icon("paperplane.fill")
            case .go, .next, .done, .join, .route, .continue, .emergencyCall: icon("arrow.right")
            default: icon("return")
            }
        case "space":
            let names = ["phonetic": "ফোনেটিক", "bangla": "বাংলা", "english": "English"]
            small(names[state.mode] ?? ""); b.setTitleColor(cSub, for: .normal)
        case "sym": small(state.mode == "bangla" ? "?১২৩" : "?123")
        case "abc": small(state.mode == "bangla" ? "কখগ" : "ABC")
        case "lang":
            let short = ["phonetic": "অ", "bangla": "ক", "english": "A"]
            b.setTitle((short[state.mode] ?? "অ") + "⇄", for: .normal); b.titleLabel?.font = banglaFont(17, bold: true)
        case "globe": icon("globe")
        default:
            b.setTitle(k.label, for: .normal)
            if k.small { b.titleLabel?.font = banglaFont(13) }
        }
        b.backgroundColor = b.normalColor
    }

    private func key(for b: UIButton) -> Key? {
        for row in keyButtons { for (kb, k) in row where kb === b { return k } }
        return nil
    }

    @objc private func keyDown(_ b: KeyButton) {
        guard let k = key(for: b) else { return }
        if k.type != "globe" { UIDevice.current.playInputClick() }
        press(k)
        if k.type == "back" {
            repeatTimer?.invalidate()
            repeatTimer = Timer.scheduledTimer(withTimeInterval: 0.42, repeats: false) { [weak self] _ in
                self?.repeatTimer = Timer.scheduledTimer(withTimeInterval: 0.06, repeats: true) { _ in self?.engine.backspace() }
            }
        }
    }

    @objc private func keyUp(_ b: KeyButton) {
        repeatTimer?.invalidate(); repeatTimer = nil
    }

    private func press(_ k: Key) {
        switch k.type {
        case "back": engine.backspace()
        case "space": engine.space(); afterChar()
        case "enter": engine.enter()
        case "lang": nextMode()
        case "globe": engine.finish()      // the switch itself is done by handleInputModeList
        case "sym": level = 1; shift = 0; drawKeysIfNeeded(force: true)
        case "abc": level = 0; drawKeysIfNeeded(force: true)
        case "shift":
            if level > 0 { level = level == 1 ? 2 : 1 }
            else {
                let now = Date()
                if shift == 0 { shift = 1 }
                else if shift == 1 && now.timeIntervalSince(lastShiftTap) < 0.35 { shift = 2 }
                else { shift = 0 }
                lastShiftTap = now
            }
            drawKeysIfNeeded(force: true)
        default:
            engine.key(k.text); afterChar()
        }
    }

    private func afterChar() {
        if shift == 1 && level == 0 { shift = 0; drawKeysIfNeeded(force: true) }
    }
}

/// The keyboard's root view. Adopting UIInputViewAudioFeedback lets keys play the system click.
final class SwatiInputView: UIInputView, UIInputViewAudioFeedback {
    var enableInputClicksWhenVisible: Bool { true }
}

/// A key that changes colour while pressed.
final class KeyButton: UIButton {
    var normalColor: UIColor = .white
    var pressedColor: UIColor = .lightGray
    override var isHighlighted: Bool {
        didSet { backgroundColor = isHighlighted ? pressedColor : normalColor }
    }
}
