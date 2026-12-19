package bd.swati.keyboard

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.graphics.Color
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.view.HapticFeedbackConstants
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.text.InputType
import android.view.inputmethod.EditorInfo
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject

/**
 * Swati Bangla keyboard.
 * The keys and the Avro phonetic engine are the same web code as the Swati web keyboard
 * (assets/keyboard). This service shows them in a WebView and passes the text to the app being typed in.
 */
class SwatiIME : InputMethodService() {

    private val main = Handler(Looper.getMainLooper())
    private var web: WebView? = null
    private var frame: FrameLayout? = null
    private var pageReady = false
    private var pendingStart: String? = null
    private var heightPx = 0
    private var recognizer: SpeechRecognizer? = null
    private var listening = false

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreateInputView(): View {
        (frame?.parent as? ViewGroup)?.removeView(frame)
        frame?.let { return it }

        val w = WebView(this)
        w.settings.javaScriptEnabled = true
        w.settings.domStorageEnabled = true          // remembers the words you pick, like Avro
        w.settings.allowFileAccess = false
        w.isVerticalScrollBarEnabled = false
        w.isHorizontalScrollBarEnabled = false
        w.overScrollMode = View.OVER_SCROLL_NEVER
        w.isHapticFeedbackEnabled = true
        w.setBackgroundColor(if (isDark()) Color.rgb(30, 31, 34) else Color.rgb(209, 212, 219))
        w.addJavascriptInterface(Bridge(), "AndroidHost")
        w.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                assetLoader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true

            override fun onPageFinished(view: WebView, url: String) {
                pageReady = true
                pendingStart?.let { view.evaluateJavascript(it, null) }
                pendingStart = null
            }
        }
        w.loadUrl("https://appassets.androidplatform.net/assets/keyboard/ime.html")
        web = w

        heightPx = dp(309)
        val f = FrameLayout(this)
        f.addView(w, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, heightPx))
        frame = f
        return f
    }

    override fun onStartInputView(info: EditorInfo, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        val globe = if (Build.VERSION.SDK_INT >= 28) shouldOfferSwitchingToNextInputMethod() else false
        js("Swati.start(${JSONObject.quote(enterKind(info))}, $globe, ${isDark()})")
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        stopVoice()
        currentInputConnection?.finishComposingText()
        js("Swati.reset()")
        super.onFinishInputView(finishingInput)
    }

    /** The cursor moved. If the user tapped somewhere else, keep the word as it is and start fresh. */
    override fun onUpdateSelection(
        oldSelStart: Int, oldSelEnd: Int, newSelStart: Int, newSelEnd: Int,
        candidatesStart: Int, candidatesEnd: Int
    ) {
        super.onUpdateSelection(oldSelStart, oldSelEnd, newSelStart, newSelEnd, candidatesStart, candidatesEnd)
        if (candidatesStart >= 0 && (newSelStart != candidatesEnd || newSelEnd != candidatesEnd)) {
            currentInputConnection?.finishComposingText()
            js("Swati.reset()")
        } else if (candidatesStart < 0 && newSelStart != newSelEnd) {
            js("Swati.reset()")
        }
    }

    override fun onDestroy() {
        stopVoice()
        recognizer?.destroy()
        web?.destroy()
        super.onDestroy()
    }

    /* ---------------- called from the keyboard page ---------------- */
    inner class Bridge {
        @JavascriptInterface fun commit(text: String) = ui {
            currentInputConnection?.commitText(text, 1)
        }

        @JavascriptInterface fun compose(text: String) = ui {
            val ic = currentInputConnection ?: return@ui
            if (text.isEmpty()) {
                ic.setComposingText("", 1)
                ic.finishComposingText()
            } else {
                ic.setComposingText(text, 1)
            }
        }

        @JavascriptInterface fun del(n: Int) = ui {
            val ic = currentInputConnection ?: return@ui
            val sel = ic.getSelectedText(0)
            if (!sel.isNullOrEmpty()) ic.commitText("", 1)
            else if (n == 1 && ic.getTextBeforeCursor(1, 0).isNullOrEmpty()) {
                // nothing before the cursor in our view: let the app handle it (some apps need the key event)
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DEL))
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_DEL))
            } else ic.deleteSurroundingTextInCodePoints(n, 0)
        }

        @JavascriptInterface fun enter() = ui {
            val ic = currentInputConnection ?: return@ui
            val info = currentInputEditorInfo
            val action = (info?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
            val noAction = info == null ||
                (info.imeOptions and EditorInfo.IME_FLAG_NO_ENTER_ACTION) != 0 ||
                action == EditorInfo.IME_ACTION_NONE || action == EditorInfo.IME_ACTION_UNSPECIFIED ||
                (info.inputType and InputType.TYPE_TEXT_FLAG_MULTI_LINE) != 0
            if (noAction) {
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER))
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ENTER))
            } else ic.performEditorAction(action)
        }

        /** Text just before the cursor. Runs on the JavaScript thread, so it answers right away. */
        @JavascriptInterface fun before(n: Int): String =
            currentInputConnection?.getTextBeforeCursor(n.coerceIn(1, 64), 0)?.toString() ?: ""

        @JavascriptInterface fun haptic() = ui {
            web?.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)
        }

        @JavascriptInterface fun nextKeyboard() = ui {
            if (Build.VERSION.SDK_INT >= 28) switchToNextInputMethod(false)
        }

        @JavascriptInterface fun hide() = ui { requestHideSelf(0) }

        @JavascriptInterface fun setHeight(cssPx: Int) = ui {
            val h = dp(cssPx)
            if (h > 0 && h != heightPx) {
                heightPx = h
                web?.layoutParams = web?.layoutParams?.apply { height = h }
            }
        }

        @JavascriptInterface fun voiceAvailable(): Boolean = SpeechRecognizer.isRecognitionAvailable(this@SwatiIME)
        @JavascriptInterface fun voiceStart() = ui { startVoice() }
        @JavascriptInterface fun voiceStop() = ui { stopVoice() }
    }

    /* ---------------- voice typing (the phone's speech recogniser, Bangla) ---------------- */
    private fun startVoice() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            toast("ভয়েসে লিখতে মাইক্রোফোনের অনুমতি দিন")
            startActivity(Intent(this, SetupActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                .putExtra(SetupActivity.EXTRA_ASK_MIC, true))
            return
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { toast("এই ফোনে ভয়েস টাইপিং নেই"); return }
        val r = recognizer ?: SpeechRecognizer.createSpeechRecognizer(this).also { recognizer = it }
        r.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) { js("Swati.voiceState(true, '')") }
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {}
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}
            override fun onEvent(eventType: Int, params: Bundle?) {}
            override fun onPartialResults(partial: Bundle?) {
                val t = partial?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull() ?: return
                js("Swati.voiceState(true, ${JSONObject.quote(t)})")
            }
            override fun onResults(results: Bundle?) {
                listening = false
                val t = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                if (t.isNullOrBlank()) js("Swati.voiceState(false, '')")
                else js("Swati.voiceResult(${JSONObject.quote(t)})")
            }
            override fun onError(error: Int) {
                listening = false
                js("Swati.voiceState(false, '')")
                val msg = when (error) {
                    SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "ভয়েসের জন্য ইন্টারনেট লাগবে"
                    SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "কিছু শোনা যায়নি, আবার বলুন"
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "মাইক্রোফোনের অনুমতি দিন"
                    SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE ->
                        "এই ফোনের ভয়েস টাইপিংয়ে বাংলা নেই"
                    SpeechRecognizer.ERROR_CLIENT -> null
                    else -> "ভয়েস কাজ করেনি ($error)"
                }
                msg?.let { toast(it) }
            }
        })
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, "bn-BD")
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "bn-BD")
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, packageName)
        }
        listening = true
        js("Swati.voiceState(true, '')")
        r.startListening(intent)
    }

    private fun stopVoice() {
        if (listening) recognizer?.stopListening()
        listening = false
    }

    /* ---------------- helpers ---------------- */
    private fun ui(block: () -> Unit) { main.post(block) }

    private fun js(code: String) = ui {
        val w = web ?: return@ui
        if (pageReady) w.evaluateJavascript(code, null)
        else if (code.startsWith("Swati.start")) pendingStart = code
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density + 0.5f).toInt()

    private fun isDark() =
        (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES

    private fun toast(t: String) = Toast.makeText(this, t, Toast.LENGTH_SHORT).show()

    private fun enterKind(info: EditorInfo): String {
        if ((info.inputType and InputType.TYPE_TEXT_FLAG_MULTI_LINE) != 0) return "enter"
        if ((info.imeOptions and EditorInfo.IME_FLAG_NO_ENTER_ACTION) != 0) return "enter"
        return when (info.imeOptions and EditorInfo.IME_MASK_ACTION) {
            EditorInfo.IME_ACTION_SEARCH -> "search"
            EditorInfo.IME_ACTION_SEND -> "send"
            EditorInfo.IME_ACTION_GO, EditorInfo.IME_ACTION_NEXT, EditorInfo.IME_ACTION_DONE -> "go"
            else -> "enter"
        }
    }
}
