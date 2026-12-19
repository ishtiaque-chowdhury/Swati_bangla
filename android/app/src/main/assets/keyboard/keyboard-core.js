/*
  Swati keyboard core: what each key does. No drawing here, so the same logic runs in the
  web keyboard, in the Android keyboard (WebView) and in the iPhone keyboard (JavaScriptCore).

  Needs OmicronLab.Avro.Phonetic (avro-phonetic.js) and SwatiSuggest (swati-suggest.js).

  The host (the text field) is an object with:
    commit(text)    insert text at the cursor; replaces any composing text
    compose(text)   show text as "composing" (underlined, can still change); '' removes it
    del(n)          delete n characters before the cursor
    enter()         Enter / Go / Send / Search, whatever the field wants
    before(n)       optional: the n characters just before the cursor ('' if unknown)
    state(obj)      the keyboard state changed: { mode, cands, sel, typed, dictReady }
*/
var SwatiKeyboardCore = (function () {
  'use strict';
  var avro = OmicronLab.Avro.Phonetic;

  // Characters that belong to a phonetic word (letters, digits and Avro's punctuation such as . : ^ $ `)
  var AVRO_CHARS = {};
  avro.data.patterns.forEach(function (p) { p.find.split('').forEach(function (c) { AVRO_CHARS[c] = 1; }); });
  'ABCEFHKLMPQVWX'.split('').forEach(function (c) { AVRO_CHARS[c] = 1; });
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').forEach(function (c) { AVRO_CHARS[c] = 1; });

  var BANGLA = /^[\u0980-\u09FF\u200C\u200D]+$/;

  var VOICE_CMDS = [
    [['নতুন অনুচ্ছেদ', 'নতুন প্যারাগ্রাফ', 'নতুন প্যারা'], '\n\n'],
    [['নতুন লাইন'], '\n'],
    [['প্রশ্নবোধক চিহ্ন', 'প্রশ্নচিহ্ন', 'প্রশ্নবোধক'], '?'],
    [['বিস্ময়সূচক চিহ্ন', 'আশ্চর্যবোধক চিহ্ন', 'বিস্ময়চিহ্ন'], '!'],
    [['দাঁড়ি', 'দাড়ি', 'দাঁরি', 'পূর্ণচ্ছেদ', 'ফুলস্টপ'], '।'],
    [['কমা'], ',']
  ];
  function applyVoiceCommands(text) {
    var t = ' ' + text.normalize('NFC') + ' ';
    VOICE_CMDS.forEach(function (c) {
      c[0].forEach(function (w) { t = t.split(' ' + w.normalize('NFC') + ' ').join(' \u0000' + c[1] + '\u0000 '); });
    });
    t = t.replace(/ ?\u0000([।,?!])\u0000/g, '$1').replace(/ ?\u0000(\n+)\u0000 ?/g, '$1').replace(/\u0000/g, '');
    return t.replace(/[ \t]{2,}/g, ' ').replace(/^ /, '').replace(/ $/, '');
  }

  function create(host) {
    var K = {
      mode: 'phonetic',      // 'phonetic' | 'bangla' | 'english'
      suggest: true,         // word suggestions on/off
      buf: '',               // phonetic: English letters of the word being typed
      word: '',              // fixed Bangla layout: Bangla letters typed since the last space
      cands: [], sel: 0
    };
    var sorted = null;       // all dictionary words in sorted order (for Bangla word completion)

    function emit() {
      if (host.state) host.state({
        mode: K.mode, cands: K.cands.slice(0), sel: K.sel,
        typed: K.mode === 'phonetic' ? K.buf : K.word,
        dictReady: SwatiSuggest.dictionaryReady(), suggest: K.suggest
      });
    }

    /* ---------- phonetic ---------- */
    function render() {
      if (!K.buf) { K.cands = []; K.sel = 0; host.compose(''); emit(); return; }
      if (K.suggest && SwatiSuggest.dictionaryReady()) {
        var s = SwatiSuggest.suggest(K.buf);
        K.cands = s.words; K.sel = s.prevSelection;
      } else {
        K.cands = [avro.parse(K.buf)]; K.sel = 0;
      }
      host.compose(K.cands[K.sel]);
      emit();
    }
    function commitWord() {
      if (!K.buf) return false;
      var text = K.cands[K.sel] !== undefined ? K.cands[K.sel] : avro.parse(K.buf);
      host.commit(text);
      if (K.suggest && SwatiSuggest.dictionaryReady()) SwatiSuggest.stringCommitted(K.buf, text);
      K.buf = ''; K.cands = []; K.sel = 0;
      return true;
    }

    /* ---------- fixed Bangla layout: complete the word from the dictionary ---------- */
    function buildSorted() {
      var t = SwatiSuggest._tables && SwatiSuggest._tables();
      if (!t) return null;
      var seen = {}, all = [];
      for (var k in t) for (var i = 0; i < t[k].length; i++) { var w = t[k][i]; if (!seen[w]) { seen[w] = 1; all.push(w); } }
      all.sort();
      return all;
    }
    function completions(prefix) {
      if (!K.suggest || !prefix || !SwatiSuggest.dictionaryReady()) return [];
      if (!sorted) sorted = buildSorted();
      if (!sorted) return [];
      var lo = 0, hi = sorted.length;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (sorted[mid] < prefix) lo = mid + 1; else hi = mid; }
      var found = [];
      for (var i = lo; i < sorted.length && i < lo + 4000 && sorted[i].lastIndexOf(prefix, 0) === 0; i++) {
        if (sorted[i] !== prefix) found.push(sorted[i]);
      }
      found.sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); });
      return [prefix].concat(found.slice(0, 12));
    }
    function updateCompletions() {
      K.cands = K.word ? completions(K.word) : [];
      K.sel = 0;
      emit();
    }

    /* ---------- key handlers ---------- */
    var api = {
      // A key that types text
      key: function (ch) {
        if (K.mode === 'phonetic') {
          if (ch.length === 1 && AVRO_CHARS[ch]) { K.buf += ch; render(); return; }
          commitWord();
          host.commit(ch); emit(); return;
        }
        host.commit(ch);
        if (K.mode === 'bangla') {
          K.word = BANGLA.test(ch) ? K.word + ch : '';
          updateCompletions();
        } else emit();
      },
      space: function () {
        commitWord();
        host.commit(' ');
        K.word = ''; K.cands = []; emit();
      },
      backspace: function () {
        if (K.mode === 'phonetic' && K.buf) { K.buf = K.buf.slice(0, -1); render(); return; }
        host.del(1);
        if (K.mode === 'bangla' && K.word) { K.word = K.word.slice(0, -1); updateCompletions(); }
        else { K.word = ''; if (K.cands.length) { K.cands = []; emit(); } }
      },
      enter: function () {
        commitWord();
        K.word = ''; K.cands = [];
        host.enter(); emit();
      },
      // A word in the suggestion bar was tapped
      pick: function (i) {
        if (!K.cands.length || K.cands[i] === undefined) return;
        if (K.mode === 'phonetic' && K.buf) {
          K.sel = i;
          if (SwatiSuggest.dictionaryReady()) SwatiSuggest.updateCandidateSelection(K.buf, K.cands[i]);
          commitWord();
          host.commit(' ');
        } else if (K.mode === 'bangla' && K.word) {
          // only replace the word if it is still right before the cursor
          var ok = !host.before || host.before(K.word.length) === K.word;
          if (ok) { host.del(K.word.length); host.commit(K.cands[i] + ' '); }
          K.word = '';
        }
        K.cands = []; emit();
      },
      setMode: function (m) {
        commitWord();
        K.mode = m; K.word = ''; K.cands = []; emit();
      },
      nextMode: function () {
        var o = SwatiLayouts.order;
        api.setMode(o[(o.indexOf(K.mode) + 1) % o.length]);
        return K.mode;
      },
      setSuggest: function (on) { commitWord(); K.suggest = !!on; K.cands = []; emit(); },
      // The cursor moved or the field changed outside the keyboard: forget the word being typed.
      // The host should already have kept (finished) any composing text.
      reset: function () { K.buf = ''; K.word = ''; K.cands = []; K.sel = 0; emit(); },
      // Finish the word being typed (keyboard closing, field losing focus)
      finish: function () { commitWord(); K.word = ''; K.cands = []; emit(); },
      // Recognised speech
      voice: function (raw) {
        var text = applyVoiceCommands(String(raw || '').trim());
        if (!text) return;
        commitWord();
        var prev = host.before ? host.before(1) : '';
        var lead = prev && !/\s/.test(prev) && !/^[।,?!\n]/.test(text) ? ' ' : '';
        host.commit(lead + text);
        K.word = ''; K.cands = []; emit();
      },
      dictionaryLoaded: function () { sorted = null; emit(); },
      getMode: function () { return K.mode; },
      isComposing: function () { return !!K.buf; }
    };
    return api;
  }

  return { create: create, applyVoiceCommands: applyVoiceCommands };
})();
if (typeof module === 'object' && module.exports) module.exports = SwatiKeyboardCore;
