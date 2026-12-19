/*
  Swati keyboard: drawing and touch handling for the web keyboard and the Android keyboard.
  (The iPhone keyboard draws its keys natively and uses only keyboard-core.js.)

  SwatiKeyboardUI.mount(element, {
    host,                 // see keyboard-core.js
    globe: false,         // show the "next keyboard" key
    onGlobe: fn,
    voice: { available: bool, start: fn, stop: fn },   // optional voice typing
    haptic: fn,           // optional, called on every key press
    onHide: fn            // optional "hide keyboard" button
  }) -> { core, setEnter(kind), voiceState(state, text), voiceResult(text), reset(), finish(), loadDictionaryTables(obj) }
*/
var SwatiKeyboardUI = (function () {
  'use strict';
  var L = SwatiLayouts;

  var ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zm-4.3 9.3-1.4 1.4L13 13.4l-2.3 2.3-1.4-1.4 2.3-2.3-2.3-2.3 1.4-1.4 2.3 2.3 2.3-2.3 1.4 1.4-2.3 2.3z"/></svg>',
    shift: '<svg viewBox="0 0 24 24"><path d="M12 3 3 12h5v8h8v-8h5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    shiftOn: '<svg viewBox="0 0 24 24"><path d="M12 3 3 12h5v8h8v-8h5z"/></svg>',
    caps: '<svg viewBox="0 0 24 24"><path d="M12 2 4 10h4v6h8v-6h4z"/><rect x="8" y="18" width="8" height="2.5"/></svg>',
    enter: '<svg viewBox="0 0 24 24"><path d="M19 6v6H7.8l3.6-3.6L10 7l-6 6 6 6 1.4-1.4L7.8 14H21V6z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M2 21 23 12 2 3v7l15 2-15 2z"/></svg>',
    go: '<svg viewBox="0 0 24 24"><path d="M12 4l-1.4 1.4 5.6 5.6H4v2h12.2l-5.6 5.6L12 20l8-8z"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.3-3.6A15.7 15.7 0 0 0 8.1 8zM12 20a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6a15.7 15.7 0 0 0 1.4-3.6h3a8 8 0 0 1-4.4 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4z"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z"/></svg>',
    stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    hide: '<svg viewBox="0 0 24 24"><path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24"><path d="M9 21h6v-1.5H9zm3-19a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2z"/></svg>'
  };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '↵'); }

  function mount(root, opts) {
    opts = opts || {};
    var hostState = { mode: 'phonetic', cands: [], sel: 0, typed: '' };
    var userState = opts.host.state;
    var host = Object.create(opts.host);
    host.state = function (s) { hostState = s; drawBar(); if (layerMode !== s.mode) { layerMode = s.mode; level = 0; shift = 0; drawKeys(); } if (userState) userState.call(opts.host, s); };

    var core = SwatiKeyboardCore.create(host);
    var level = 0;          // 0 letters, 1 symbols, 2 more symbols
    var shift = 0;          // 0 off, 1 one letter, 2 caps lock
    var layerMode = 'phonetic';
    var enterKind = 'enter';
    var voice = { on: false, text: '' };
    var lastShiftTap = 0;

    root.classList.add('swk');
    root.innerHTML = '';
    var bar = el('div', 'swk-bar'); root.appendChild(bar);
    var keys = el('div', 'swk-keys'); root.appendChild(keys);
    var bubble = el('div', 'swk-bubble'); bubble.hidden = true; root.appendChild(bubble);

    try { var saved = localStorage.getItem('swk.mode'); if (saved && L.modes[saved]) { core.setMode(saved); } } catch (e) {}
    try { if (localStorage.getItem('swk.suggest') === '0') core.setSuggest(false); } catch (e) {}

    function layerName() {
      var names = L.modes[layerMode].layers;
      if (level === 0) return names[shift ? 1 : 0];
      return names[level === 1 ? 2 : 3];
    }

    /* ---------- suggestion bar / toolbar ---------- */
    function drawBar() {
      bar.innerHTML = '';
      if (voice.on) {
        var v = el('div', 'swk-voice');
        v.appendChild(el('span', 'swk-dot'));
        v.appendChild(el('span', 'swk-vtext', esc(voice.text || 'শুনছি… বাংলায় বলুন')));
        var stop = el('button', 'swk-tool swk-stop', ICON.stop); stop.setAttribute('aria-label', 'থামান');
        stop.addEventListener('pointerdown', function (e) { e.preventDefault(); if (opts.voice) opts.voice.stop(); });
        v.appendChild(stop);
        bar.appendChild(v);
        return;
      }
      if (hostState.cands && hostState.cands.length) {
        var list = el('div', 'swk-cands');
        hostState.cands.forEach(function (w, i) {
          var c = el('button', 'swk-cand' + (i === hostState.sel ? ' on' : ''), esc(w));
          c.addEventListener('pointerdown', function (e) { e.preventDefault(); tick(); core.pick(i); });
          list.appendChild(c);
        });
        bar.appendChild(list);
        return;
      }
      var tools = el('div', 'swk-tools');
      var mode = el('button', 'swk-tool swk-mode', '<b>' + L.modes[hostState.mode].short + '</b> ' + L.modes[hostState.mode].name);
      mode.setAttribute('aria-label', 'লেখার ধরন বদলান');
      mode.addEventListener('pointerdown', function (e) { e.preventDefault(); tick(); nextMode(); });
      tools.appendChild(mode);
      var sg = el('button', 'swk-tool' + (hostState.suggest ? ' on' : ''), ICON.bulb + '<span>পরামর্শ</span>');
      sg.setAttribute('aria-pressed', hostState.suggest ? 'true' : 'false');
      sg.addEventListener('pointerdown', function (e) {
        e.preventDefault(); tick(); core.setSuggest(!hostState.suggest);
        try { localStorage.setItem('swk.suggest', hostState.suggest ? '1' : '0'); } catch (x) {}
      });
      tools.appendChild(sg);
      tools.appendChild(el('span', 'swk-spacer'));
      if (opts.voice && opts.voice.available) {
        var mic = el('button', 'swk-tool swk-mic', ICON.mic); mic.setAttribute('aria-label', 'বলে লিখুন');
        mic.addEventListener('pointerdown', function (e) { e.preventDefault(); tick(); core.finish(); opts.voice.start(); });
        tools.appendChild(mic);
      }
      if (opts.onHide) {
        var hide = el('button', 'swk-tool', ICON.hide); hide.setAttribute('aria-label', 'কীবোর্ড লুকান');
        hide.addEventListener('pointerdown', function (e) { e.preventDefault(); core.finish(); opts.onHide(); });
        tools.appendChild(hide);
      }
      if (!hostState.dictReady) tools.appendChild(el('span', 'swk-note', 'অভিধান লোড হচ্ছে…'));
      bar.appendChild(tools);
    }

    function nextMode() {
      var m = core.nextMode();
      try { localStorage.setItem('swk.mode', m); } catch (e) {}
    }

    /* ---------- keys ---------- */
    function keyLabel(k) {
      switch (k.t) {
        case 'back': return ICON.back;
        case 'shift':
          if (level > 0) return '<span class="swk-sm">' + esc(k.l || '=\\<') + '</span>';
          return shift === 2 ? ICON.caps : shift === 1 ? ICON.shiftOn : ICON.shift;
        case 'enter': return ICON[enterKind] || ICON.enter;
        case 'space': return '<span class="swk-sm">' + L.modes[layerMode].name + '</span>';
        case 'sym': return '<span class="swk-sm">' + (layerMode === 'bangla' ? '?১২৩' : '?123') + '</span>';
        case 'abc': return '<span class="swk-sm">' + (layerMode === 'bangla' ? 'কখগ' : 'ABC') + '</span>';
        case 'lang': return '<span class="swk-lang">' + L.modes[layerMode].short + '<i>⇄</i></span>';
        case 'globe': return ICON.globe;
        case 'gap': return '';
      }
      return k.small ? '<span class="swk-sm">' + esc(k.l) + '</span>' : esc(k.l);
    }

    function drawKeys() {
      keys.innerHTML = '';
      var rows = L.layers[layerName()];
      rows.forEach(function (row) {
        var r = el('div', 'swk-row');
        row.forEach(function (k) {
          var w = k.w;
          if (k.t === 'globe' && !opts.globe) return;
          if (k.t === 'space' && !opts.globe) w += 1;
          var b = el('div', 'swk-key' + (k.t ? ' swk-' + k.t : '') + (k.t && k.t !== 'space' && k.t !== 'gap' ? ' swk-fn' : ''), keyLabel(k));
          b.style.flexGrow = w;
          if (k.t === 'shift' && level === 0 && shift) b.classList.add('on');
          if (k.t === 'enter') b.classList.add('swk-accent');
          if (k.t !== 'gap') {
            b.setAttribute('role', 'button');
            b.setAttribute('aria-label', k.t ? ({ back: 'মুছুন', shift: 'শিফট', enter: 'এন্টার', space: 'স্পেস', sym: 'চিহ্ন', abc: 'অক্ষর', lang: 'ভাষা বদলান', globe: 'পরের কীবোর্ড' }[k.t] || k.t) : k.l);
            attach(b, k);
          }
          r.appendChild(b);
        });
        keys.appendChild(r);
      });
    }

    function tick() { if (opts.haptic) try { opts.haptic(); } catch (e) {} }

    function showBubble(b, k) {
      if (k.t || !k.l) return;
      var rr = root.getBoundingClientRect(), kr = b.getBoundingClientRect();
      bubble.textContent = k.l;
      bubble.hidden = false;
      var w = Math.max(kr.width * 1.2, 44);
      bubble.style.width = w + 'px';
      bubble.style.left = Math.min(rr.width - w, Math.max(0, kr.left - rr.left + kr.width / 2 - w / 2)) + 'px';
      bubble.style.top = (kr.top - rr.top - 58) + 'px';
    }
    function hideBubble() { bubble.hidden = true; }

    function press(k) {
      tick();
      switch (k.t) {
        case 'back': core.backspace(); return;
        case 'space': core.space(); afterChar(); return;
        case 'enter': core.enter(); return;
        case 'lang': nextMode(); return;
        case 'globe': core.finish(); if (opts.onGlobe) opts.onGlobe(); return;
        case 'sym': level = 1; shift = 0; drawKeys(); return;
        case 'abc': level = 0; drawKeys(); return;
        case 'shift':
          if (level > 0) { level = level === 1 ? 2 : 1; drawKeys(); return; }
          var now = Date.now();
          if (shift === 0) shift = 1;
          else if (shift === 1 && now - lastShiftTap < 350) shift = 2;
          else shift = 0;
          lastShiftTap = now;
          drawKeys(); return;
      }
      core.key(k.s);
      afterChar();
    }
    function afterChar() { if (shift === 1 && level === 0) { shift = 0; drawKeys(); } }

    function attach(b, k) {
      var repeat = null, delay = null;
      b.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        b.classList.add('down');
        showBubble(b, k);
        press(k);
        if (k.t === 'back') {
          delay = setTimeout(function () { repeat = setInterval(function () { press(k); }, 60); }, 420);
        }
      });
      function up() {
        b.classList.remove('down'); hideBubble();
        clearTimeout(delay); clearInterval(repeat); delay = repeat = null;
      }
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', up);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }

    drawBar();
    drawKeys();

    return {
      core: core,
      setEnter: function (kind) { enterKind = kind || 'enter'; drawKeys(); },
      voiceState: function (on, text) { voice.on = !!on; voice.text = text || ''; drawBar(); },
      voiceResult: function (text) { voice.on = false; voice.text = ''; core.voice(text); drawBar(); },
      reset: function () { core.reset(); },
      finish: function () { core.finish(); },
      setDictionary: function (tables) { SwatiSuggest.setDictionary(tables); core.dictionaryLoaded(); },
      setGlobe: function (on) { opts.globe = !!on; drawKeys(); }
    };
  }

  return { mount: mount };
})();
