/*
  Swati keyboard layouts, shared by the web keyboard, Android and iPhone.
  A key is either a string (the text it types, which is also its label) or an object:
    { t: 'shift' | 'back' | 'space' | 'enter' | 'sym' | 'abc' | 'lang' | 'globe' | 'gap', w: width }
    { s: 'text to type', l: 'label', w: width }
  Widths are relative (a normal key is 1). Every layer has five rows so the keyboard keeps its height.
*/
var SwatiLayouts = (function () {
  'use strict';
  var GAP = { t: 'gap', w: 0.5 };
  var BOTTOM = [{ t: 'sym', w: 1.4 }, { t: 'lang', w: 1.2 }, { t: 'globe', w: 1 }, { t: 'space', w: 3.8 }, '.', { t: 'enter', w: 1.6 }];
  var BOTTOM_BN = [{ t: 'sym', w: 1.4 }, { t: 'lang', w: 1.2 }, { t: 'globe', w: 1 }, { t: 'space', w: 3.8 }, '।', { t: 'enter', w: 1.6 }];
  var BOTTOM_ABC = [{ t: 'abc', w: 1.4 }, { t: 'lang', w: 1.2 }, { t: 'globe', w: 1 }, { t: 'space', w: 3.8 }, '.', { t: 'enter', w: 1.6 }];

  var layers = {
    // English letters: phonetic (Avro) and plain English. Capitals matter in Avro (T = ট, t = ত).
    qwerty: [
      '1234567890'.split(''),
      'qwertyuiop'.split(''),
      [GAP].concat('asdfghjkl'.split('')).concat([GAP]),
      [{ t: 'shift', w: 1.5 }].concat('zxcvbnm'.split('')).concat([{ t: 'back', w: 1.5 }]),
      BOTTOM
    ],
    qwertyShift: [
      '1234567890'.split(''),
      'QWERTYUIOP'.split(''),
      [GAP].concat('ASDFGHJKL'.split('')).concat([GAP]),
      [{ t: 'shift', w: 1.5 }].concat('ZXCVBNM'.split('')).concat([{ t: 'back', w: 1.5 }]),
      BOTTOM
    ],
    symbols: [
      '1234567890'.split(''),
      ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
      ['*', '"', "'", ':', ';', '!', '?', ',', '^', '`'],
      [{ t: 'shift', w: 1.5, l: '=\\<' }, '%', '=', '[', ']', '{', '}', '~', { t: 'back', w: 1.5 }],
      BOTTOM_ABC
    ],
    symbols2: [
      ['৳', '€', '£', '¥', '₹', '°', '•', '©', '®', '™'],
      ['\\', '|', '<', '>', '«', '»', '…', '–', '—', '×'],
      ['÷', '¶', '§', '¿', '¡', '✓', '★', '♥', '☺', '→'],
      [{ t: 'shift', w: 1.5, l: '?123' }, '“', '”', '‘', '’', '‰', '±', '≈', { t: 'back', w: 1.5 }],
      BOTTOM_ABC
    ],

    // Fixed Bangla layout: vowel signs on top, consonants in alphabet order.
    bn: [
      ['া', 'ি', 'ী', 'ু', 'ূ', 'ে', 'ৈ', 'ো', 'ৌ', 'ৃ'],
      ['ক', 'খ', 'গ', 'ঘ', 'চ', 'ছ', 'জ', 'ঝ', 'ট', 'ঠ'],
      ['ড', 'ঢ', 'ত', 'থ', 'দ', 'ধ', 'ন', 'প', 'ফ', 'ব'],
      [{ t: 'shift', w: 1.2 }, 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'স', 'হ', { s: '্', l: '◌্' }, { t: 'back', w: 1.2 }],
      BOTTOM_BN
    ],
    // Shift: independent vowels and the rarer letters and signs
    bnShift: [
      ['অ', 'আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ও'],
      ['ঔ', 'ঙ', 'ঞ', 'ণ', 'ষ', 'ড়', 'ঢ়', 'য়', 'ৎ', 'ং'],
      [{ s: 'ঃ', l: '◌ঃ' }, { s: 'ঁ', l: '◌ঁ' }, { s: '্য', l: '◌্য' }, { s: '্র', l: '◌্র' }, { s: 'র্', l: 'র্◌' },
       'ক্ষ', 'জ্ঞ', 'ত্র', 'শ্র', { s: '\u200c', l: 'ZWNJ', small: true }],
      [{ t: 'shift', w: 1.2 }, 'ঙ্গ', 'ন্ত', 'ন্দ', 'স্ত', 'ষ্ট', 'ক্ত', 'ঞ্জ', 'ঙ্ক', 'দ্ধ', { t: 'back', w: 1.2 }],
      BOTTOM_BN
    ],
    bnSymbols: [
      ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '০'],
      ['@', '#', '৳', '_', '&', '-', '+', '(', ')', '/'],
      ['*', '"', "'", ':', ';', '!', '?', ',', '%', '='],
      [{ t: 'shift', w: 1.5, l: '123' }, '1', '2', '3', '4', '5', '6', '7', { t: 'back', w: 1.5 }],
      [{ t: 'abc', w: 1.4 }, { t: 'lang', w: 1.2 }, { t: 'globe', w: 1 }, { t: 'space', w: 3.8 }, '.', { t: 'enter', w: 1.6 }]
    ],
    bnSymbols2: [
      '1234567890'.split(''),
      ['৳', '€', '£', '¥', '₹', '°', '•', '©', '[', ']'],
      ['{', '}', '<', '>', '…', '–', '—', '×', '÷', '~'],
      [{ t: 'shift', w: 1.5, l: '১২৩' }, '“', '”', '‘', '’', '|', '\\', '^', { t: 'back', w: 1.5 }],
      [{ t: 'abc', w: 1.4 }, { t: 'lang', w: 1.2 }, { t: 'globe', w: 1 }, { t: 'space', w: 3.8 }, '.', { t: 'enter', w: 1.6 }]
    ]
  };

  // Which layers each mode uses: [letters, shifted letters, symbols, more symbols]
  var modes = {
    phonetic: { name: 'ফোনেটিক', short: 'অ', layers: ['qwerty', 'qwertyShift', 'symbols', 'symbols2'] },
    bangla:   { name: 'বাংলা',    short: 'ক', layers: ['bn', 'bnShift', 'bnSymbols', 'bnSymbols2'] },
    english:  { name: 'English',  short: 'A', layers: ['qwerty', 'qwertyShift', 'symbols', 'symbols2'] }
  };
  var order = ['phonetic', 'bangla', 'english'];

  // Normalise every key to an object so that renderers need only one code path
  function norm(k) {
    if (typeof k === 'string') return { s: k, l: k, w: 1 };
    var o = {}; for (var p in k) o[p] = k[p];
    if (o.w === undefined) o.w = 1;
    if (o.s !== undefined && o.l === undefined) o.l = o.s;
    return o;
  }
  var out = {};
  Object.keys(layers).forEach(function (name) {
    out[name] = layers[name].map(function (row) { return row.map(norm); });
  });

  return { layers: out, modes: modes, order: order, json: function () { return JSON.stringify({ layers: out, modes: modes, order: order }); } };
})();
if (typeof module === 'object' && module.exports) module.exports = SwatiLayouts;
