package bd.swati.keyboard

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.text.InputType
import android.util.TypedValue
import android.view.Gravity
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/** The app's only screen: three steps to turn the keyboard on, and a box to try it. */
class SetupActivity : Activity() {

    companion object { const val EXTRA_ASK_MIC = "ask_mic" }

    private lateinit var step1: Button
    private lateinit var step2: Button
    private lateinit var step3: Button
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = dp(20)
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(pad, pad, pad, pad)
        }
        col.addView(text("স্বাতী কীবোর্ড", 26f, bold = true, color = Color.rgb(11, 122, 94)))
        col.addView(text("ফোনেটিক (অভ্র), বাংলা অক্ষরের কীবোর্ড, শব্দের পরামর্শ আর বলে লেখা। লেখা কোথাও পাঠানো হয় না; " +
            "শুধু বলে লেখার সময় কথা ফোনের ভয়েস টাইপিংয়ে (সাধারণত Google) যায়।", 15f).apply { setPadding(0, dp(6), 0, dp(18)) })

        step1 = button("১. সেটিংসে স্বাতী বাংলা চালু করুন") {
            startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
        }
        step2 = button("২. স্বাতী বাংলা বেছে নিন") {
            (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).showInputMethodPicker()
        }
        step3 = button("৩. বলে লেখার জন্য মাইক্রোফোনের অনুমতি দিন (ইচ্ছা হলে)") {
            requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 1)
        }
        col.addView(step1); col.addView(step2); col.addView(step3)

        status = text("", 14f).apply { setPadding(0, dp(8), 0, dp(14)) }
        col.addView(status)

        col.addView(text("এখানে লিখে দেখুন", 16f, bold = true))
        col.addView(EditText(this).apply {
            hint = "যেমন: ami bangla likhi"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE
            minLines = 3
            gravity = Gravity.TOP
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
        }, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))

        col.addView(text("টিপস", 16f, bold = true).apply { setPadding(0, dp(18), 0, dp(4)) })
        col.addView(text(
            "• উপরের বোতাম বা ‘অ⇄’ চাপলে ধরন বদলায়: ফোনেটিক → বাংলা অক্ষর → English।\n" +
            "• ফোনেটিকে ইংরেজি অক্ষরে উচ্চারণ লিখুন: ami → আমি, bhalobashi → ভালবাসি। বড় হাতের অক্ষর আলাদা: T = ট, t = ত।\n" +
            "• উপরের সারিতে শব্দ ছুঁয়ে বেছে নিন। আপনার বাছাই মনে থাকে।\n" +
            "• বলে লেখার সময় বলুন: দাঁড়ি, কমা, প্রশ্নবোধক চিহ্ন, নতুন লাইন।\n" +
            "• বাংলা অক্ষরের কীবোর্ডে ⇧ চাপলে স্বরবর্ণ আর যুক্তাক্ষর আসে।", 14f))

        setContentView(ScrollView(this).apply { addView(col) })
        if (intent.getBooleanExtra(EXTRA_ASK_MIC, false)) requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), 1)
    }

    override fun onResume() { super.onResume(); refresh() }
    override fun onWindowFocusChanged(hasFocus: Boolean) { super.onWindowFocusChanged(hasFocus); if (hasFocus) refresh() }
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults); refresh()
    }

    private fun refresh() {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        val id = imm.enabledInputMethodList.firstOrNull { it.packageName == packageName }?.id
        val enabled = id != null
        val selected = enabled && Settings.Secure.getString(contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) == id
        val mic = checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        mark(step1, enabled); mark(step2, selected); mark(step3, mic)
        step2.isEnabled = enabled
        status.text = when {
            !enabled -> "প্রথমে ধাপ ১: সেটিংসে ‘স্বাতী বাংলা’ চালু করুন। একটা সাধারণ সতর্কবার্তা আসবে; সব কীবোর্ডেই এটা আসে।"
            !selected -> "এবার ধাপ ২: তালিকা থেকে ‘স্বাতী বাংলা’ বেছে নিন।"
            else -> "তৈরি! নিচের ঘরে লিখে দেখুন।"
        }
    }

    private fun mark(b: Button, done: Boolean) {
        b.alpha = if (done) 0.55f else 1f
        val label = b.tag as String
        b.text = if (done) "✓ $label" else label
    }

    private fun button(label: String, onClick: () -> Unit) = Button(this).apply {
        tag = label
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        setTextColor(Color.WHITE)
        background = GradientDrawable().apply { cornerRadius = dp(12).toFloat(); setColor(Color.rgb(11, 122, 94)) }
        setPadding(dp(16), dp(14), dp(16), dp(14))
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { bottomMargin = dp(10) }
        setOnClickListener { onClick() }
    }

    private fun text(t: String, sp: Float, bold: Boolean = false, color: Int? = null) = TextView(this).apply {
        text = t
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sp)
        if (bold) setTypeface(typeface, Typeface.BOLD)
        color?.let { setTextColor(it) }
        setLineSpacing(0f, 1.25f)
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density + 0.5f).toInt()
}
