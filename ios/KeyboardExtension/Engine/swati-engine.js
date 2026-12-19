
/*
    =============================================================================
    *****************************************************************************
    The contents of this file are subject to the Mozilla Public License
    Version 1.1 (the "License"); you may not use this file except in
    compliance with the License. You may obtain a copy of the License at
    http://www.mozilla.org/MPL/

    Software distributed under the License is distributed on an "AS IS"
    basis, WITHOUT WARRANTY OF ANY KIND, either express or implied. See the
    License for the specific language governing rights and limitations
    under the License.

    The Original Code is jsAvroPhonetic

    The Initial Developer of the Original Code is
    Rifat Nabi <to.rifat@gmail.com>

    Copyright (C) OmicronLab (http://www.omicronlab.com). All Rights Reserved.


    Contributor(s): ______________________________________.

    *****************************************************************************
    =============================================================================
*/

var OmicronLab = {};
OmicronLab.Avro = {};

OmicronLab.Avro.Phonetic = {
    parse: function(input) {
        var fixed = this.fixString(input);
        var output = "";
        for(var cur = 0; cur < fixed.length; ++cur) {
            var start = cur, end = cur + 1, prev = start - 1;
            var matched = false;

            for(var i = 0; i < this.data.patterns.length; ++i) {
                var pattern = this.data.patterns[i];
                end = cur + pattern.find.length;
                if(end <= fixed.length && fixed.substring(start, end) == pattern.find) {
                    prev = start - 1;
                    if(typeof pattern.rules !== 'undefined') {
                        for(var j = 0; j < pattern.rules.length; ++j) {
                            var rule = pattern.rules[j];
                            var replace = true;

                            var chk = 0;
                            for(var k=0; k < rule.matches.length; ++k) {
                                var match = rule.matches[k];

                                if(match.type === "suffix") {
                                    chk = end;
                                } 
                                // Prefix
                                else {
                                    chk = prev;
                                }

                                // Handle Negative
                                if(typeof match.negative === 'undefined') {
                                    match.negative = false;
                                    if(match.scope.charAt(0) === '!') {
                                        match.negative = true;
                                        match.scope = match.scope.substring(1);
                                    }
                                }

                                // Handle empty value
                                if(typeof match.value === 'undefined') match.value = '';

                                // Beginning
                                if(match.scope === "punctuation") {
                                    if(
                                        ! (
                                            ((chk < 0) && (match.type === "prefix")) || 
                                            ((chk >= fixed.length) && (match.type === "suffix")) || 
                                            this.isPunctuation(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Vowel
                                else if(match.scope === "vowel") {
                                    if(
                                        ! (
                                            (
                                                (chk >= 0 && (match.type === "prefix")) || 
                                                (chk < fixed.length && (match.type === "suffix"))
                                            ) && 
                                            this.isVowel(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Consonant
                                else if(match.scope === "consonant") {
                                    if(
                                        ! (
                                            (
                                                (chk >= 0 && (match.type === "prefix")) || 
                                                (chk < fixed.length && match.type === ("suffix"))
                                            ) && 
                                            this.isConsonant(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Exact
                                else if(match.scope === "exact") {
                                    var s, e;
                                    if(match.type === "suffix") {
                                        s = end;
                                        e = end + match.value.length;
                                    } 
                                    // Prefix
                                    else {
                                        s = start - match.value.length;
                                        e = start;
                                    }
                                    if(!this.isExact(match.value, fixed, s, e, match.negative)) {
                                        replace = false;
                                        break;
                                    }
                                }
                            }

                            if(replace) {
                                output += rule.replace;
                                cur = end - 1;
                                matched = true;
                                break;
                            }

                        }
                    }
                    if(matched == true) break;

                    // Default
                    output += pattern.replace;
                    cur = end - 1;
                    matched = true;
                    break;
                }
            }

            if(!matched) {
                output += fixed.charAt(cur);
            }
        }
        return output;
    },
    fixString: function(input) {
        var fixed = '';
        for(var i=0; i < input.length; ++i) {
            var cChar = input.charAt(i);
            if(this.isCaseSensitive(cChar)) {
                fixed += cChar;
            } else {
                fixed += cChar.toLowerCase();
            }
        }
        return fixed;
    },
    isVowel: function(c) {
        return (this.data.vowel.indexOf(c.toLowerCase()) >= 0);
    },
    isConsonant: function(c) {
        return (this.data.consonant.indexOf(c.toLowerCase()) >= 0);
    },
    isPunctuation: function(c) {
        return (!(this.isVowel(c) || this.isConsonant(c)));
    },
    isExact: function(needle, heystack, start, end, not) {
        return ((start >= 0 && end < heystack.length && (heystack.substring(start, end)  === needle)) ^ not);
    },
    isCaseSensitive: function(c) {
        return (this.data.casesensitive.indexOf(c.toLowerCase()) >= 0);
    },
    data: {
        "patterns":
        [
            {
                "find":"bhl",
                "replace":"ভ্ল"
            },
            {
                "find":"psh",
                "replace":"পশ"
            },
            {
                "find":"bdh",
                "replace":"ব্ধ"
            },
            {
                "find":"bj",
                "replace":"ব্জ"
            },
            {
                "find":"bd",
                "replace":"ব্দ"
            },
            {
                "find":"bb",
                "replace":"ব্ব"
            },
            {
                "find":"bl",
                "replace":"ব্ল"
            },
            {
                "find":"bh",
                "replace":"ভ"
            },
            {
                "find":"vl",
                "replace":"ভ্ল"
            },
            {
                "find":"b",
                "replace":"ব"
            },
            {
                "find":"v",
                "replace":"ভ"
            },
            {
                "find":"cNG",
                "replace":"চ্ঞ"
            },
            {
                "find":"cch",
                "replace":"চ্ছ"
            },
            {
                "find":"cc",
                "replace":"চ্চ"
            },
            {
                "find":"ch",
                "replace":"ছ"
            },
            {
                "find":"c",
                "replace":"চ"
            },
            {
                "find":"dhn",
                "replace":"ধ্ন"
            },
            {
                "find":"dhm",
                "replace":"ধ্ম"
            },
            {
                "find":"dgh",
                "replace":"দ্ঘ"
            },
            {
                "find":"ddh",
                "replace":"দ্ধ"
            },
            {
                "find":"dbh",
                "replace":"দ্ভ"
            },
            {
                "find":"dv",
                "replace":"দ্ভ"
            },
            {
                "find":"dm",
                "replace":"দ্ম"
            },
            {
                "find":"DD",
                "replace":"ড্ড"
            },
            {
                "find":"Dh",
                "replace":"ঢ"
            },
            {
                "find":"dh",
                "replace":"ধ"
            },
            {
                "find":"dg",
                "replace":"দ্গ"
            },
            {
                "find":"dd",
                "replace":"দ্দ"
            },
            {
                "find":"D",
                "replace":"ড"
            },
            {
                "find":"d",
                "replace":"দ"
            },
            {
                "find":"...",
                "replace":"..."
            },
            {
                "find":".`",
                "replace":"."
            },
            {
                "find":"..",
                "replace":"।।"
            },
            {
                "find":".",
                "replace":"।"
            },
            {
                "find":"ghn",
                "replace":"ঘ্ন"
            },
            {
                "find":"Ghn",
                "replace":"ঘ্ন"
            },
            {
                "find":"gdh",
                "replace":"গ্ধ"
            },
            {
                "find":"Gdh",
                "replace":"গ্ধ"
            },
            {
                "find":"gN",
                "replace":"গ্ণ"
            },
            {
                "find":"GN",
                "replace":"গ্ণ"
            },
            {
                "find":"gn",
                "replace":"গ্ন"
            },
            {
                "find":"Gn",
                "replace":"গ্ন"
            },
            {
                "find":"gm",
                "replace":"গ্ম"
            },
            {
                "find":"Gm",
                "replace":"গ্ম"
            },
            {
                "find":"gl",
                "replace":"গ্ল"
            },
            {
                "find":"Gl",
                "replace":"গ্ল"
            },
            {
                "find":"gg",
                "replace":"জ্ঞ"
            },
            {
                "find":"GG",
                "replace":"জ্ঞ"
            },
            {
                "find":"Gg",
                "replace":"জ্ঞ"
            },
            {
                "find":"gG",
                "replace":"জ্ঞ"
            },
            {
                "find":"gh",
                "replace":"ঘ"
            },
            {
                "find":"Gh",
                "replace":"ঘ"
            },
            {
                "find":"g",
                "replace":"গ"
            },
            {
                "find":"G",
                "replace":"গ"
            },
            {
                "find":"hN",
                "replace":"হ্ণ"
            },
            {
                "find":"hn",
                "replace":"হ্ন"
            },
            {
                "find":"hm",
                "replace":"হ্ম"
            },
            {
                "find":"hl",
                "replace":"হ্ল"
            },
            {
                "find":"h",
                "replace":"হ"
            },
            {
                "find":"jjh",
                "replace":"জ্ঝ"
            },
            {
                "find":"jNG",
                "replace":"জ্ঞ"
            },
            {
                "find":"jh",
                "replace":"ঝ"
            },
            {
                "find":"jj",
                "replace":"জ্জ"
            },
            {
                "find":"j",
                "replace":"জ"
            },
            {
                "find":"J",
                "replace":"জ"
            },
            {
                "find":"kkhN",
                "replace":"ক্ষ্ণ"
            },
            {
                "find":"kShN",
                "replace":"ক্ষ্ণ"
            },
            {
                "find":"kkhm",
                "replace":"ক্ষ্ম"
            },
            {
                "find":"kShm",
                "replace":"ক্ষ্ম"
            },
            {
                "find":"kxN",
                "replace":"ক্ষ্ণ"
            },
            {
                "find":"kxm",
                "replace":"ক্ষ্ম"
            },
            {
                "find":"kkh",
                "replace":"ক্ষ"
            },
            {
                "find":"kSh",
                "replace":"ক্ষ"
            },
            {
                "find":"ksh",
                "replace":"কশ"
            },
            {
                "find":"kx",
                "replace":"ক্ষ"
            },
            {
                "find":"kk",
                "replace":"ক্ক"
            },
            {
                "find":"kT",
                "replace":"ক্ট"
            },
            {
                "find":"kt",
                "replace":"ক্ত"
            },
            {
                "find":"kl",
                "replace":"ক্ল"
            },
            {
                "find":"ks",
                "replace":"ক্স"
            },
            {
                "find":"kh",
                "replace":"খ"
            },
            {
                "find":"k",
                "replace":"ক"
            },
            {
                "find":"lbh",
                "replace":"ল্ভ"
            },
            {
                "find":"ldh",
                "replace":"ল্ধ"
            },
            {
                "find":"lkh",
                "replace":"লখ"
            },
            {
                "find":"lgh",
                "replace":"লঘ"
            },
            {
                "find":"lph",
                "replace":"লফ"
            },
            {
                "find":"lk",
                "replace":"ল্ক"
            },
            {
                "find":"lg",
                "replace":"ল্গ"
            },
            {
                "find":"lT",
                "replace":"ল্ট"
            },
            {
                "find":"lD",
                "replace":"ল্ড"
            },
            {
                "find":"lp",
                "replace":"ল্প"
            },
            {
                "find":"lv",
                "replace":"ল্ভ"
            },
            {
                "find":"lm",
                "replace":"ল্ম"
            },
            {
                "find":"ll",
                "replace":"ল্ল"
            },
            {
                "find":"lb",
                "replace":"ল্ব"
            },
            {
                "find":"l",
                "replace":"ল"
            },
            {
                "find":"mth",
                "replace":"ম্থ"
            },
            {
                "find":"mph",
                "replace":"ম্ফ"
            },
            {
                "find":"mbh",
                "replace":"ম্ভ"
            },
            {
                "find":"mpl",
                "replace":"মপ্ল"
            },
            {
                "find":"mn",
                "replace":"ম্ন"
            },
            {
                "find":"mp",
                "replace":"ম্প"
            },
            {
                "find":"mv",
                "replace":"ম্ভ"
            },
            {
                "find":"mm",
                "replace":"ম্ম"
            },
            {
                "find":"ml",
                "replace":"ম্ল"
            },
            {
                "find":"mb",
                "replace":"ম্ব"
            },
            {
                "find":"mf",
                "replace":"ম্ফ"
            },
            {
                "find":"m",
                "replace":"ম"
            },
            {
                "find":"0",
                "replace":"০"
            },
            {
                "find":"1",
                "replace":"১"
            },
            {
                "find":"2",
                "replace":"২"
            },
            {
                "find":"3",
                "replace":"৩"
            },
            {
                "find":"4",
                "replace":"৪"
            },
            {
                "find":"5",
                "replace":"৫"
            },
            {
                "find":"6",
                "replace":"৬"
            },
            {
                "find":"7",
                "replace":"৭"
            },
            {
                "find":"8",
                "replace":"৮"
            },
            {
                "find":"9",
                "replace":"৯"
            },
            {
                "find":"NgkSh",
                "replace":"ঙ্ক্ষ"
            },
            {
                "find":"Ngkkh",
                "replace":"ঙ্ক্ষ"
            },
            {
                "find":"NGch",
                "replace":"ঞ্ছ"
            },
            {
                "find":"Nggh",
                "replace":"ঙ্ঘ"
            },
            {
                "find":"Ngkh",
                "replace":"ঙ্খ"
            },
            {
                "find":"NGjh",
                "replace":"ঞ্ঝ"
            },
            {
                "find":"ngOU",
                "replace":"ঙ্গৌ"
            },
            {
                "find":"ngOI",
                "replace":"ঙ্গৈ"
            },
            {
                "find":"Ngkx",
                "replace":"ঙ্ক্ষ"
            },
            {
                "find":"NGc",
                "replace":"ঞ্চ"
            },
            {
                "find":"nch",
                "replace":"ঞ্ছ"
            },
            {
                "find":"njh",
                "replace":"ঞ্ঝ"
            },
            {
                "find":"ngh",
                "replace":"ঙ্ঘ"
            },
            {
                "find":"Ngk",
                "replace":"ঙ্ক"
            },
            {
                "find":"Ngx",
                "replace":"ঙ্ষ"
            },
            {
                "find":"Ngg",
                "replace":"ঙ্গ"
            },
            {
                "find":"Ngm",
                "replace":"ঙ্ম"
            },
            {
                "find":"NGj",
                "replace":"ঞ্জ"
            },
            {
                "find":"ndh",
                "replace":"ন্ধ"
            },
            {
                "find":"nTh",
                "replace":"ন্ঠ"
            },
            {
                "find":"NTh",
                "replace":"ণ্ঠ"
            },
            {
                "find":"nth",
                "replace":"ন্থ"
            },
            {
                "find":"nkh",
                "replace":"ঙ্খ"
            },
            {
                "find":"ngo",
                "replace":"ঙ্গ"
            },
            {
                "find":"nga",
                "replace":"ঙ্গা"
            },
            {
                "find":"ngi",
                "replace":"ঙ্গি"
            },
            {
                "find":"ngI",
                "replace":"ঙ্গী"
            },
            {
                "find":"ngu",
                "replace":"ঙ্গু"
            },
            {
                "find":"ngU",
                "replace":"ঙ্গূ"
            },
            {
                "find":"nge",
                "replace":"ঙ্গে"
            },
            {
                "find":"ngO",
                "replace":"ঙ্গো"
            },
            {
                "find":"NDh",
                "replace":"ণ্ঢ"
            },
            {
                "find":"nsh",
                "replace":"নশ"
            },
            {
                "find":"Ngr",
                "replace":"ঙর"
            },
            {
                "find":"NGr",
                "replace":"ঞর"
            },
            {
                "find":"ngr",
                "replace":"ংর"
            },
            {
                "find":"nj",
                "replace":"ঞ্জ"
            },
            {
                "find":"Ng",
                "replace":"ঙ"
            },
            {
                "find":"NG",
                "replace":"ঞ"
            },
            {
                "find":"nk",
                "replace":"ঙ্ক"
            },
            {
                "find":"ng",
                "replace":"ং"
            },
            {
                "find":"nn",
                "replace":"ন্ন"
            },
            {
                "find":"NN",
                "replace":"ণ্ণ"
            },
            {
                "find":"Nn",
                "replace":"ণ্ন"
            },
            {
                "find":"nm",
                "replace":"ন্ম"
            },
            {
                "find":"Nm",
                "replace":"ণ্ম"
            },
            {
                "find":"nd",
                "replace":"ন্দ"
            },
            {
                "find":"nT",
                "replace":"ন্ট"
            },
            {
                "find":"NT",
                "replace":"ণ্ট"
            },
            {
                "find":"nD",
                "replace":"ন্ড"
            },
            {
                "find":"ND",
                "replace":"ণ্ড"
            },
            {
                "find":"nt",
                "replace":"ন্ত"
            },
            {
                "find":"ns",
                "replace":"ন্স"
            },
            {
                "find":"nc",
                "replace":"ঞ্চ"
            },
            {
                "find":"n",
                "replace":"ন"
            },
            {
                "find":"N",
                "replace":"ণ"
            },
            {
                "find":"OI`",
                "replace":"ৈ"
            },
            {
                "find":"OU`",
                "replace":"ৌ"
            },
            {
                "find":"O`",
                "replace":"ো"
            },
            {
                "find":"OI",
                "replace":"ৈ",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            }
                        ],
                        "replace":"ঐ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"ঐ"
                    }
                ]
            },
            {
                "find":"OU",
                "replace":"ৌ",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            }
                        ],
                        "replace":"ঔ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"ঔ"
                    }
                ]
            },
            {
                "find":"O",
                "replace":"ো",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            }
                        ],
                        "replace":"ও"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"ও"
                    }
                ]
            },
            {
                "find":"phl",
                "replace":"ফ্ল"
            },
            {
                "find":"pT",
                "replace":"প্ট"
            },
            {
                "find":"pt",
                "replace":"প্ত"
            },
            {
                "find":"pn",
                "replace":"প্ন"
            },
            {
                "find":"pp",
                "replace":"প্প"
            },
            {
                "find":"pl",
                "replace":"প্ল"
            },
            {
                "find":"ps",
                "replace":"প্স"
            },
            {
                "find":"ph",
                "replace":"ফ"
            },
            {
                "find":"fl",
                "replace":"ফ্ল"
            },
            {
                "find":"f",
                "replace":"ফ"
            },
            {
                "find":"p",
                "replace":"প"
            },
            {
                "find":"rri`",
                "replace":"ৃ"
            },
            {
                "find":"rri",
                "replace":"ৃ",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            }
                        ],
                        "replace":"ঋ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"ঋ"
                    }
                ]
            },
            {
                "find":"rrZ",
                "replace":"রর‍্য"
            },
            {
                "find":"rry",
                "replace":"রর‍্য"
            },
            {
                "find":"rZ",
                "replace":"র‍্য",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"r"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"y"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"w"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"x"
                            }
                        ],
                        "replace":"্র্য"
                    }
                ]
            },
            {
                "find":"ry",
                "replace":"র‍্য",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"r"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"y"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"w"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"x"
                            }
                        ],
                        "replace":"্র্য"
                    }
                ]
            },
            {
                "find":"rr",
                "replace":"রর",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!vowel"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"r"
                            },
                            {
                                "type":"suffix",
                                "scope":"!punctuation"
                            }
                        ],
                        "replace":"র্"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"r"
                            }
                        ],
                        "replace":"্রর"
                    }
                ]
            },
            {
                "find":"Rg",
                "replace":"ড়্গ"
            },
            {
                "find":"Rh",
                "replace":"ঢ়"
            },
            {
                "find":"R",
                "replace":"ড়"
            },
            {
                "find":"r",
                "replace":"র",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"r"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"y"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"w"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"x"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"Z"
                            }
                        ],
                        "replace":"্র"
                    }
                ]
            },
            {
                "find":"shch",
                "replace":"শ্ছ"
            },
            {
                "find":"ShTh",
                "replace":"ষ্ঠ"
            },
            {
                "find":"Shph",
                "replace":"ষ্ফ"
            },
            {
                "find":"Sch",
                "replace":"শ্ছ"
            },
            {
                "find":"skl",
                "replace":"স্ক্ল"
            },
            {
                "find":"skh",
                "replace":"স্খ"
            },
            {
                "find":"sth",
                "replace":"স্থ"
            },
            {
                "find":"sph",
                "replace":"স্ফ"
            },
            {
                "find":"shc",
                "replace":"শ্চ"
            },
            {
                "find":"sht",
                "replace":"শ্ত"
            },
            {
                "find":"shn",
                "replace":"শ্ন"
            },
            {
                "find":"shm",
                "replace":"শ্ম"
            },
            {
                "find":"shl",
                "replace":"শ্ল"
            },
            {
                "find":"Shk",
                "replace":"ষ্ক"
            },
            {
                "find":"ShT",
                "replace":"ষ্ট"
            },
            {
                "find":"ShN",
                "replace":"ষ্ণ"
            },
            {
                "find":"Shp",
                "replace":"ষ্প"
            },
            {
                "find":"Shf",
                "replace":"ষ্ফ"
            },
            {
                "find":"Shm",
                "replace":"ষ্ম"
            },
            {
                "find":"spl",
                "replace":"স্প্ল"
            },
            {
                "find":"sk",
                "replace":"স্ক"
            },
            {
                "find":"Sc",
                "replace":"শ্চ"
            },
            {
                "find":"sT",
                "replace":"স্ট"
            },
            {
                "find":"st",
                "replace":"স্ত"
            },
            {
                "find":"sn",
                "replace":"স্ন"
            },
            {
                "find":"sp",
                "replace":"স্প"
            },
            {
                "find":"sf",
                "replace":"স্ফ"
            },
            {
                "find":"sm",
                "replace":"স্ম"
            },
            {
                "find":"sl",
                "replace":"স্ল"
            },
            {
                "find":"sh",
                "replace":"শ"
            },
            {
                "find":"Sc",
                "replace":"শ্চ"
            },
            {
                "find":"St",
                "replace":"শ্ত"
            },
            {
                "find":"Sn",
                "replace":"শ্ন"
            },
            {
                "find":"Sm",
                "replace":"শ্ম"
            },
            {
                "find":"Sl",
                "replace":"শ্ল"
            },
            {
                "find":"Sh",
                "replace":"ষ"
            },
            {
                "find":"s",
                "replace":"স"
            },
            {
                "find":"S",
                "replace":"শ"
            },
            {
                "find":"oo`",
                "replace":"ু"
            },
            {
                "find":"oo",
                "replace":"ু",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"উ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"উ"
                    }
                ]
            },
            {
                "find":"o`",
                "replace":""
            },
            {
                "find":"oZ",
                "replace":"অ্য"
            },
            {
                "find":"o",
                "replace":"",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"vowel"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"o"
                            }
                        ],
                        "replace":"ও"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"vowel"
                            },
                            {
                                "type":"prefix",
                                "scope":"exact",
                                "value":"o"
                            }
                        ],
                        "replace":"অ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"অ"
                    }
                ]
            },
            {
                "find":"tth",
                "replace":"ত্থ"
            },
            {
                "find":"t``",
                "replace":"ৎ"
            },
            {
                "find":"TT",
                "replace":"ট্ট"
            },
            {
                "find":"Tm",
                "replace":"ট্ম"
            },
            {
                "find":"Th",
                "replace":"ঠ"
            },
            {
                "find":"tn",
                "replace":"ত্ন"
            },
            {
                "find":"tm",
                "replace":"ত্ম"
            },
            {
                "find":"th",
                "replace":"থ"
            },
            {
                "find":"tt",
                "replace":"ত্ত"
            },
            {
                "find":"T",
                "replace":"ট"
            },
            {
                "find":"t",
                "replace":"ত"
            },
            {
                "find":"aZ",
                "replace":"অ্যা"
            },
            {
                "find":"AZ",
                "replace":"অ্যা"
            },
            {
                "find":"a`",
                "replace":"া"
            },
            {
                "find":"A`",
                "replace":"া"
            },
            {
                "find":"a",
                "replace":"া",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"আ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!exact",
                                "value":"a"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"য়া"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"exact",
                                "value":"a"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"আ"
                    }
                ]
            },
            {
                "find":"i`",
                "replace":"ি"
            },
            {
                "find":"i",
                "replace":"ি",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ই"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ই"
                    }
                ]
            },
            {
                "find":"I`",
                "replace":"ী"
            },
            {
                "find":"I",
                "replace":"ী",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঈ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঈ"
                    }
                ]
            },
            {
                "find":"u`",
                "replace":"ু"
            },
            {
                "find":"u",
                "replace":"ু",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"উ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"উ"
                    }
                ]
            },
            {
                "find":"U`",
                "replace":"ূ"
            },
            {
                "find":"U",
                "replace":"ূ",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঊ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঊ"
                    }
                ]
            },
            {
                "find":"ee`",
                "replace":"ী"
            },
            {
                "find":"ee",
                "replace":"ী",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঈ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"ঈ"
                    }
                ]
            },
            {
                "find":"e`",
                "replace":"ে"
            },
            {
                "find":"e",
                "replace":"ে",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"এ"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"!exact",
                                "value":"`"
                            }
                        ],
                        "replace":"এ"
                    }
                ]
            },
            {
                "find":"z",
                "replace":"য"
            },
            {
                "find":"Z",
                "replace":"্য"
            },
            {
                "find":"y",
                "replace":"্য",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"!consonant"
                            },
                            {
                                "type":"prefix",
                                "scope":"!punctuation"
                            }
                        ],
                        "replace":"য়"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"ইয়"
                    }
                ]
            },
            {
                "find":"Y",
                "replace":"য়"
            },
            {
                "find":"q",
                "replace":"ক"
            },
            {
                "find":"w",
                "replace":"ও",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            },
                            {
                                "type":"suffix",
                                "scope":"vowel"
                            }
                        ],
                        "replace":"ওয়"
                    },
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"consonant"
                            }
                        ],
                        "replace":"্ব"
                    }
                ]
            },
            {
                "find":"x",
                "replace":"ক্স",
                "rules":
                [
                    {
                        "matches":
                        [
                            {
                                "type":"prefix",
                                "scope":"punctuation"
                            }
                        ],
                        "replace":"এক্স"
                    }
                ]
            },
            {
                "find":":`",
                "replace":":"
            },
            {
                "find":":",
                "replace":"ঃ"
            },
            {
                "find":"^`",
                "replace":"^"
            },
            {
                "find":"^",
                "replace":"ঁ"
            },
            {
                "find":",,",
                "replace":"্‌"
            },
            {
                "find":",",
                "replace":","
            },
            {
                "find":"$",
                "replace":"৳"
            },
            {
                "find":"`",
                "replace":""
            }
        ],
        "vowel":"aeiou",
        "consonant":"bcdfghjklmnpqrstvwxyz",
        "casesensitive":"oiudgjnrstyz"
    }
};


/*
    Avro Phonetic word suggestions for Swati.

    This Source Code Form is subject to the terms of the Mozilla Public
    License, v. 2.0. If a copy of the MPL was not distributed with this
    file, You can obtain one at https://mozilla.org/MPL/2.0/.

    Ported to the browser from ibus-avro (https://github.com/sarim/ibus-avro):
    suggestionbuilder.js, dbsearch.js, avroregexlib.js, levenshtein.js,
    autocorrect.js, suffixdict.js and avrodict.js.
    Original Code: jsAvroPhonetic / Avro Keyboard.
    Initial Developers: Rifat Nabi, Mehdi Hasan Khan, Sarim Khan.
    Copyright (C) OmicronLab (http://www.omicronlab.com). All Rights Reserved.

    Changes for Swati keyboard: _tables() added.
    Changes for Swati: GNOME/GLib file storage replaced by browser localStorage,
    UTF-8 helper removed (browser strings are already Unicode), dictionary is
    loaded once from compressed data, implicit globals removed.
*/
var SwatiSuggest = (function () {
  'use strict';
  var Avroparser = OmicronLab.Avro.Phonetic;   // classic Avro Phonetic (jsAvroPhonetic)

  /* ---------- avroregexlib.js: turns a Banglish word into a fuzzy regex over Bangla words ---------- */
  function AvroRegex () {}

AvroRegex.prototype = {
    parse: function(input) {
        var fixed = this._fixString(input);
        var output = "";
        for(var cur = 0; cur < fixed.length; ++cur) {
            var start = cur, end = cur + 1, prev = start - 1;
            var matched = false;

            for(var i = 0; i < this.data.patterns.length; ++i) {
                var pattern = this.data.patterns[i];
                end = cur + pattern.find.length;
                if(end <= fixed.length && fixed.substring(start, end) == pattern.find) {
                    prev = start - 1;
                    if(typeof pattern.rules !== 'undefined') {
                        for(var j = 0; j < pattern.rules.length; ++j) {
                            var rule = pattern.rules[j];
                            var replace = true;

                            var chk = 0;
                            for(var k=0; k < rule.matches.length; ++k) {
                                var match = rule.matches[k];

                                if(match.type === "suffix") {
                                    chk = end;
                                } 
                                // Prefix
                                else {
                                    chk = prev;
                                }

                                // Handle Negative
                                if(typeof match.negative === 'undefined') {
                                    match.negative = false;
                                    if(match.scope.charAt(0) === '!') {
                                        match.negative = true;
                                        match.scope = match.scope.substring(1);
                                    }
                                }

                                // Handle empty value
                                if(typeof match.value === 'undefined') match.value = '';

                                // Beginning
                                if(match.scope === "punctuation") {
                                    if(
                                        ! (
                                            ((chk < 0) && (match.type === "prefix")) || 
                                            ((chk >= fixed.length) && (match.type === "suffix")) || 
                                            this._isPunctuation(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Vowel
                                else if(match.scope === "vowel") {
                                    if(
                                        ! (
                                            (
                                                (chk >= 0 && (match.type === "prefix")) || 
                                                (chk < fixed.length && (match.type === "suffix"))
                                            ) && 
                                            this._isVowel(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Consonant
                                else if(match.scope === "consonant") {
                                    if(
                                        ! (
                                            (
                                                (chk >= 0 && (match.type === "prefix")) || 
                                                (chk < fixed.length && match.type === ("suffix"))
                                            ) && 
                                            this._isConsonant(fixed.charAt(chk))
                                        ) ^ match.negative
                                    ) {
                                        replace = false;
                                        break;
                                    }
                                }
                                // Exact
                                else if(match.scope === "exact") {
                                    var s, e;
                                    if(match.type === "suffix") {
                                        s = end;
                                        e = end + match.value.length;
                                    } 
                                    // Prefix
                                    else {
                                        s = start - match.value.length;
                                        e = start;
                                    }
                                    if(!this._isExact(match.value, fixed, s, e, match.negative)) {
                                        replace = false;
                                        break;
                                    }
                                }
                            }

                            if(replace) {
                                output += rule.replace + "(্[যবম])?(্?)([ঃঁ]?)";
                                cur = end - 1;
                                matched = true;
                                break;
                            }

                        }
                    }
                    if(matched == true) break;

                    // Default
                    output += pattern.replace + "(্[যবম])?(্?)([ঃঁ]?)";
                    cur = end - 1;
                    matched = true;
                    break;
                }
            }

            if(!matched) {
                output += fixed.charAt(cur);
            }
        }
        return this._convertToUnicodeValue(output);
    },
    
    
    _convertToUnicodeValue: function(input){
        var output = '';
        
        
        for (var i = 0; i < input.length; i++){
            var charCode = input.charCodeAt(i);
            if (charCode >= 255){
                output += '\\u0' + charCode.toString(16);
            } else {
                output += input.charAt(i);
            }
        }
        return output;
    },
    
    
    _fixString: function(input) {
        var fixed = '';
        for(var i=0; i < input.length; ++i) {
            var cChar = input.charAt(i);
            if(!this._isIgnore(cChar)) {
                fixed += cChar.toLowerCase();
            }
        }
        return fixed;
    },
    
    
    _isVowel: function(c) {
        return (this.data.vowel.indexOf(c.toLowerCase()) >= 0);
    },
    
    
    _isConsonant: function(c) {
        return (this.data.consonant.indexOf(c.toLowerCase()) >= 0);
    },
    
    
    _isPunctuation: function(c) {
        return (!(this._isVowel(c) || this._isConsonant(c)));
    },
    
    
    _isExact: function(needle, heystack, start, end, not) {
        return ((start >= 0 && end < heystack.length && (heystack.substring(start, end)  === needle)) ^ not);
    },
    
    
    _isIgnore: function(c) {
        return (this.data.ignore.indexOf(c.toLowerCase()) >= 0);
    },
    
    
    data: {
        "patterns":
            [
                {
                    "find":"aa",
                    "replace":"(আ|(য়া)|া|((([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া))((([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া)))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"au",
                    "replace":"(ঔ|ৌ(([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া))([উঊুূ]|(য়[ুূ])))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"az",
                    "replace":"((([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া))((জ|য|(জ়)|([‍‌]?্য)))?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ai",
                    "replace":"(ঐ|ৈ|(([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া))([ইঈিী]|(য়[িী])))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"a",
                    "replace":"(([অএ]্যা?)|[অআএ]|([‍‌]?(্য)?া)|(য়া))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bdh",
                    "replace":"((ব(্?)(ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?)))))|((ব(্?)[দড])(্?)(হ|ঃ|(হ্‌?)))|(ব(্?)[দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bhl",
                    "replace":"(((ভ|(ব(্?)(হ|ঃ|(হ্‌?))))(্?)ল)|(ব(্?)((হ|ঃ|(হ্‌?))(্?)ল))|(ব(্?)(হ|ঃ|(হ্‌?))(্?)ল))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bh",
                    "replace":"(ভ|(ব(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bb",
                    "replace":"(ব(্?)ব?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bd",
                    "replace":"(ব(্?)[দড])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"bv",
                    "replace":"(ব?(্?)ভ)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"b",
                    "replace":"ব",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"chchh",
                    "replace":"((চ্ছ)|((চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))(্?)(((চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))(্?)((হ|ঃ|(হ্‌?)))?)|([চছ](্?)((হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?))))|([চছ](্?)(হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?)))))|((চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))(্?)(চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))(্?)(হ|ঃ|(হ্‌?)))|([চছ](্?)(হ|ঃ|(হ্‌?))(্?)[চছ](্?)(হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"cch",
                    "replace":"(([চছ](্?)(চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?)))))|([চছ](্?)[চছ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"chh",
                    "replace":"(((চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))(্?)((হ|ঃ|(হ্‌?)))?)|([চছ](্?)((হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?))))|([চছ](্?)(হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"cng",
                    "replace":"((চ্ঞ)|([চছ](্?)(ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ)))))|([চছ](্?)[নণঁঙঞং](্?)(গ|(জ্ঞ)))|(([চছ](্?)[নণঁঙঞং])(্?)(গ|(জ্ঞ))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ch",
                    "replace":"(চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ck",
                    "replace":"(ক|([চছ](্?)ক))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"cc",
                    "replace":"([চছ](্?)[চছ]?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"cn",
                    "replace":"([চছ](্?)[নণঁঙঞং])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"c",
                    "replace":"[চছ]",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dhm",
                    "replace":"((([দড](্?)(গ|(জ্ঞ)))(্?)ম)|([দড](্?)((হ|ঃ|(হ্‌?))(্?)ম))|([দড](্?)(হ|ঃ|(হ্‌?))(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dhn",
                    "replace":"(((ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|([দড](্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|([দড](্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dbh",
                    "replace":"(([দড](্?)(ভ|(ব(্?)(হ|ঃ|(হ্‌?)))))|(([দড](্?)ব)(্?)(হ|ঃ|(হ্‌?)))|([দড](্?)ব(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ddh",
                    "replace":"(([দড]?(্?)([দড](্?)(গ|(জ্ঞ))))|(([দড](্?)[দড]?)(্?)(হ|ঃ|(হ্‌?)))|([দড](্?)[দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dgh",
                    "replace":"(([দড](্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|(([দড](্?)(গ|(জ্ঞ)))(্?)(হ|ঃ|(হ্‌?)))|([দড](্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"db",
                    "replace":"([দড](্?)ব)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dd",
                    "replace":"([দড](্?)[দড]?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dg",
                    "replace":"([দড](্?)(গ|(জ্ঞ)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"dh",
                    "replace":"(ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"d",
                    "replace":"[দড]",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ey",
                    "replace":"(এ|ই|ে|(েই)|(এই)|ঈ|ী|(((এ্যা?)|[এে]|([‍‌]?(্য)া)|(য়ে))(য়|(ইয়)|([‍‌]?্য))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ee",
                    "replace":"(ই|ঈ|ি|ী|(য়েই)|(((এ্যা?)|[এে]|([‍‌]?(্য)া)|(য়ে))((এ্যা?)|[এে]|([‍‌]?(্য)া)|(য়ে))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"e",
                    "replace":"((এ্যা?)|[এে]|([‍‌]?(্য)া)|(য়ে))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ff",
                    "replace":"(ফ(্?)ফ?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"f",
                    "replace":"ফ",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ggh",
                    "replace":"((((জ্ঞ)|((গ|(জ্ঞ))(্?)((গ|(জ্ঞ)))?))(্?)(হ|ঃ|(হ্‌?)))|((গ|(জ্ঞ))(্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|((গ|(জ্ঞ))(্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"gdh",
                    "replace":"(((গ|(জ্ঞ))(্?)(ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?)))))|((গ|(জ্ঞ))(্?)[দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ghn",
                    "replace":"(((ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|((গ|(জ্ঞ))(্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"gh",
                    "replace":"(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"gg",
                    "replace":"((জ্ঞ)|((গ|(জ্ঞ))(্?)((গ|(জ্ঞ)))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"g",
                    "replace":"(গ|(জ্ঞ))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"hl",
                    "replace":"((হ|ঃ|(হ্‌?))(্?)ল)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"hh",
                    "replace":"((হ|ঃ|(হ্‌?))(্?)(হ|ঃ|(হ্‌?)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"hm",
                    "replace":"((হ|ঃ|(হ্‌?))(্?)ম)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"hn",
                    "replace":"((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"h",
                    "replace":"(হ|ঃ|(হ্‌?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ia",
                    "replace":"((ঞা)|(([ইঈিী]|(য়[িী]))(([অএ]্যা?)|[আএ]|([‍‌]?(্য)?া)|(য়া))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"i",
                    "replace":"([ইঈিী]|(য়[িী]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"jng",
                    "replace":"((জ্ঞ)|(([জয]|(জ়))(্?)(ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ)))))|(([জয]|(জ়))(্?)[নণঁঙঞং](্?)(গ|(জ্ঞ))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"jjh",
                    "replace":"(((([জয]|(জ়)))?(্?)(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?)))))|(হ্য)|(((হ্য)|(([জয]|(জ়))(্?)(([জয]|(জ়)))?))(্?)(হ|ঃ|(হ্‌?)))|(([জয]|(জ়))(্?)([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"jj",
                    "replace":"((হ্য)|(([জয]|(জ়))(্?)(([জয]|(জ়)))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"jh",
                    "replace":"(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"j",
                    "replace":"([জয]|(জ়))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kshm",
                    "replace":"((((ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ক(্?)[সশষ])(্?)(হ|ঃ|(হ্‌?)))|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)ম)|(ক(্?)(((স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)ম)|([সশষ](্?)((হ|ঃ|(হ্‌?))(্?)ম))|([সশষ](্?)(হ|ঃ|(হ্‌?))(্?)ম)))|((ক(্?)[সশষ])(্?)((হ|ঃ|(হ্‌?))(্?)ম))|(ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)ম)|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kkhm",
                    "replace":"((((ক্ষ)|((ক(্?)ক?)(্?)(হ|ঃ|(হ্‌?)))|(ক?(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?))))(্?)ম)|((ক(্?)ক?)(্?)((হ|ঃ|(হ্‌?))(্?)ম))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?))(্?)ম)|(ক(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?))))(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kshn",
                    "replace":"((((ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ক(্?)[সশষ])(্?)(হ|ঃ|(হ্‌?)))|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|(ক(্?)(((স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|([সশষ](্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|([সশষ](্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং])))|((ক(্?)[সশষ])(্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|(ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kkhn",
                    "replace":"((((ক্ষ)|((ক(্?)ক?)(্?)(হ|ঃ|(হ্‌?)))|(ক?(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|((ক(্?)ক?)(্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং])|(ক(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ksh",
                    "replace":"((ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ক(্?)[সশষ])(্?)(হ|ঃ|(হ্‌?)))|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kkh",
                    "replace":"((ক্ষ)|((ক(্?)ক?)(্?)(হ|ঃ|(হ্‌?)))|(ক?(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kxm",
                    "replace":"((((ক্ষ)|(ক(্?)((ক্স)|(এক্স)|ষ)))(্?)ম)|(ক(্?)(((ক্স)|(এক্স)|ষ)(্?)ম))|(ক(্?)((ক্স)|(এক্স)|ষ)(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kxn",
                    "replace":"((((ক্ষ)|(ক(্?)((ক্স)|(এক্স)|ষ)))(্?)[নণঁঙঞং])|(ক(্?)(((ক্স)|(এক্স)|ষ)(্?)[নণঁঙঞং]))|(ক(্?)((ক্স)|(এক্স)|ষ)(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kh",
                    "replace":"(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kk",
                    "replace":"(ক(্?)ক?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ks",
                    "replace":"(ক(্?)[সশষ])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"kx",
                    "replace":"((ক্ষ)|(ক(্?)((ক্স)|(এক্স)|ষ)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"k",
                    "replace":"ক",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lkh",
                    "replace":"((ল(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|((ল(্?)ক)(্?)(হ|ঃ|(হ্‌?)))|(ল(্?)ক(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lgh",
                    "replace":"((ল(্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|((ল(্?)(গ|(জ্ঞ)))(্?)(হ|ঃ|(হ্‌?)))|(ল(্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lph",
                    "replace":"((ল(্?)(ফ|(প(্?)(হ|ঃ|(হ্‌?)))))|((ল(্?)প)(্?)(হ|ঃ|(হ্‌?)))|(ল(্?)প(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ldh",
                    "replace":"((ল(্?)(ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?)))))|((ল(্?)[দড])(্?)(হ|ঃ|(হ্‌?)))|(ল(্?)[দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lbh",
                    "replace":"((ল(্?)(ভ|(ব(্?)(হ|ঃ|(হ্‌?)))))|((ল(্?)ব)(্?)(হ|ঃ|(হ্‌?)))|(ল(্?)ব(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ll",
                    "replace":"((হ্ল)|(ল?(্?)ল)|(ল(্?)ল))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lk",
                    "replace":"(ল(্?)ক)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lg",
                    "replace":"(ল(্?)(গ|(জ্ঞ)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lp",
                    "replace":"(ল(্?)প)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ld",
                    "replace":"(ল(্?)[দড])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"lb",
                    "replace":"(ল(্?)ব)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"l",
                    "replace":"ল",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mbh",
                    "replace":"((ম(্?)(ভ|(ব(্?)(হ|ঃ|(হ্‌?)))))|((ম(্?)ব)(্?)(হ|ঃ|(হ্‌?)))|(ম(্?)ব(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mph",
                    "replace":"((ম(্?)(ফ|(প(্?)(হ|ঃ|(হ্‌?)))))|((ম(্?)প)(্?)(হ|ঃ|(হ্‌?)))|(ম(্?)প(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mth",
                    "replace":"((ম(্?)(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))|((ম(্?)[তটৎ])(্?)(হ|ঃ|(হ্‌?)))|(ম(্?)[তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mm",
                    "replace":"((হ্ম)|(ম(্?)ম?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mb",
                    "replace":"(ম(্?)ব)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mp",
                    "replace":"(ম(্?)প)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"mt",
                    "replace":"(ম(্?)[তটৎ])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"m",
                    "replace":"ম",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngksh",
                    "replace":"(((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক))(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)((ক(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ক(্?)[সশষ])(্?)(হ|ঃ|(হ্‌?)))|(ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(ক(্?)[সশষ])(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngkkh",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)((ক্ষ)|((ক(্?)ক?)(্?)(হ|ঃ|(হ্‌?)))|(ক?(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|(ক(্?)ক(্?)(হ|ঃ|(হ্‌?)))))|((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক))(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(ক(্?)ক?)(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক(্?)ক(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngch",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?)))))|((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)[চছ])|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)[চছ]))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)[চছ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nggh",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|([নণঁঙঞং](্?)((জ্ঞ)|((গ|(জ্ঞ))(্?)((গ|(জ্ঞ)))?))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)((((জ্ঞ)|((গ|(জ্ঞ))(্?)((গ|(জ্ঞ)))?))(্?)(হ|ঃ|(হ্‌?)))|((গ|(জ্ঞ))(্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|((গ|(জ্ঞ))(্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))|(((ঙ্গ)|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(গ|(জ্ঞ)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)(গ|(জ্ঞ))))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngkx",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)((ক্ষ)|(ক(্?)((ক্স)|(এক্স)|ষ))))|((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক))(্?)((ক্স)|(এক্স)|ষ))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)((ক্ষ)|(ক(্?)((ক্স)|(এক্স)|ষ))))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক(্?)((ক্স)|(এক্স)|ষ)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngjh",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?)))))|((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)([জয]|(জ়)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)([জয]|(জ়))))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngkh",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক(্?)(হ|ঃ|(হ্‌?)))|((((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nsh",
                    "replace":"(([নণঁঙঞং](্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|([নণঁঙঞং](্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ndh",
                    "replace":"(([নণঁঙঞং](্?)(ধ|ঢ|([দড](্?)(হ|ঃ|(হ্‌?)))))|(([নণঁঙঞং](্?)[দড])(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)[দড](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nkh",
                    "replace":"(([নণঁঙঞং](্?)(খ|(ক্ষ)|(ক(্?)(হ|ঃ|(হ্‌?)))))|(((ঙ্ক)|([নণঁঙঞং](্?)ক))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)ক(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nth",
                    "replace":"(([নণঁঙঞং](্?)(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))|(([নণঁঙঞং](্?)[তটৎ])(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)[তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngj",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)([জয]|(জ়)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)([জয]|(জ়))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngm",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ম)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngg",
                    "replace":"((ঙ্গ)|((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)(গ|(জ্ঞ)))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)(গ|(জ্ঞ))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngx",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)((ক্স)|(এক্স)|ষ))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)((ক্স)|(এক্স)|ষ)))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngk",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)ক)|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)ক))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngh",
                    "replace":"((ঙ্ঘ)|([নণঁঙঞং](্?)(ঘ|((গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?)))))|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nch",
                    "replace":"(([নণঁঙঞং](্?)(চ|ছ|([চছ](্?)(হ|ঃ|(হ্‌?)))))|(((ঞ্চ)|([নণঁঙঞং](্?)[চছ]))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)[চছ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"njh",
                    "replace":"(([নণঁঙঞং](্?)(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?)))))|(((ঞ্জ)|([নণঁঙঞং](্?)([জয]|(জ়))))(্?)(হ|ঃ|(হ্‌?)))|([নণঁঙঞং](্?)([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ngc",
                    "replace":"(((ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))(্?)[চছ])|([নণঁঙঞং](্?)(গ|(জ্ঞ))(্?)[চছ]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nc",
                    "replace":"((ঞ্চ)|([নণঁঙঞং](্?)[চছ]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nn",
                    "replace":"((হ্ণ)|(হ্ন)|([নণঁঙঞং](্?)[নণঁঙঞং]?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ng",
                    "replace":"(ঙ|ং|ঞ|(ঙ্গ)|([নণঁঙঞং](্?)(গ|(জ্ঞ))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nk",
                    "replace":"((ঙ্ক)|([নণঁঙঞং](্?)ক))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nj",
                    "replace":"((ঞ্জ)|([নণঁঙঞং](্?)([জয]|(জ়))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nd",
                    "replace":"([নণঁঙঞং](্?)[দড])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"nt",
                    "replace":"([নণঁঙঞং](্?)[তটৎ])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"n",
                    "replace":"[নণঁঙঞং]",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"oo",
                    "replace":"((([উঊুূ]|(য়[ুূ])))|(([ওোঅ]|(অ্য)|(য়ো?))?([ওোঅ]|(অ্য)|(য়ো?))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"oi",
                    "replace":"(ঐ|ৈ|(([ওোঅ]|(অ্য)|(য়ো?))?([ইঈিী]|(য়[িী]))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ou",
                    "replace":"(ঔ|ৌ|(([ওোঅ]|(অ্য)|(য়ো?))?([উঊুূ]|(য়[ুূ]))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"o",
                    "replace":"([ওোঅ]|(অ্য)|(য়ো?))?",
                    "rules":
                    [
                        {
                            "matches":
                            [
                                {
                                    "type":"prefix",
                                    "scope":"punctuation",
                                    "value":"",
                                    "negative":"FALSE"
                                }
                            ],
                            "replace":"([ওোঅ]|(অ্য)|(য়ো?))"
                        }
                    ]
                },
                {
                    "find":"phl",
                    "replace":"(((ফ|(প(্?)(হ|ঃ|(হ্‌?))))(্?)ল)|(প(্?)((হ|ঃ|(হ্‌?))(্?)ল))|(প(্?)(হ|ঃ|(হ্‌?))(্?)ল))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ph",
                    "replace":"(ফ|(প(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"pp",
                    "replace":"(প(্?)প?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"p",
                    "replace":"প",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"qq",
                    "replace":"(ক(্?)ক?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"q",
                    "replace":"ক",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"rri",
                    "replace":"(ঋ|ৃ|(([রড়ঢ়]|(হ্র))([রড়ঢ়]|(হ্র))([ইঈিী]|(য়[িী]))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ri",
                    "replace":"(ঋ|ৃ|(হৃ)|(([রড়ঢ়]|(হ্র))([ইঈিী]|(য়[িী]))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"rh",
                    "replace":"((([রড়ঢ়]|(হ্র)))|(([রড়ঢ়]|(হ্র))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"r",
                    "replace":"([রড়ঢ়]|(হ্র))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"shsh",
                    "replace":"((((স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))?(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|([সশষ](্?)(হ|ঃ|(হ্‌?))(্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ssh",
                    "replace":"(([সশষ]?(্?)(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?)))))|([সশষ](্?)[সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"shm",
                    "replace":"(((স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)ম)|([সশষ](্?)((হ|ঃ|(হ্‌?))(্?)ম))|([সশষ](্?)(হ|ঃ|(হ্‌?))(্?)ম))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"shn",
                    "replace":"(((স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))(্?)[নণঁঙঞং])|([সশষ](্?)((হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))|([সশষ](্?)(হ|ঃ|(হ্‌?))(্?)[নণঁঙঞং]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"ss",
                    "replace":"([সশষ](্?)[সশষ]?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"sh",
                    "replace":"(স|শ|ষ|([সশষ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"s",
                    "replace":"[সশষ]",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"thth",
                    "replace":"((ত্থ)|(((থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))?(্?)(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))|([তটৎ](্?)(হ|ঃ|(হ্‌?))(্?)[তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"tth",
                    "replace":"(([তটৎ]?(্?)(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))|(([তটৎ](্?)[তটৎ]?)(্?)(হ|ঃ|(হ্‌?)))|([তটৎ](্?)[তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"t``",
                    "replace":"ৎ",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"tth",
                    "replace":"(([তটৎ]?(্?)(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?)))))|(([তটৎ](্?)[তটৎ]?)(্?)(হ|ঃ|(হ্‌?)))|([তটৎ](্?)[তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"tt",
                    "replace":"([তটৎ](্?)[তটৎ]?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"th",
                    "replace":"(থ|ঠ|([তটৎ](্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"t",
                    "replace":"[তটৎ]",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"uu",
                    "replace":"(ঊ|ূ|(([উঊুূ]|(য়[ুূ]))(([উঊুূ]|(য়[ুূ])))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"u",
                    "replace":"([উঊুূ]|(য়[ুূ]))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"vv",
                    "replace":"(ভ(্?)ভ?)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"v",
                    "replace":"ভ",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"w",
                    "replace":"(ও|(ওয়)|(্ব))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"xm",
                    "replace":"(((ক্স)|(এক্স)|ষ)(্?)ম)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"xn",
                    "replace":"(((ক্স)|(এক্স)|ষ)(্?)[নণঁঙঞং])",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"x",
                    "replace":"((ক্স)|(এক্স)|ষ)",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"y",
                    "replace":"(য়|(ইয়)|([‍‌]?্য))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"zzh",
                    "replace":"((হ্য)|((জ|য|(জ়)|([‍‌]?্য))(্?)(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?)))))|(((হ্য)|((জ|য|(জ়)|([‍‌]?্য))(্?)((জ|য|(জ়)|([‍‌]?্য)))?))(্?)(হ|ঃ|(হ্‌?)))|((জ|য|(জ়)|([‍‌]?্য))(্?)(জ|য|(জ়)|([‍‌]?্য))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"zh",
                    "replace":"(ঝ|(([জয]|(জ়))(্?)(হ|ঃ|(হ্‌?))))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"zz",
                    "replace":"((হ্য)|((জ|য|(জ়)|([‍‌]?্য))(্?)((জ|য|(জ়)|([‍‌]?্য)))?))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"z",
                    "replace":"(জ|য|(জ়)|([‍‌]?্য))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"0",
                    "replace":"(০|(0)|(শূন্য))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"1",
                    "replace":"(১|(1)|(এক))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"2",
                    "replace":"(২|(2)|(দুই))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"3",
                    "replace":"(৩|(3)|(তিন))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"4",
                    "replace":"(৪|(4)|(চার))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"5",
                    "replace":"(৫|(5)|(পাঁচ))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"6",
                    "replace":"((6)|৬|(ছয়))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"7",
                    "replace":"(৭|(7)|(সাত))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"8",
                    "replace":"(৮|(8)|(আট))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"9",
                    "replace":"(৯|(9)|(নয়))",
                    "rules":
                    [
                    ]
                },
                {
                    "find":"`",
                    "replace":"",
                    "rules":
                    [
                    ]
                }
            ],
            "vowel":"aeiou",
            "consonant":"bcdfghjklmnpqrstvwxyz",
            "ignore":"|()[]{}^$*+?.~!@#%&-_='\";<>/\\,:`"
    }
}

/* --------- */
/* Test code */
/* --------- */
//var __avroRegex = new AvroRegex ();
//print(__avroRegex.parse('a(!k)'));
  var regexServer = new AvroRegex();

  /* ---------- data ---------- */
  var autocorrectdb = {"#:-S":"#:-S","#-o":"#-o","$-)":"$-)","&":"O","(:|":"(:|","*)":"*)","*-:)":"*-:)",":!!":":!!",":-\"":":-\"",":\">":":\">",":#":":#",":-#":":-#",":-$":":-$",":&":":&",":-&":":-&",":(":":(",":'(":":'(",":-(":":-(",":((":":((",":(:)":":(:)",":(|)":":(|)",":)":":)",":-)":":-)",":))":":))",":)]":":)]",":)~":":)~",":)>-":":)>-",":-)>....":":-)>....",":*":":*",":-*":":-*",":/":":/",":-/":":-/",":-?":":-?",":-??":":-??",":-@":":-@",":@)":":@)",":[":":[",":\\":":\\",":]":":]",":^)":":^)",":^o":":^o",":{":":{",":|":":|",":}":":}",":í(":":í(",":<":":<",":-<":":-<",":>":":>",":3":":3",":-9":":-9",":ar!":":ar!",":b":":b",":-b":":-b",":-B":":-B",":-bd":":-bd",":bz":":bz",":c":":c",":-c":":-c",":c)":":c)",":D":":D",":-D":":-D",":-h":":-h",":-j":":-j",":-L":":-L",":O":":O",":-O":":-O",":o)":":o)",":O)":":O)",":o3":":o3",":p":":p",":-p":":-p",":P":":P",":-P":":-P",":-q":":-q",":S":":S",":-S":":-S",":-SS":":-SS",":-t":":-t",":u":":u",":-w":":-w",":x":":x",":X":":X",":-X":":-X",";(":";(",";)":";)",";-)":";-)",";))":";))",";*(":";*(",";]":";]",";^)":";^)",";D":";D",";o_o;":";o_o;","@}-;-'---":"@}-;-'---","[:|]":"[:|]","[-O<":"[-O<","[-X":"[-X","\\,,/":"\\,,/","\\:D/":"\\:D/","\\m/":"\\m/","\\o/":"\\o/","^#(^":"^#(^","^:)^":"^:)^","~:>":"~:>","~O)":"~O)","~X(":"~X(","<):)":"<):)","</3":"</3","<:-P":"<:-P","<=3":"<=3","<=8":"<=8","<3":"<3","<333":"<333","=:)":"=:)","=3":"=3","=D":"=D","=D>":"=D>","=p":"=p","=P":"=P","=P~":"=P~",">.<":">.<",">:(":">:(",">:-(":">:-(",">:)":">:)",">:-)":">:-)",">:/":">:/",">:D<":">:D<",">:P":">:P",">;)":">;)","0:3":"0:3","0_o":"0_o","0-0":"0-0","0w0":"0w0","10th":"10m","1st":"1m","2nd":"2y","3:-O":"3:-O","3rd":"3y","4th":"4rrth","5th":"5m","6th":"6ShTh","7th":"7m","8)":"8)","8-)":"8-)","8-|":"8-|","8-}":"8-}","8->":"8->","8D":"8D","8O":"8O","8th":"8m","8-X":"8-X","9th":"9m","abdomen":"oZabDOmen","academy":"oZakaDemi","access":"oZaxes","account":"oZakaunT","acer":"esar","acharya":"acarrz","action":"oZakSan","active":"oZakTiv","activity":"oZakTiviTi","adapter":"oZaDapTar","add":"oZaD","aditya":"adity","adjust":"oZaDjasT","adobe":"oZaDOb","adrita":"adrrita","adsense":"aZDsens","advertisement":"oZaDvarrTaijmenT","adwords":"oZaD`OyarrDs","aeroplane":"erOplen","africa":"afrika","aids":"eiDs","aingoto":"ain`goto","ainjIbI":"ain`jIbI","ainkanun":"ain`kanun","ainmafik":"ain`mafik","ainmaphik":"ain`maphik","ainmontrI":"ain`montrI","ainmontroNaloy":"ain`montroNaloy","ainmote":"ain`mote","ainmoto":"ain`moto","ainsocib":"ain`socib","ainsommoto":"ain`sommoto","ainsongoto":"ain`songoto","airport":"eyarpOrrT","airtel":"eyarTel","airway":"ear`we","airways":"ear`wej","akbar":"akbor","akkelguRum":"akkel`guRum","aktel":"ekoTel","alarm":"aZlarrm","album":"oZal`bam","algOch":"al`gOch","almari":"al`mari","alOkmala":"alOk`mala","alOkmoy":"alOk`moy","alOksojja":"alOk`sojja","alOksongket":"alOk`songket","alOkstombho":"alOk`stombho","alOkstomvo":"alOk`stomvo","alphabet":"oZalfabeT","alpin":"al`pin","alt":"olT","amartya":"omorrtyo","america":"amerika","american":"amerikan","amrita":"omrrita","ananda":"anond","anandabajar":"anondobajar","anandabazar":"anondobajar","anatomy":"oZanaTomi","and":"oZanD","andhra":"ondhro","angle":"oZangel","anirban":"onirrbaN","aniruddha":"oniruddho","antenna":"oZanTena","antivirus":"aZnTivairas","anurima":"oNurima","apna":"ap`na","apnaapni":"ap`naap`ni","aponkar":"apon`kar","app":"oZap","apple":"oZapol","application":"oZaplikeSan","apply":"aZplai","april":"epril","arab":"arb","arabia":"arob","archive":"arrkaiv","argentina":"arrjenTina","army":"arrmi","article":"arrTikel","artist":"arrTisT","asbenna":"asben`na","asenni":"asen`ni","ashraful":"ash`raful","asia":"eSia","aslam":"as`lam","asle":"as`le","aslen":"as`len","asli":"as`li","asma":"as`ma","asman":"as`man","asmanI":"as`manI","assistant":"oZasisTyanT","association":"oZasOsiyeSan","atm":"eTiem","audio":"oDiO","auditorium":"oDiTOriam","august":"ogasT","australia":"osTreliya","authority":"othoriTi","auto":"oTO","automatic":"oTOmeTik","automobile":"oTOmObail","autopsy":"oTOpsi","avast":"oZavasT","avenue":"oZavenyu","avro":"ovro","avroo":"ovroO","b-(":"b-(","B(":"B(","B)":"B)","B-)":"B-)","babohar":"bybohar","back":"byak","background":"byakgraunD","backspace":"byak`spes","backup":"byak`ap","badminton":"byaDminTon","baksongzom":"bak`songzom","baksongzomI":"bak`songzomI","baksorrboswo":"bak`sorrboswo","ballot":"byaloT","ballygunge":"baligonj","bamfront":"bam`fronT","bampash":"bam`pash","banasree":"bonSrI","banerjee":"byanarrji","bank":"byangk","baseball":"bes,,bol","basu":"bosu","basundhara":"bosundhora","battery":"byaTari","beat":"biT","begum":"begom","bengal":"bengol","bengali":"bengoli","bharat":"bharot","bhattacharya":"voTTacarrz","bhowmik":"vOUmik","bicycle":"baisaikel","bidyut":"bidyut``","bikkhato":"bikhyato","bill":"bil","biochemistry":"bayOkemisTri","biology":"bayOlji","birla":"biRla","birthday":"barrthDe","bismilla":"bis`milla","bismillah":"bis`millah","bismillahir":"bis`millahir","bit":"biT","blackberry":"blyakberi","bloc":"blok","block":"blok","blogger":"blogar","blouse":"blauj","blue":"blu","bluetooth":"bluTuth","board":"bOrrD","bodmaish":"bod`maish","bodmaishi":"bod`maishi","bodmash":"bod`mash","bodmashi":"bod`mashi","bodmayeshi":"bod`mayeshi","bodmejaj":"bod`mejaj","bodmejajI":"bod`mejajI","bodrag":"bod`rag","bodragI":"bod`ragI","bodrul":"bod`rul","bogra":"boguRa","bolbona":"bol`bona","bolenni":"bolen`ni","bollywood":"boliuD","bonna":"bonya","boolean":"bulian","bosenni":"bosen`ni","botany":"bOTani","brake":"brek","brazil":"brajil","brb":"ekTu pore aschi","break":"brek","britain":"briTen","british":"briTiS","britney":"briTni","broadband":"broDbyanD","browser":"braujar","brush":"brash","bsc":"bi`es`si","btv":"biTivi","buddha":"buddho","buddhadeb":"buddhodeb","building":"bilDing","bulb":"balb","bullet":"buleT","bus":"bas","business":"bijnes","button":"baTon","buzz":"baj","byarrtho":"by`rrtho","byay":"by`Y","byrrth":"by`rrth","byrrthta":"by`rrthta","byrrthtay":"by`rrthtay","byte":"baiT","byy":"by`Y","C:":"C:","cable":"keb,,l","cadre":"kyaDar","cake":"kek","cakladar":"cak`ladar","cakranI":"cak`ranI","cakri":"cak`ri","cakribakri":"cak`ribak`ri","cakri-bakri":"cak`ri-bak`ri","cakrihIn":"cak`rihIn","calculator":"kyal`kuleTor","calcutta":"kyal`kaTa","calendar":"kyalenDar","calkata":"kol`kata","calkumRa":"cal`kumRa","calkumRO":"cal`kumRO","call":"kol","camera":"kyamera","campus":"kyampas","canada":"kanaDa","cancel":"kyan`sel","canon":"kyanon","canvas":"kyanvas","capacity":"kyapasiTi","capgeminee":"kyapjemini","capisna":"capis`na","capisne":"capis`ne","capital":"kyapiTal","caplam":"cap`lam","caple":"cap`le","caplei":"cap`lei","caplen":"cap`len","caplo":"cap`lo","caplO":"cap`lO","caps":"kyap,,s","captam":"cap`tam","capte":"cap`te","capten":"cap`ten","capti":"cap`ti","captis":"cap`tis","capture":"kyapcar","card":"karrD","cargo":"karrgO","carrier":"kyariyar","carry":"kyari","cartoon":"karrTun","cassette":"kyaseT","castro":"kastrO","catalog":"kyaTalog","catalogue":"kyaTalog","cd":"siDi","cell":"sel","cent":"senT","century":"sencuri","certificate":"sarrTifikeT","certification":"sarrTifikeSan","chair":"ceyar","chairman":"ceyarmyan","chalk":"cok","chamber":"cembar","chandan":"condon","channel":"cyanel","character":"kyarekTar","charge":"carrj","charger":"carrjar","chatterjee":"cyaTarrji","checkpost":"cekpOsT","check-post":"cekpOsT","chemical":"kemikyal","chemistry":"kemisTri","chennai":"cennai","chicken":"ciken","china":"cayna","chinese":"cainIj","chittagong":"cTrgram","chokkagoj":"chok`kagoj","chokkaTa":"chok`kaTa","chokkaTO":"chok","chokkaTun":"chok","chrome":"krOm","cikmik":"cik`mik","cikmike":"cik`mike","cimney":"cim`ni","cinema":"sinema","circle":"sarrkel","circular":"sarrkular","circus":"sarrkas","city":"siTi","citycell":"siTisel","civil":"sivil","class":"klas","clear":"kliyar","click":"klik","clip":"klip","clipboard":"klipbOrrD","close":"klOj","close-up":"klOs-ap","club":"klab","cm":"semi.`","coach":"kOc","coal":"kOl","code":"kOD","coin":"koyen","college":"kolej","comilla":"kumilla","comment":"komenT","commerce":"komarrs","commercial":"komarrshial","commission":"komish`n","committee":"komiTi","community":"komiuniTi","compaq":"kom`pyak","complain":"kom`plein","computer":"kompiuTar","computing":"kompiuTing","conductor":"konDakTor","conference":"konfarens","configuration":"konfigareshon","congress":"kong`gres","consortium":"konsorrTiam","control":"konTrOl","convert":"konvarrT","converter":"konvarrTar","cookie":"kuki","copy":"kpi","copyright":"kpiraiT","correct":"karekT","council":"kaunsil","courier":"kZuriyar","court":"kOrrT","courtship":"kOrrTSip","coxsbajar":"koxbajar","cpi":"sipi`ai","cpm":"sipiem","crack":"kryak","cream":"krim","credit":"kreDiT","crest":"kresT","cricket":"krikeT","cricketer":"krikeTar","crime":"kraim","criminal":"kriminal","cross":"kros","crystal":"krisTal","css":"sies`es","cuba":"kiuba","current":"karenT","cursor":"karrsor","custom":"kasTm","cycle":"saikel","d'-'":"d'-'","D:":"D:","d:-)":"d:-)","D:<":"D:<","D-:<":"D-:<","D;":"D;","d'_'":"d'_'","d'_'b":"d'_'b","D<":"D<","D=":"D=","D8":"D8","dairy":"Deyari","darjeeling":"darrjiling","dashboard":"DyaSbOrrD","d'-'b":"d'-'b","dead":"DeD","debbhokti":"deb`bhokti","debbhokto":"deb`bhokto","debit":"DebiT","debug":"Dibag","december":"Disembor","default":"DifolT","define":"Difain","definite":"DefiniT","definitely":"DefineTli","definition":"DefineSan","defragment":"Difryag`menT","defragmenter":"Difryag`menTar","degree":"Digri","delete":"DiliT","delhi":"dilli","delivery":"Delivari","dell":"Del","dentist":"DenTisT","design":"Dijain","designer":"Dijainar","desktop":"DeksTp","detective":"DiTekTiv","developar":"Developar","developer":"Developar","development":"DevelopmenT","device":"Divais","dhaka":"Dhaka","dhUmpan":"dhUm`pan","dhUmpayI":"dhUm`payI","dialog":"Daylog","dialogue":"Daylog","diamond":"DaymonD","diary":"Dayeri","dictionary":"Dik`shonarI","diesel":"Dijel","digicam":"Dijikyam","digit":"DijiT","digital":"DijiTal","dingoto":"din`goto","dinkal":"din`kal","dinman":"din`man","dinmane":"din`mane","dinmojur":"din`mojur","dinner":"Dinar","diplay":"Disople","director":"DirekTor","directx":"DirekT-x","disk":"Disk","display":"Dis`ple","dissection":"DisekSan","dj":"Dije","djuice":"Dijyus","doctor":"Daktar","document":"DokumenT","documents":"DokumenTs","Dogmog":"Dog`mog","dOkandar":"dOkan`dar","dOkandari":"dOkan`dari","dOkla":"dOk`la","dollar":"Dolar","domain":"DOmein","dongle":"Dongol","doshombar":"doshom`bar","doSombar":"doSom`bar","download":"DaunlOD","dr.":"dr.","Dr.":"Dr.","DR.":"DR.","draft":"Draf,,T","drawing":"Droying","dreamweaver":"Drim`wevar","drive":"Draiv","driver":"Draivar","drug":"Drag","dur":"dUr","durga":"durrga","dutch":"Dac","dutt":"dotto","dutta":"dotto","dvd":"DiviDi","DX":"DX","earth":"arrth","east":"isT","easy":"iji","edit":"eDiT","edition":"eDishon","editor":"eDiTor","eid":"Id","einstein":"ainsTain","ekhonkar":"ekhon`kar","ekkal":"ek`kal","ekkalIn":"ek`kalIn","ekkendrIyo":"ek`kendrIyo","ekkotha":"ek`kotha","ekla":"ek`la","ekmatra":"ek`matra","ekmatro":"ek`matro","ekmatrrik":"ek`matrrik","ekmon":"ek`mon","ekmona":"ek`mona","ekmot":"ek`mot","ekmotalombI":"ek`motalombI","ekmukh":"ek`mukh","ekmukhI":"ek`mukhI","ekmukhIkoroN":"ek`mukhIkoroN","ekmukhO":"ek`mukhO","ekrob":"ek`rob","ekrOkha":"ek`rOkha","ekrokom":"ek`rokom","ekrokombhabe":"ek`rokom`bhabe","ekrokomvabe":"ek`rokom`vabe","ekrotti":"ek`rotti","ekrUp":"ek`rUp","eksathe":"ek`sathe","eksonge":"ek`songe","eksthan":"ek`sthan","ekTa":"ek`Ta","ekTaka":"ek`Taka","ektal":"ek`tal","ektala":"ek`tala","ekTana":"ek`Tana","ekTane":"ek`Tane","ekTao":"ek`Tao","ektara":"ek`tara","ekTi":"ek`Ti","ektil":"ek`til","ektola":"ek`tola","ektolay":"ek`tolay","ektomo":"ek`tomo","ektontrI":"ek`tontrI","ektontro":"ek`tontro","ektoro":"ek`toro","ektorofa":"ek`torofa","ektoropha":"ek`toropha","ekTu":"ek`Tu","ekTuk":"ek`Tuk","ekTuku":"ek`Tuku","election":"ilekSan","electric":"ilekTrik","electrical":"ilekTrikyal","electricity":"ilekTrisiTi","electronic":"ilekTronik","electronics":"ilekTroniks","email":"imeil","e-mail":"i-mel","emirates":"emireT,,s","emni":"em`ni","emnikore":"em`nikore","emnitoro":"em`nitoro","emnivabe":"em`nivabe","emonki":"emon`ki","emonTa":"emon`Ta","emonTi":"emon`Ti","emontoro":"emon`toro","empire":"empayar","encoding":"en`kODing","end":"enD","engine":"injin","engineer":"injiniyar","engineering":"injiniyaring","england":"inglyanD","english":"inglish","enrique":"en`rik","enter":"enTar","entrance":"enTrans","entries":"enTrij,,","entry":"enTri","epsiode":"episOD","epson":"ep`son","erricson":"erik`san","etc":"ityadi","etyadi":"ityadi","euro":"iurO","europe":"iurOp","event":"ivenT","everest":"evaresT","excel":"exel","exchange":"xcenj","exercise":"exarsaij","explorer":"explOrar","express":"xpres","extension":"xTensan","fa^ktal":"fa^k`tal","facebook":"feisbuk","fantasy":"fyanTasi","fashion":"fyashan","father":"fadar","fatna":"fat`na","february":"februarI","fedora":"feDOra","feed":"feeD","felbe":"fel`be","felben":"fel`ben","felbi":"fel`bi","felbo":"fel`bo","fellam":"fel`lam","felle":"fel`le","fellen":"fel`len","felleo":"fel`leo","felli":"fel`li","fello":"fel`lo","feynman":"fain`myan","fiction":"fikSan","file":"fail","filter":"filTar","final":"fainal","finance":"fainans","find":"fainD","fine":"fain","finki":"fin`ki","firefox":"fayarfox","firenni":"firen`ni","firewire":"fayar`war","fitna":"fit`na","fixed":"fixD","flash":"flyaS","flickr":"flik,,r","floppy":"flopi","flyover":"flaiOvar","folder":"fOlDar","footage":"fuTej","football":"fuTbol","forensic":"forensik","form":"forrm","format":"formyaT","forum":"fOram","forward":"for`warrD","fossil":"fosil","fossils":"fosil,,s","foundation":"faunDeshon","fountain":"faunTen","france":"frans","freeware":"freeOyZar","friend":"frenD","front":"fronT","frontpage":"fronTpej","fulbabu":"ful`babu","fulbagan":"ful`bagan","fulkopi":"ful`kopi","fund":"fanD","fuslanO":"fus`lanO","fusle":"fus`le","fusliye":"fus`liye","fuzzy":"faji","galgolpo":"gal`golpo","gallery":"gyalari","galmondo":"gal`mondo","game":"gem","gamla":"gam`la","gandhi":"gandhI","ganesh":"goNeS","ganguly":"ganguli","ganI":"gganI","gargi":"garrgI","gariahat":"goRiahaT","gatarrthe":"ggatarrthe","gates":"geT,,s","gautam":"gOUtom","gb":"jibi","generation":"jenareSon","geography":"jiografi","george":"jorrj","german":"jarrman","germany":"jarrmani","ghagra":"ghag`ra","ghapla":"ghap`la","ghora":"ghORa","ghori":"ghoRi","ghosh":"ghOSh","ghumanni":"ghuman`ni","ghurenni":"ghuren`ni","gilTi":"gil`Ti","girl":"garrl","github":"giT`hab","gland":"glyanD","glass":"glas","global":"glObal","globalisation":"glObalaijeSan","globalization":"glObalaijeSan","gmail":"jimeil","gObre":"gOb`re","gogoncarI":"gogon`carI","gogoncor":"gogon`cor","gogoncumbI":"gogon`cumbI","gogonsporrshI":"gogon`sporrshI","gOlgal":"gOl`gal","gOlmal":"gOl`mal","gOlmele":"gOl`mele","gOlmoric":"gOl`moric","gOlpata":"gOl`pata","gomes":"gOmej","good":"gooD","google":"googol","government":"govorrn`menT","grasnalI":"gras`nalI","great":"greT","greece":"grIs","greenland":"grInlyanD","group":"grup","guard":"garrD","gubre":"gub`re","guharoy":"guhoray","guhathakurata":"guhThakurota","guide":"gaiD","gujrat":"guj`rat","gunda":"gunDa","gynaecology":"gainekOloji","ha^Tenni":"ha^Ten`ni","hack":"hyak","haj":"hoj","hall":"hol","hamla":"ham`la","hanger":"hyaNggar","haora":"haORa","haque":"hok","hard":"harrD","harddisk":"harrDoDisk","hardware":"harrD`OyZar","harmonium":"harmOniam","harry":"hyari","hature":"hatuRe","head":"heD","health":"hel,,th","heart":"harrT","heatsink":"hiTsink","hekmot":"hek`mot","hell":"hel","helper":"helpar","hertz":"harrj","hi-fi":"hai-fai","hifi":"haifai","highfive":"haifaiv","history":"hisTri","hitler":"hiTlar","hmm":"hum","hockey":"hoki","hokkotha":"hok`kotha","hollywood":"holiuD","home":"hOm","hostel":"hOsTel","hotel":"hOTel","hotkey":"hoT-ki","howra":"haORa","howrah":"haORa","hp":"eicpi","html":"eicTiem`el","human":"hiumyan","hyderabad":"hayderabad","hydrojen":"haiDrOjen","hype":"haip","I-)":"I-)","ibm":"aibiem","icon":"aikon","idiot":"iDiyoT","ie":"aii","image":"imej","imageready":"imej`reDi","imageshack":"imejSyak","imambaRi":"imam`baRi","imandar":"iman`dar","imandarI":"iman`darI","imranur":"im`ranur","inch":"inci","inches":"inci","include":"inokluD","indhondata":"indhon`data","indhondatrI":"indhon`datrI","india":"inDia","indian":"inDian","indradeep":"indrodIp","info":"infO","information":"inforrmeSon","infrared":"infrareD","injection":"injekshan","input":"inpuT","install":"insTol","institute":"insiTiuT","insurance":"in`siOrens","insure":"insiOr","interface":"inTarfes","international":"inTarnyashonal","internet":"inTarneT","iphone":"aifOn","ipod":"aipoD","ipad":"aipyaD","plus":"plas","iron":"ayron","islam":"is`lam","island":"ailyanD","italy":"iTali","item":"aiTem","itihaslekhok":"itihas`lekhok","jabe":"zabe","jalpaiguri":"jol`paiguRi","jamrul":"jam`rul","janenna":"janen`na","jantam":"jan`tam","jante":"jan`te","janten":"jan`ten","janti":"jan`ti","janto":"jan`to","january":"januarI","je":"ze","jeans":"jin,,s","jedin":"zedin","jehetu":"zehetu","jekhan":"zekhan","jemon":"zemon","jet":"jeT","jholkacche":"jhol`kacche","jholkacchilo":"jhol`kacchilo","jholkani":"jhol`kani","jholkanO":"jhol`kanO","jholmol":"jhol`mol","jholmole":"jhol`mole","jibon":"jIbon","jodi":"zodi","joint":"joyenT","jokhon":"zokhon","jonno":"jonyo","jOsna":"jZOt``sna","josna":"jZOt``sna","jOsnamoy":"jZOt``snamoy","josnamoy":"jZOt``snamoy","jOsnarat":"jZOt``snarat","josnarat":"jZOt``snarat","jOsnaratri":"jZOt``snaratri","josnaratri":"jZOt``snaratri","journalism":"jarrnalijm","journalist":"jarrnalisT","jukti":"zukti","july":"julai","jyoti":"jyOti","jyotirmoy":"jyOtirrmoy","jyatirmoy":"jyOtirrmoy","jyatirmay":"jyOtirrmoy","jZOt``snarater":"jZOt``snarater","kaktal":"kak`tal","kaktalIyo":"kak`talIyo","kalbela":"kal`bela","kalbilombe":"kal`bilombe","kalbilombo":"kal`bilombo","kalbOISakhI":"kal`bOISakhI","kalbOIshakhI":"kal`bOIshakhI","kalbOSekhI":"kal`bOSekhI","kalbOshekhI":"kal`bOshekhI","kalke":"kal`ke","kalkrome":"kal`krome","kalprobahe":"kal`probahe","kalprobaho":"kal`probaho","kalprobhab":"kal`probhab","kalprovab":"kal`provab","kalpuruSh":"kal`puruSh","kalrat":"kal`rat","kalratri":"kal`ratri","kalratrire":"kal`ratrire","kamla":"kam`la","kamra":"kam`ra","kangkhito":"kaNgkkhito","kankaTa":"kan`kaTa","kankhaRa":"kan`khaRa","kankO":"kan`kO","kartik":"karrttik","kasba":"kosba","katrani":"kat`rani","katranO":"kat`ranO","kb":"kebi","key":"kee","keyboard":"kibOrrD","keypad":"kI-pyaD","khanni":"khan`ni","kharagpur":"khoRgpur","khelenni":"khelen`ni","khetre":"kkhetre","khetro":"kkhetro","khetrobisheSh":"kkhetrobisheSh","khetrofol":"kxetrofol","khoda":"khOda","khoma":"kxoma","khoti":"kkhoti","khotibriddhi":"kkhotibrriddhi","khotibrriddhi":"kkhotibrriddhi","khotikor":"kkhotikor","khulbe":"khul`be","khulben":"khul`ben","khulbO":"khul`bO","khullam":"khul`lam","khulle":"khul`le","khullen":"khul`len","khulli":"khul`li","kilbil":"kil`bil","kilbile":"kil`bile","kilo":"kilO","kingdom":"kingDom","kintam":"kin`tam","kinte":"kin`te","kinten":"kin`ten","kinti":"kin`ti","kipTa":"kip`Ta","kipTami":"kip`Tami","kipTamO":"kip`TamO","kisu":"kichu","kisui":"kichui","kitchen":"kicen","km":"kimi.`","kobji":"kob`ji","kolkarkhana":"kol`karkhana","kolkata":"kol`kata","kolkobja":"kol`kobja","kolkol":"kol`kol","kolkollOl":"kol`kollOl","kolkonTh":"kol`konTh","kollaN":"kolyaN","kollaNpur":"kolyaNpur","kolma":"kol`ma","kolombaj":"kolom`baj","kolombajI":"kolom`bajI","kOmolmoti":"kOmol`moti","kompokkhe":"kom`pokkhe","konjuspona":"konjus`pona","konkon":"kon`kon","konkonani":"kon`konani","konkone":"kon`kone","konokmoy":"konok`moy","konokmukuT":"konok`mukuT","konokmukuTe":"konok`mukuTe","kOnTa":"kOn`Ta","kOnTi":"kOn`Ti","korenni":"koren`ni","korrtitto":"korrtrritwo","korrtobbo":"korrtobyo","kosrot":"kos`rot","kosrote":"kos`rote","kosroter":"kos`roter","kosrotI":"kos`rotI","koththo":"kothyo","kotokkhani":"kotok`khani","kotokTa":"kotok`Ta","koyekTa":"koyek`Ta","koyekTi":"koyek`Ti","kukkhato":"kukhyato","kulgorima":"kul`gorima","kulgorrbe":"kul`gorrbe","kulgorrbo":"kul`gorrbo","kulgOUrob":"kul`gOUrob","kulgOUrobe":"kul`gOUrobe","kulguru":"kul`guru","kulkaminI":"kul`kaminI","kulkolonker":"kul`kolonker","kulkolonkI":"kul`kolonkI","kulkolonkinI":"kul`kolonkinI","kulkolonko":"kul`kolonko","kulkonya":"kul`konya","kulkuc":"kul`kuc","kulkuca":"kul`kuca","kulkucO":"kul`kucO","kulkul":"kul`kul","kulTa":"kul`Ta","L-)":"L-)","lab":"lyab","lace":"les","lane":"len","language":"lyanguyej","lansdown":"lyansDaun","laptop":"lyap`Top","lassi":"lacchi","launch":"lonc","lawrence":"lorens","lawyer":"loiyar","layer":"leyar","layout":"le`auT","lbw":"el`biDobliu","lcd":"elsiDi","lecture":"lekcar","legal":"ligal","lenovo":"lenOvO","letter":"leTar","letterhead":"leTarheD","lg":"elji","library":"laibreri","life":"laif","light":"laiT","line":"lain","linkin":"lin,,kin","linux":"linax","live":"laiv","llb":"el.`el.`bi","lobby":"lobi","local":"lOkal","location":"lOkeSan","lock":"lok","logic":"lojik","logical":"lojikal","logo":"lOgO","loklok":"lok`lok","london":"lonDon","lotion":"lOSan,,","lounge":"launj","lunch":"lanc","luxury":"laxari","m.b.b.s":"em.`bi.`bi.`es","mac":"myak","macintosh":"myakin`TOsh","machine":"meSin","macro":"myakrO","maddox":"myaDox","magazine":"myagajin","magistrate":"myajisTreT","maharashtra":"moharaShTr","mahatma":"mhatma","mail":"meil","maitreyee":"mOItreyI","majumdar":"mojumdar","maldah":"maldoh","mall":"mol","mallik":"mollik","mallika":"mollika","mamata":"momota","mamla":"mam`la","mamtaj":"momtaj","management":"myanejmenT","manager":"myanejar","managing":"myanejing","mandela":"myanDela","mangOUrob":"man`gOUrob","manmohan":"mon`mOhon","mansommoto":"man`sommoto","mante":"man`te","manten":"man`ten","manti":"man`ti","manto":"man`to","maradona":"maradOna","march":"marrc","market":"marrkeT","markin":"marrkin","marksbad":"marrk`sbad","marx":"marrks","massenger":"mesenjar","matador":"myaTaDor","maths":"myath,,s","maximize":"myaximaij","maximum":"myaximam","mb":"em`bi","mbbs":"em`bi`bi`es","md.":"emDi.`","mechanic":"mekanik","mechanical":"mekanikyal","mechanism":"mekanijm","media":"miDia","medical":"meDikel","medicine":"meDisin","medinipur":"medinIpur","medium":"miDiam","member":"membar","memory":"memOri","mercedes":"marrsiDij","mess":"mes","message":"mesej","messenger":"mesenjar","metric":"meTrik","mexico":"mexikO","micro":"maikrO","microbiology":"maikrObayOloji","microphone":"maikrOfOn","microscope":"maikrOskOp","microsoft":"maikrOsofT","military":"miliTari","mill":"mil","minimize":"minimaij","minimum":"minimam","minister":"minisTar","minus":"mainas","ml":"mili.`","mm":"mimi.`","mms":"em`em`es","mobile":"mObail","mohot":"mohot``","money":"mani","monitor":"moniTor","mongolbar":"mongol`bar","mongolgIt":"mongol`gIt","mongolgroh":"mongol`groh","mongolgroho":"mongol`groho","mongolia":"mongOlia","mongolkamI":"mongol`kamI","mongolkamona":"mongol`kamona","mongolkarI":"mongol`karI","mongolkariNI":"mongol`kariNI","mongolkor":"mongol`kor","mongolmoy":"mongol`moy","morgue":"morrg","morning":"morrning","mother":"madar","motherboard":"madarbOrrD","motor":"mOTor","motorolla":"moTOrOla","mou":"mOU","mount":"maunT","mouse":"maus","mouth":"mauth","movie":"mubhi","mozilla":"mOjila","mrigoya":"mrrigoya","mrinmoy":"mrrinmoy","ms":"em`es","msn":"em`es`en","muffler":"maf,,lar","mukherjee":"mukharrji","multimedia":"malTimiDia","munmun":"mun`mun","museum":"miujiam","music":"miujik","mutton":"maTn","my":"mai","myanmar":"mayan`mar","mymensingh":"moymonosing`h","myspace":"maispes","nakkan":"nak`kan","nakkaTa":"nak`kaTa","nakkhot":"nak`khot","namaskar":"nomoskar","namenni":"namen`ni","nandigram":"nondIgram","napkin":"nyapkin","narayan":"narayN","national":"nyashonal","native":"neTiv","naxal":"noxal","naxalbari":"noxal`baRi","nazmun":"najmun","negro":"nigrO","net":"neT","network":"neT`warrk","new":"niu","news":"niuj","newspaper":"niujpepar","newyork":"niuiyorrk","next":"nexT","nicobar":"nikObar","nidankal":"nidan`kal","nidankale":"nidan`kale","night":"naiT","nimokharam":"nimok`haram","nimokharami":"nimok`harami","niponwave":"nipon`Oyebh","nobel":"nObel","nobombar":"nobom`bar","nojrana":"noj`rana","nokia":"nOkia","nokri":"nok`ri","nolkUp":"nol`kUp","nonsense":"non,,sens","nOnta":"nOn`ta","norokkunDe":"norok`kunDe","norokkunDo":"norok`kunDo","north":"norrth","norton":"norTn","norway":"nor`we","note":"nOT","notebook":"nOTbuk","notepad":"nOTpyaD","notes":"nOT,,s","notification":"nOTifikeSan","nouka":"nOUka","november":"novembor","noyongOcor":"noyon`gOcor","noyonjol":"noyon`jol","noyonkON":"noyon`kON","noyonmoNi":"noyon`moNi","noyonronjon":"noyon`ronjon","noyonsnigdhokor":"noyon`snigdhokor","noyontara":"noyon`tara","noyontaray":"noyon`taray","ntfs":"en`Ti`ef`es","number":"nambar","numeric":"niumerik","nurse":"narrs","nylon":"nailon","o...o":"o...o","O:)":"O:)","O:-)":"O:-)","o_o":"o_o","O_o":"O_o","O_O":"O_O","o-+":"o-+","o=>":"o=>","o->":"o->","o0o":"o0o","O3O":"O3O","obyrrtho":"oby`rrtho","october":"okTObor","odolbodol":"odol`bodol","offic":"ofis","office":"ofis","officer":"ofisar","ogganjonito":"oggan`jonito","oggankrrito":"oggan`krrito","oggantimir":"oggan`timir","ogotta":"ogotya","Ojondar":"Ojon`dar","ok":"Oke","Ok":"Oke","OK":"Oke","okalbarrdhokyo":"okal`barrdhokyo","okalborrShoN":"okal`borrShoN","okalbrriddho":"okal`brriddho","okalbrriShTi":"okal`brriShTi","Okalotnama":"Okalot`nama","Okalotnamate":"Okalot`namate","Okalotnamay":"Okalot`namay","okaTmUrrkho":"okaT`mUrrkho","okaTTo":"okaTyo","okollaN":"okolyaN","okorrtobbo":"okorrtobyo","okoththo":"okothyo","Olkopi":"Ol`kopi","olokmegh":"olok`megh","OlTanO":"Ol`TanO","olympic":"olimpik","omicronlab":"Omikronlyab","Omicronlab":"Omikronlyab","omlanmukh":"omlan`mukh","omlanmukhe":"omlan`mukhe","Omra":"Om`ra","Omrah":"Om`rah,,","oncolprobhab":"oncol`probhab","oncolprovab":"oncol`provab","onekTa":"onek`Ta","onkontuli":"onkon`tuli","onkontulika":"onkon`tulika","onolborrShI":"onol`borrShI","onolborrShoN":"onol`borrShoN","ononna":"ononya","ononno":"ononyo","onudbayI":"onudwayI","onudbeg":"onudweg","onudbigno":"onudwigno","onujjol":"onujjwol","O-O":"O-O","open":"Open","openoffice":"Open`ofis","operating":"opareTing","operation":"opareSan","opomangrostho":"opoman`grostho","opomanjonok":"opoman`jonok","opomanjonokvabe":"opoman`jonokvabe","opomankor":"opoman`kor","optical":"opTikal","option":"op`shon","options":"op`shon,,s","optionti":"op`shon`Ti","orange":"orenj","original":"orijinal","orkut":"orrkuT","orkutbaj":"orrkuTbaj","orkuting":"orrkuTing","orrthat":"orrthat``","os":"Oes","OS":"Oes","osabdhan":"osab`dhan","osabdhane":"osab`dhane","osabdhanI":"osab`dhanI","osabdhanota":"osab`dhanota","oShTombar":"oShTom`bar","osonkho":"osongkhyo","ostacolgamI":"ostacol`gamI","ostacolgoto":"ostacol`goto","otopor":"ot:por","ounce":"auns","out":"auT","outbox":"auTbox","outline":"auTlain","over":"Obhar","overhead":"OvarheD","ovyasmoto":"ovyas`moto","OwO":"OwO","oxford":"oxfOrrD","oxygen":"oxijen","oyoncolon":"oyon`colon","oyonkal":"oyon`kal","pack":"pyak","paediatric":"peDiaTrik","paediatrics":"peDiaTriks","page":"peij","pagla":"pag`la","paglami":"pag`lami","paglamO":"pag`lamO","paglI":"pag`lI","paint":"peinT","painting":"peinTing","palki":"pal`ki","palki-behara":"pal`ki-behara","palmtop":"pamTp","palokmata":"palok`mata","palokmatar":"palok`matar","palta":"palTa","palTa":"pal`Ta","palTanO":"pal`TanO","palTay":"pal`Tay","palTe":"pal`Te","palTi":"pal`Ti","palTiye":"pal`Tiye","pancayet":"poncayet","panel":"pyanel","panroto":"pan`roto","pant":"pyanT","panty":"pyanTi","pappUNyo":"pap`pUNyo","pargana":"porgoNa","park":"parrk","parker":"parrkar","partha":"parrth","partition":"parrTiSon","party":"parrTi","paShaNmoy":"paShaN`moy","patel":"pyaTel","patent":"peTenT","pathology":"pyatholoji","patrika":"potrika","pause":"poj","pc":"pisi","pencil":"pensil","pentagon":"penTagon","perfume":"parfium","pervez":"parrvej","petro":"peTrO","petrol":"peTrOl","pha^ktal":"pha^k`tal","pharmacology":"farrmakOloji","pharmacy":"farrmesi","phatna":"phat`na","phelbe":"phel`be","phelben":"phel`ben","phelbi":"phel`bi","phelbo":"phel`bo","phellam":"phel`lam","phelle":"phel`le","phellen":"phel`len","phelleo":"phel`leo","phelli":"phel`li","phello":"phel`lo","phinki":"phin`ki","phirenni":"phiren`ni","phitna":"phit`na","phone":"fOn","phonetic":"phoneTik","photo":"phTO","photocopy":"fTOkpi","photoshop":"fTOshop","php":"pieicpi","phulbabu":"phul`babu","phulbabura":"phul`babura","phulbagan":"phul`bagan","phulkopi":"phul`kopi","phuslanO":"phus`lanO","phusle":"phus`le","phusliye":"phus`liye","physics":"fijik,,s","picnic":"piknik","picture":"pikcar","piracy":"pairesi","pirate":"paireT","place":"ples","plane":"plen","plate":"pleT","play":"ple","player":"plear","plug":"plag","point":"poyenT","pOkhraj":"pOkh`raj","police":"puliS","political":"poliTikal","politics":"poliTix","poncombar":"poncom`bar","poRenni":"poRen`ni","porjonto":"porrzonto","poroborti":"poroborrtI","port":"pOrrT","portable":"pOrrTeb`l","portugal":"porrtugal","poScimbongo":"poScim`bongo","poshcimbangla":"poshcim`bangla","poshcimbongo":"poshcim`bongo","poshcimbong":"poshcim`bongo","post":"pOsT","postmortem":"pOsTmorrTem","postpaid":"pOsTpeD","potter":"poTar","pound":"paunD","power":"paOyar","powerpoint":"paOyarpoyenT","prabir":"probIr","pradesh":"prodeS","pranab":"pr`N`b","pratiti":"protIti","pregnancy":"preg`nyansi","pregnant":"preg`nyanT","prepaid":"pripeD","presentation":"prejenTeSan","president":"presiDenT","press":"pres","preview":"priviu","prime":"praim","print":"prinT","printer":"prinTar","prize":"praij","processor":"prosesor","product":"prODakT","production":"prODakshn","professional":"prOfes`nal","professor":"prOfesor","profile":"prOfail","program":"prOgram","programme":"prOgram","programming":"prOgraming","progress":"prOgres","project":"prOjekT","projector":"prOjekTor","prokashman":"prokash`man","prokaSman":"prokaS`man","properties":"proparrTij","property":"proparrTi","prothombar":"prothom`bar","prottasha":"protyasha","prottutponnomoti":"protyut``ponnomoti","proyojon":"proyOjon","proyOjonmafik":"proyOjon`mafik","proyOjonmaphik":"proyOjon`maphik","proyOjonmoto":"proyOjon`moto","publish":"pab`liS","publisher":"pab`liSar","pulse":"pal,,s","qB-)":"qB-)","race":"res","racing":"resing","rack":"ryak","racket":"ryakeT","radio":"reDiO","ragging":"ryaging","rail":"rel","railline":"rel`lain","railway":"rel`we","railways":"rel`wej","rajarshi":"rajorrShi","rajat":"rojot","rajpat":"rajpaT","rakhenni":"rakhen`ni","ranabir":"roNobIr","rape":"rep","rashtrapati":"raShTrpoti","rastrapati":"raShTrpoti","raw":"r'","reader":"riDar","recent":"risenT","reception":"risepSan","receptionist":"risepSanisT","recipe":"resipi","recycle":"risaikel","referee":"refaree","refresh":"rifreS","register":"rejisTar","registration":"rejisTreSan","relgaRi":"rel`gaRi","reliance":"rilayens","rellain":"rel`lain","relpoth":"rel`poth","relpothe":"rel`pothe","relpother":"rel`pother","remote":"rimOT","remove":"rimuv","repair":"ripeyar","replace":"riples","resize":"risaij","resolution":"rejOliuSan","restaurant":"resTurenT","rhombus":"rombos","richard":"ricarrD","right":"raiT","rights":"raiT,,s","ringtone":"ringTOn","rituparna":"rrituporrNa","rizwanur":"rij`wanur","rObbar":"rOb`bar","robot":"rOboT","rodon":"rOdon","rOgmukti":"rOg`mukti","rOgmukto":"rOg`mukto","rohman":"roh`man","ronaldinho":"rOnalDinhO","ronaldo":"rOnalDO","rong":"roNg","ronger":"roNger","route":"ruT","row":"rO","rriNgrahI":"rriN`grahI","rriNgrohIta":"rriN`grohIta","rriNgrohoN":"rriN`grohoN","rriNgrostho":"rriN`grostho","rriNmOcon":"rriN`mOcon","rriNmukti":"rriN`mukti","rriNmukto":"rriN`mukto","rss":"ar.`es.`es","RSS":"ar.`es.`es","rubber":"rabar","rugby":"ragbi","rumpa":"rUmpa","rupam":"rUpom","russia":"raSia","sabdhan":"sab`dhan","sabdhanI":"sab`dhanI","sabdhanota":"sab`dhanota","sabyasaci":"sobysacI","saint":"senT","saltlake":"solTlek","samla":"sam`la","samlan":"sam`lan","samlanO":"sam`lanO","samlao":"sam`lao","samna":"sam`na","samnasamni":"sam`nasam`ni","samna-samni":"sam`na-sam`ni","samne":"sam`ne","samni":"sam`ni","samsung":"syamsaNg","sanitary":"syaniTari","sanjana":"sonjona","saptarshi":"soptorrShi","saraswati":"soroswtI","saswata":"SaSwot","satej":"sotej","sauce":"sos","saudi":"sOUdi","saurav":"sOUrobh","save":"sev","scanner":"skyanar","scholar":"skolar","school":"skul","science":"sayens","scooter":"skuTar","scotch":"skoc","scotland":"skoTlyanD","scrap":"skryap","screen":"skreen","scroll":"skrol","scrollbar":"skrol`bar","sealda":"Sialda","sealdah":"Sialdoh","search":"sarrc","sekhetre":"sekkhetre","select":"silekT","semi-final":"semi-fainal","sengupta":"sen`gupt","september":"sepTembor","serial":"sirial","series":"sirij","service":"sarrvis","services":"sarrvises","session":"seSan","set":"seT","setting":"seTing","settings":"seTings,,","sexy":"sexi","shampoo":"shyampu","shanghai":"sang`hai","shankar":"Sonkor","shantiniketan":"Santiniketon","shapla":"shap`la","sharatchandra":"Sorot``condro","share":"sheyar","sharma":"Sorrma","shift":"shifT","shirt":"sharrT","shobdaho":"shob`daho","shobdahok":"shob`dahok","shobdahon":"shob`dahon","shobdeho":"shob`deho","shock":"Sk","shocker":"Skar","shoe":"Su","ShOloana":"ShOlo`ana","shOnni":"shOn`ni","shopping":"Soping","shorot":"shorot``","shortcut":"SorrTkaT","shounak":"SOUnok","show":"SO","shreyasee":"SreysI","shreyasi":"SreysI","shunno":"shunyo","shunnota":"shunyota","shuntam":"shun`tam","shunte":"shun`te","shunten":"shun`ten","shunti":"shun`ti","siddhartha":"siddharrth","siemens":"simens","sign":"sain","signature":"sig`necar","siliguri":"SiliguRi","sIlmOhor":"sIl`mOhor","simanto":"sImant","singapore":"singapur","singh":"sing`h","sir":"syar","site":"saiT","size":"saij","skirt":"skarrT","slide":"slaiD","small":"smol","smart":"smarrT","sms":"es`em`es","Sobdaho":"Sob`daho","Sobdahok":"Sob`dahok","Sobdahon":"Sob`dahon","Sobdeho":"Sob`deho","sobji":"sob`ji","sobkhetre":"sobkxetre","sobkhetro":"sobkxetro","soft":"sofT","software":"sofT`OyZar","soldier":"sOljar","somadhanTi":"somadhan`Ti","somak":"sOmok","sOmbar":"sOm`bar","somen":"sOmen","sommanjonok":"somman`jonok","sommankor":"somman`kor","somrat":"somraT","sonali":"sOnali","sonar":"sOnar","sondha":"sondhya","sondhamaloti":"sondhyamaloti","SOnni":"SOn`ni","sony":"soni","soptombar":"soptom`bar","sot":"sot``","sotti":"sotyi","sotto":"sotyo","soumya":"sOUmyo","soumyajyoti":"sOUmyjyOti","sound":"saunD","source":"sOrrs","south":"sauth","space":"spes","speaker":"spikar","spider":"spaiDar","sports":"spOrrTs","spy":"spai","spycam":"spaikyam","spyware":"spaiOyZar","square":"skOyar","sri":"shrI","srijani":"SrIjonI","srikanta":"SrIkant","srilanka":"SrIlonka","sriman":"shrIman","srimati":"shrImti","srizon":"srrijon","stamp":"sTyamp","stand":"sTyanD","standard":"sTZanDarrD","star":"sTar","start":"sTarrT","states":"sTeT,,s","status":"sTyaTas","steam":"sTim","steering":"sTiaring","sthankalpatro":"sthan`kal`patro","stick":"sTik","stock":"sTk","stool":"sTul","street":"sTriT","string":"sTring","stupid":"sTupiD","style":"sTail","subarna":"suborrNa","subhodip":"shuvodIp","subject":"sab`jekT","suchitra":"sucitra","sudoku":"suDOku","suitcase":"suTkes","suite":"sZuT","suman":"sumon","sumana":"sumona","superman":"suparmyan","support":"sapOrrT","surf":"sarrf","surgery":"sarrjari","swarnendu":"sworrnendu","sweater":"sOyeTar","sweety":"suiTi","swiss":"suis","switch":"suic","sydney":"siDni","syria":"siria","system":"sisTem","T.T":"T.T","T_T":"T_T","tab":"Tyab","tabla":"tob`la","table":"Tebil","tagore":"TegOr","tajmahal":"tajmohol","Takri":"Tak`ri","Talbahana":"Tal`bahana","talgach":"tal`gach","talk":"Tk","talkana":"tal`kana","talmafik":"tal`mafik","talmaphik":"tal`maphik","TalmaTal":"Tal`maTal","talmoto":"tal`moto","talpata":"tal`pata","talpatar":"tal`patar","talpatay":"tal`patay","talpotre":"tal`potre","talpotrer":"tal`potrer","talpotro":"tal`potro","tamali":"tomali","tank":"Tyank","tarzan":"Tarjan","task":"Task","taskbar":"Taskbar","tata":"TaTa","tax":"Tyax","taxi":"Tyaxi","team":"Tim","tech":"Tek","technician":"TekniSian","technology":"TeknOlji","techpointer":"TekpoyenTar","telephone":"TeliphOn","telescope":"TeliskOp","teletalk":"TeliTk","television":"TeliviSan","temni":"tem`ni","temnibhabe":"tem`nibhabe","temnikore":"tem`nikore","temnivabe":"tem`nivabe","temporary":"TempOrari","tennis":"Tenis","testimonial":"TesTimOniyal","text":"TexT","textmate":"TexT`meT","textbox":"TexTbox","textile":"TexTail","tft":"TiefTi","thakenni":"thaken`ni","thaklam":"thak`lam","thakle":"thak`le","thaklo":"thak`lo","Thakrun":"Thak`run","thaktam":"thak`tam","thakte":"thak`te","thakten":"thak`ten","thakti":"thak`ti","thakur":"Thakur","Thandi":"Than`di","Thandidi":"Than`didi","theater":"thiyeTar","Thikmoto":"Thik`moto","ThikThik":"Thik`Thik","ThonThon":"Thon`Thon","ThonThone":"Thon`Thone","threat":"threT","TikTik":"Tik`Tik","TikTiki":"Tik`Tiki","tilottoma":"tilOttoma","time":"Taim","times":"Taim,,s","tingun":"tin`gun","tinjon":"tin`jon","tinjona":"tin`jona","tinkal":"tin`kal","tinrokom":"tin`rokom","tinTa":"tin`Ta","tinTaka":"tin`Taka","tinTane":"tin`Tane","tinTanei":"tin`Tanei","tinTi":"tin`Ti","tintin":"Tin`Tin","Tips":"Tip`s","Tipsohi":"Tip`sohi","Tipsoi":"Tip`soi","TipTip":"Tip`Tip","titanic":"TaiTanik","tobla":"tob`la","tohfa":"tOhfa","toirI":"tOIrI","tokhonkar":"tokhon`kar","toklif":"tok`lif","tokliph":"tok`liph","tokma":"tok`ma","toktok":"tok`tok","TokTok":"Tok`Tok","toktoke":"tok`toke","tokyo":"TOkiyO","tollygunge":"Taligonj","Tolmol":"Tol`mol","tolpeT":"tol`peT","TolTol":"Tol`Tol","TolTole":"Tol`Tole","tomato":"TomeTO","tOmra":"tOm`ra","tOmrai":"tOm`rai","tOmrao":"tOm`rao","tOmratO":"tOm`ratO","tonic":"Tnik","TonTon":"Ton`Ton","TonTonani":"Ton`Tonani","TonTone":"Ton`Tone","tool":"Tool","toolbar":"Tul`bar","tools":"Tuls","torolbuddhi":"torol`buddhi","torolmoti":"torol`moti","torolprokrriti":"torol`prokrriti","torrent":"TorenT","TosTos":"Tos`Tos","TosTosa":"Tos`Tosa","TosTose":"Tos`Tose","total":"TOTal","touchpad":"TacpyaD","touchscreen":"TacskrIn","toufik":"tOUfik","tourism":"Tyurij,,m","tourist":"TyurisT","town":"Taun","tower":"TaoYar","toyota":"ToyOTa","tractor":"TryakTor","trademark":"TreDmarrk","traffic":"Trafik","train":"Tren","trapezium":"Trapijiam","tray":"Tre","trinamul":"trriNomUl","trouser":"Traujar","truck":"Trak","tsunami":"sunami","TT_TT":"TT_TT","tube":"Tiub","tubelight":"Tiub`laiT","Tukra":"Tuk`ra","TukragulO":"Tuk`ragulO","TukraTa":"Tuk`raTa","TukraTakra":"Tuk`raTak`ra","Tukra-Takra":"Tuk`ra-Tak`ra","TukraTi":"Tuk`raTi","Tukri":"Tuk`ri","Tukrite":"Tuk`rite","TukTak":"Tuk`Tak","TukTuke":"Tuk`Tuke","tumpa":"Tumpa","TunTun":"Tun`Tun","TunTuni":"Tun`Tuni","TusTus":"Tus`Tus","TusTusa":"Tus`Tusa","TusTuse":"Tus`Tuse","tv":"Tivi","twitter":"TuiTar","type":"Taip","typing":"Taiping","tyre":"Tayar","uae":"iuei","udbayI":"udwayI","udbek":"udwek","udbigno":"udwigno","uddOg":"udyOg","ujjol":"ujjwol","ulTa":"ul`Ta","ulTanO":"ul`TanO","ulTapalTa":"ul`Tapal`Ta","ulTapiTh":"ul`TapiTh","ulTapiThe":"ul`TapiThe","ulTaroth":"ul`Taroth","ulTarothe":"ul`Tarothe","ulTe":"ul`Te","ulTO":"ul`TO","ulTOpoth":"ul`TOpoth","ulTOroth":"ul`TOroth","under":"anDar","underpant":"anDarpyanT","unibijoy":"iunibijoy","unicode":"iunikOD","uninstall":"an`insTl","union":"iuniyon","unit":"iuniT","united":"iunaiTeD","university":"iunivarrsiTi","update":"apDeT","uponyaskar":"uponyas`kar","uponyaslekhok":"uponyas`lekhok","uponyasrocoyita":"uponyas`rocoyita","ups":"iupies","urine":"iurin","uRonconDI":"uRon`conDI","usb":"iuesbi","user":"iujar","uShno":"uShNo","uThenni":"uThen`ni","utkoT":"ut``koT","utrai":"ut`rai","utralam":"ut`ralam","utralen":"ut`ralen","utrali":"ut`rali","utralO":"ut`ralO","utranO":"ut`ranO","utse":"ut``se","utser":"ut``ser","utso":"ut``so","uttamkumar":"uttomkumar","v.v":"v.v","valobastam":"valobas`tam","valobaste":"valobas`te","valobasten":"valobas`ten","valobasti":"valobas`ti","valobasto":"valobas`to","vasha":"vaSha","version":"varrson","victoria":"vikTOriya","video":"viDio","view":"viu","violin":"vayOlin","virtual":"varrcuyal","vodafone":"vODafOn","volume":"volium","voumik":"vOUmik","wait":"weT","wallpaper":"wal`pepar","warming":"warrming","warning":"warrning","webcam":"Oyebkyam","webmaster":"webmasTar","webpage":"Oyebpej","website":"websaiT","weight":"weT","wellington":"welingTon","west":"wesT","wheel":"huil","whisky":"huiski","wifi":"waifai","wiki":"uiki","wikipedia":"uikipeDia","winamp":"uinaZmp","window":"uinDO","windows":"uinDOj","windscreen":"uinDskrIn","wine":"wain","wipro":"uiprO","wireless":"warles","with":"uith","word":"OarrD","wordpad":"OarrDpyaD","wordpress":"warrDpres","world":"warrlD","wow":"waw","writer":"raiTar","x-(":"x-(","X(":"X(","X_X":"X_X","X3":"X3","xD":"xD","XD":"XD","xerox":"jerox","xhtml":"x`eicTiem`el","xml":"x`em`el","xcode":"xkOD","xp":"xpi","yard":"yarrD","year":"iyar","youtube":"iuTiub","zaman":"jaman","zanni":"zan`ni","zemni":"zem`ni","zemnibhabe":"zem`nibhabe","zemnikore":"zem`nikore","zemnivabe":"zem`nivabe","zia":"jia","zitu":"jitu","zOgandar":"zOgan`dar","zOgandarI":"zOgan`darI","zokhonkar":"zokhon`kar","zokhontokhon":"zokhon`tokhon","zompUrI":"zom`pUrI"};
  var suffixDict = {"e":"ে","r":"র","y":"য়","o":"ও","i":"ই","eo":"েও","ei":"েই","er":"ের","gon":"গণ","ke":"কে","ro":"রও","ri":"রই","ra":"রা","re":"রে","te":"তে","yo":"য়ও","yi":"য়ই","ye":"য়ে","shob":"সব","sob":"সব","ta":"টা","ti":"টি","shoho":"সহ","soho":"সহ","der":"দের","digo":"দিগ","ero":"েরও","eri":"েরই","era":"েরা","ere":"েরে","ete":"েতে","gono":"গণও","goni":"গণই","gone":"গণে","keo":"কেও","kei":"কেই","rao":"রাও","rai":"রাই","reo":"রেও","rei":"রেই","teo":"তেও","tei":"তেই","yeo":"য়েও","yei":"য়েই","yer":"য়ের","kul":"কুল","shobo":"সবও","shobi":"সবই","shobe":"সবে","shokol":"সকল","sobo":"সবও","sobi":"সবই","sobe":"সবে","sokol":"সকল","tao":"টাও","tai":"টাই","tar":"টার","tay":"টায়","tio":"টিও","tii":"টিই","tir":"টির","shohoo":"সহও","shohoi":"সহই","sohoo":"সহও","sohoi":"সহই","tuk":"টুক","gun":"গুণ","dero":"দেরও","deri":"দেরই","dige":"দিগে","digoo":"দিগও","digoi":"দিগই","erao":"েরাও","erai":"েরাই","ereo":"েরেও","erei":"েরেই","eteo":"েতেও","etei":"েতেই","goneo":"গণেও","gonei":"গণেই","goner":"গণের","gonke":"গণকে","gula":"গুলা","guli":"গুলি","gulo":"গুলো","yero":"য়েরও","yeri":"য়েরই","yera":"য়েরা","yere":"য়েরে","yete":"য়েতে","borgo":"বর্গ","borrgo":"বর্গ","gonra":"গণরা","khana":"খানা","khani":"খানি","kulo":"কুলও","kuli":"কুলই","kule":"কুলে","mala":"মালা","raji":"রাজি","razi":"রাজি","shobeo":"সবেও","shobei":"সবেই","shober":"সবের","shobke":"সবকে","shokolo":"সকলও","shokoli":"সকলই","shokole":"সকলে","shomuho":"সমূহ","sobeo":"সবেও","sobei":"সবেই","sober":"সবের","sobke":"সবকে","sokolo":"সকলও","sokoli":"সকলই","sokole":"সকলে","somuho":"সমূহ","take":"টাকে","taro":"টারও","tari":"টারই","tare":"টারে","tate":"টাতে","tayo":"টায়ও","tayi":"টায়ই","tike":"টিকে","tiro":"টিরও","tiri":"টিরই","tire":"টিরে","tite":"টিতে","mulok":"মূলক","shuchok":"সূচক","shucok":"সূচক","suchok":"সূচক","sucok":"সূচক","gaca":"গাছা","gacha":"গাছা","gachha":"গাছা","gachhi":"গাছি","gachi":"গাছি","gaci":"গাছি","tuko":"টুকও","tuki":"টুকই","tuke":"টুকে","tuku":"টুকু","guno":"গুণও","guni":"গুণই","derke":"দেরকে","digeo":"দিগেও","digei":"দিগেই","diger":"দিগের","digoke":"দিগকে","digore":"দিগরে","gonero":"গণেরও","goneri":"গণেরই","gonkeo":"গণকেও","gonkei":"গণকেই","gulao":"গুলাও","gulai":"গুলাই","gulan":"গুলান","gular":"গুলার","gulio":"গুলিও","gulii":"গুলিই","gulir":"গুলির","guloo":"গুলোও","guloi":"গুলোই","gulor":"গুলোর","yerao":"য়েরাও","yerai":"য়েরাই","yereo":"য়েরেও","yerei":"য়েরেই","yeteo":"য়েতেও","yetei":"য়েতেই","borge":"বর্গে","borgoo":"বর্গও","borgoi":"বর্গই","borrge":"বর্গে","borrgoo":"বর্গও","borrgoi":"বর্গই","brindo":"বৃন্দ","brrindo":"বৃন্দ","gonrao":"গণরাও","gonrai":"গণরাই","khanao":"খানাও","khanai":"খানাই","khanar":"খানার","khanay":"খানায়","khaner":"খানের","khanio":"খানিও","khanii":"খানিই","khanir":"খানির","kuleo":"কুলেও","kulei":"কুলেই","kuler":"কুলের","kulke":"কুলকে","malao":"মালাও","malai":"মালাই","malar":"মালার","malay":"মালায়","punjo":"পুঞ্জ","rajio":"রাজিও","rajii":"রাজিই","rajir":"রাজির","razio":"রাজিও","razii":"রাজিই","shobero":"সবেরও","shoberi":"সবেরই","shobkeo":"সবকেও","shobkei":"সবকেই","shokoleo":"সকলেও","shokolei":"সকলেই","shokoler":"সকলের","shokolke":"সকলকে","shokolre":"সকলরে","shomuhe":"সমূহে","shomuhoo":"সমূহও","shomuhoi":"সমূহই","sobero":"সবেরও","soberi":"সবেরই","sobkeo":"সবকেও","sobkei":"সবকেই","sokoleo":"সকলেও","sokolei":"সকলেই","sokoler":"সকলের","sokolke":"সকলকে","sokolre":"সকলরে","somuhe":"সমূহে","somuhoo":"সমূহও","somuhoi":"সমূহই","takeo":"টাকেও","takei":"টাকেই","tareo":"টারেও","tarei":"টারেই","tateo":"টাতেও","tatei":"টাতেই","tikeo":"টিকেও","tikei":"টিকেই","tireo":"টিরেও","tirei":"টিরেই","titeo":"টিতেও","titei":"টিতেই","bises":"বিশেষ","bishesh":"বিশেষ","jatio":"জাতীয়","jatiyo":"জাতীয়","muloko":"মূলকও","muloki":"মূলকই","shuchoko":"সূচকও","shuchoki":"সূচকই","shucoko":"সূচকও","shucoki":"সূচকই","suchoko":"সূচকও","suchoki":"সূচকই","sucoko":"সূচকও","sucoki":"সূচকই","gacao":"গাছাও","gacai":"গাছাই","gacar":"গাছার","gachao":"গাছাও","gachai":"গাছাই","gachar":"গাছার","gachhao":"গাছাও","gachhai":"গাছাই","gachhar":"গাছার","gachhio":"গাছিও","gachhii":"গাছিই","gachhir":"গাছির","gachio":"গাছিও","gachii":"গাছিই","gachir":"গাছির","gacio":"গাছিও","gacii":"গাছিই","gacir":"গাছির","tukeo":"টুকেও","tukei":"টুকেই","tuker":"টুকের","tukke":"টুককে","tukre":"টুকরে","tukte":"টুকতে","tukuo":"টুকুও","tukui":"টুকুই","tukun":"টুকুন","tukur":"টুকুর","guner":"গুণের","gunke":"গুণকে","gunre":"গুণরে","dara":"দ্বারা","derkeo":"দেরকেও","derkei":"দেরকেই","digero":"দিগেরও","digeri":"দিগেরই","digere":"দিগেরে","digete":"দিগেতে","digokeo":"দিগকেও","digokei":"দিগকেই","digoreo":"দিগরেও","digorei":"দিগরেই","dwara":"দ্বারা","gulake":"গুলাকে","gulano":"গুলানও","gulani":"গুলানই","gularo":"গুলারও","gulari":"গুলারই","gulate":"গুলাতে","gulike":"গুলিকে","guliro":"গুলিরও","guliri":"গুলিরই","gulite":"গুলিতে","guloke":"গুলোকে","guloro":"গুলোরও","gulori":"গুলোরই","gulote":"গুলোতে","korrtrrik":"কর্তৃক","kortrik":"কর্তৃক","borgeo":"বর্গেও","borgei":"বর্গেই","borger":"বর্গের","borgoke":"বর্গকে","borrgeo":"বর্গেও","borrgei":"বর্গেই","borrger":"বর্গের","borrgoke":"বর্গকে","brinde":"বৃন্দে","brindoo":"বৃন্দও","brindoi":"বৃন্দই","brrinde":"বৃন্দে","brrindoo":"বৃন্দও","brrindoi":"বৃন্দই","khanake":"খানাকে","khanaro":"খানারও","khanari":"খানারই","khanare":"খানারে","khanate":"খানাতে","khanayo":"খানায়ও","khanayi":"খানায়ই","khanero":"খানেরও","khaneri":"খানেরই","khanete":"খানেতে","khanike":"খানিকে","khaniro":"খানিরও","khaniri":"খানিরই","khanire":"খানিরে","khanite":"খানিতে","kulero":"কুলেরও","kuleri":"কুলেরই","kulkeo":"কুলকেও","kulkei":"কুলকেই","malake":"মালাকে","malaro":"মালারও","malari":"মালারই","malara":"মালারা","malate":"মালাতে","malayo":"মালায়ও","malayi":"মালায়ই","mondoli":"মণ্ডলী","punje":"পুঞ্জে","punjoo":"পুঞ্জও","punjoi":"পুঞ্জই","rajike":"রাজিকে","rajiro":"রাজিরও","rajiri":"রাজিরই","rajira":"রাজিরা","rajite":"রাজিতে","shokolero":"সকলেরও","shokoleri":"সকলেরই","shokolera":"সকলেরা","shokolkeo":"সকলকেও","shokolkei":"সকলকেই","shokolreo":"সকলরেও","shokolrei":"সকলরেই","shomuheo":"সমূহেও","shomuhei":"সমূহেই","shomuher":"সমূহের","shomuhoke":"সমূহকে","shomuhore":"সমূহরে","shomuhote":"সমূহতে","sokolero":"সকলেরও","sokoleri":"সকলেরই","sokolera":"সকলেরা","sokolkeo":"সকলকেও","sokolkei":"সকলকেই","sokolreo":"সকলরেও","sokolrei":"সকলরেই","somuheo":"সমূহেও","somuhei":"সমূহেই","somuher":"সমূহের","somuhoke":"সমূহকে","somuhore":"সমূহরে","somuhote":"সমূহতে","biseso":"বিশেষও","bisesi":"বিশেষই","bishesho":"বিশেষও","bisheshi":"বিশেষই","jatioo":"জাতীয়ও","jatioi":"জাতীয়ই","jatiyoo":"জাতীয়ও","jatiyoi":"জাতীয়ই","shorup":"স্বরূপ","shworup":"স্বরূপ","sorup":"স্বরূপ","sworup":"স্বরূপ","gacake":"গাছাকে","gacaro":"গাছারও","gacari":"গাছারই","gacare":"গাছারে","gacate":"গাছাতে","gachake":"গাছাকে","gacharo":"গাছারও","gachari":"গাছারই","gachare":"গাছারে","gachate":"গাছাতে","gachhake":"গাছাকে","gachharo":"গাছারও","gachhari":"গাছারই","gachhare":"গাছারে","gachhate":"গাছাতে","gachhike":"গাছিকে","gachhiro":"গাছিরও","gachhiri":"গাছিরই","gachhire":"গাছিরে","gachhite":"গাছিতে","gachike":"গাছিকে","gachiro":"গাছিরও","gachiri":"গাছিরই","gachire":"গাছিরে","gachite":"গাছিতে","gacike":"গাছিকে","gaciro":"গাছিরও","gaciri":"গাছিরই","gacire":"গাছিরে","gacite":"গাছিতে","tukero":"টুকেরও","tukeri":"টুকেরই","tukkeo":"টুককেও","tukkei":"টুককেই","tukreo":"টুকরেও","tukrei":"টুকরেই","tukteo":"টুকতেও","tuktei":"টুকতেই","tukuke":"টুকুকে","tukuno":"টুকুনও","tukuni":"টুকুনই","tukune":"টুকুনে","tukuro":"টুকুরও","tukuri":"টুকুরই","tukure":"টুকুরে","tukute":"টুকুতে","gunero":"গুণেরও","guneri":"গুণেরই","gunkeo":"গুণকেও","gunkei":"গুণকেই","gunreo":"গুণরেও","gunrei":"গুণরেই","darao":"দ্বারাও","darai":"দ্বারাই","digereo":"দিগেরেও","digerei":"দিগেরেই","digeteo":"দিগেতেও","digetei":"দিগেতেই","dwarao":"দ্বারাও","dwarai":"দ্বারাই","gulakeo":"গুলাকেও","gulakei":"গুলাকেই","gulaner":"গুলানের","gulateo":"গুলাতেও","gulatei":"গুলাতেই","gulikeo":"গুলিকেও","gulikei":"গুলিকেই","guliteo":"গুলিতেও","gulitei":"গুলিতেই","gulokeo":"গুলোকেও","gulokei":"গুলোকেই","guloteo":"গুলোতেও","gulotei":"গুলোতেই","korrtrriko":"কর্তৃকও","korrtrriki":"কর্তৃকই","kortriko":"কর্তৃকও","kortriki":"কর্তৃকই","borgero":"বর্গেরও","borgeri":"বর্গেরই","borgera":"বর্গেরা","borgokeo":"বর্গকেও","borgokei":"বর্গকেই","borrgero":"বর্গেরও","borrgeri":"বর্গেরই","borrgera":"বর্গেরা","borrgokeo":"বর্গকেও","borrgokei":"বর্গকেই","brindeo":"বৃন্দেও","brindei":"বৃন্দেই","brinder":"বৃন্দের","brindoke":"বৃন্দকে","brindora":"বৃন্দরা","brrindeo":"বৃন্দেও","brrindei":"বৃন্দেই","brrinder":"বৃন্দের","brrindoke":"বৃন্দকে","brrindora":"বৃন্দরা","khanakeo":"খানাকেও","khanakei":"খানাকেই","khanareo":"খানারেও","khanarei":"খানারেই","khanateo":"খানাতেও","khanatei":"খানাতেই","khaneteo":"খানেতেও","khanetei":"খানেতেই","khanikeo":"খানিকেও","khanikei":"খানিকেই","khanireo":"খানিরেও","khanirei":"খানিরেই","khaniteo":"খানিতেও","khanitei":"খানিতেই","malakeo":"মালাকেও","malakei":"মালাকেই","malarao":"মালারাও","malarai":"মালারাই","malateo":"মালাতেও","malatei":"মালাতেই","mondolio":"মণ্ডলীও","mondolii":"মণ্ডলীই","mondolir":"মণ্ডলীর","punjeo":"পুঞ্জেও","punjei":"পুঞ্জেই","punjer":"পুঞ্জের","punjoke":"পুঞ্জকে","punjora":"পুঞ্জরা","punjote":"পুঞ্জতে","rajikeo":"রাজিকেও","rajikei":"রাজিকেই","rajirao":"রাজিরাও","rajirai":"রাজিরাই","rajiteo":"রাজিতেও","rajitei":"রাজিতেই","shokolerao":"সকলেরাও","shokolerai":"সকলেরাই","shomuhero":"সমূহেরও","shomuheri":"সমূহেরই","shomuhokeo":"সমূহকেও","shomuhokei":"সমূহকেই","shomuhoreo":"সমূহরেও","shomuhorei":"সমূহরেই","shomuhoteo":"সমূহতেও","shomuhotei":"সমূহতেই","sokolerao":"সকলেরাও","sokolerai":"সকলেরাই","somuhero":"সমূহেরও","somuheri":"সমূহেরই","somuhokeo":"সমূহকেও","somuhokei":"সমূহকেই","somuhoreo":"সমূহরেও","somuhorei":"সমূহরেই","somuhoteo":"সমূহতেও","somuhotei":"সমূহতেই","bishishto":"বিশিষ্ট","bisisto":"বিশিষ্ট","shorupo":"স্বরূপও","shorupi":"স্বরূপই","shworupo":"স্বরূপও","shworupi":"স্বরূপই","sorupo":"স্বরূপও","sorupi":"স্বরূপই","sworupo":"স্বরূপও","sworupi":"স্বরূপই","gacakeo":"গাছাকেও","gacakei":"গাছাকেই","gacareo":"গাছারেও","gacarei":"গাছারেই","gacateo":"গাছাতেও","gacatei":"গাছাতেই","gachakeo":"গাছাকেও","gachakei":"গাছাকেই","gachareo":"গাছারেও","gacharei":"গাছারেই","gachateo":"গাছাতেও","gachatei":"গাছাতেই","gachhakeo":"গাছাকেও","gachhakei":"গাছাকেই","gachhareo":"গাছারেও","gachharei":"গাছারেই","gachhateo":"গাছাতেও","gachhatei":"গাছাতেই","gachhikeo":"গাছিকেও","gachhikei":"গাছিকেই","gachhireo":"গাছিরেও","gachhirei":"গাছিরেই","gachhiteo":"গাছিতেও","gachhitei":"গাছিতেই","gachikeo":"গাছিকেও","gachikei":"গাছিকেই","gachireo":"গাছিরেও","gachirei":"গাছিরেই","gachiteo":"গাছিতেও","gachitei":"গাছিতেই","gacikeo":"গাছিকেও","gacikei":"গাছিকেই","gacireo":"গাছিরেও","gacirei":"গাছিরেই","gaciteo":"গাছিতেও","gacitei":"গাছিতেই","tukukeo":"টুকুকেও","tukukei":"টুকুকেই","tukuneo":"টুকুনেও","tukunei":"টুকুনেই","tukuner":"টুকুনের","tukunke":"টুকুনকে","tukunre":"টুকুনরে","tukureo":"টুকুরেও","tukurei":"টুকুরেই","tukuteo":"টুকুতেও","tukutei":"টুকুতেই","gulanero":"গুলানেরও","gulaneri":"গুলানেরই","borgerao":"বর্গেরাও","borgerai":"বর্গেরাই","borrgerao":"বর্গেরাও","borrgerai":"বর্গেরাই","brindero":"বৃন্দেরও","brinderi":"বৃন্দেরই","brindera":"বৃন্দেরা","brindokeo":"বৃন্দকেও","brindokei":"বৃন্দকেই","brindorao":"বৃন্দরাও","brindorai":"বৃন্দরাই","brrindero":"বৃন্দেরও","brrinderi":"বৃন্দেরই","brrindera":"বৃন্দেরা","brrindokeo":"বৃন্দকেও","brrindokei":"বৃন্দকেই","brrindorao":"বৃন্দরাও","brrindorai":"বৃন্দরাই","mondolike":"মণ্ডলীকে","mondoliro":"মণ্ডলীরও","mondoliri":"মণ্ডলীরই","mondolira":"মণ্ডলীরা","punjero":"পুঞ্জেরও","punjeri":"পুঞ্জেরই","punjokeo":"পুঞ্জকেও","punjokei":"পুঞ্জকেই","punjorao":"পুঞ্জরাও","punjorai":"পুঞ্জরাই","punjoteo":"পুঞ্জতেও","punjotei":"পুঞ্জতেই","bishishtoo":"বিশিষ্টও","bishishtoi":"বিশিষ্টই","bisistoo":"বিশিষ্টও","bisistoi":"বিশিষ্টই","tukunero":"টুকুনেরও","tukuneri":"টুকুনেরই","tukunkeo":"টুকুনকেও","tukunkei":"টুকুনকেই","tukunreo":"টুকুনরেও","tukunrei":"টুকুনরেই","brinderao":"বৃন্দেরাও","brinderai":"বৃন্দেরাই","brrinderao":"বৃন্দেরাও","brrinderai":"বৃন্দেরাই","mondolikeo":"মণ্ডলীকেও","mondolikei":"মণ্ডলীকেই","mondolirao":"মণ্ডলীরাও","mondolirai":"মণ্ডলীরাই","shombondhio":"সম্বন্ধীয়","shombondhiyo":"সম্বন্ধীয়","shongkranto":"সংক্রান্ত","shonkanto":"সংক্রান্ত","sombondhio":"সম্বন্ধীয়","sombondhiyo":"সম্বন্ধীয়","songkranto":"সংক্রান্ত","sonkanto":"সংক্রান্ত","tukdara":"টুকদ্বারা","tukdwara":"টুকদ্বারা","shombondhioo":"সম্বন্ধীয়ও","shombondhioi":"সম্বন্ধীয়ই","shombondhiyoo":"সম্বন্ধীয়ও","shombondhiyoi":"সম্বন্ধীয়ই","shongkrantoo":"সংক্রান্তও","shongkrantoi":"সংক্রান্তই","shonkantoo":"সংক্রান্তও","shonkantoi":"সংক্রান্তই","sombondhioo":"সম্বন্ধীয়ও","sombondhioi":"সম্বন্ধীয়ই","sombondhiyoo":"সম্বন্ধীয়ও","sombondhiyoi":"সম্বন্ধীয়ই","songkrantoo":"সংক্রান্তও","songkrantoi":"সংক্রান্তই","sonkantoo":"সংক্রান্তও","sonkantoi":"সংক্রান্তই","gacadara":"গাছাদ্বারা","gacadwara":"গাছাদ্বারা","gachadara":"গাছাদ্বারা","gachadwara":"গাছাদ্বারা","gachhadara":"গাছাদ্বারা","gachhadwara":"গাছাদ্বারা","gachhidara":"গাছিদ্বারা","gachhidwara":"গাছিদ্বারা","gachidara":"গাছিদ্বারা","gachidwara":"গাছিদ্বারা","gacidara":"গাছিদ্বারা","gacidwara":"গাছিদ্বারা","tukdarao":"টুকদ্বারাও","tukdarai":"টুকদ্বারাই","tukdwarao":"টুকদ্বারাও","tukdwarai":"টুকদ্বারাই","tukudara":"টুকুদ্বারা","tukudwara":"টুকুদ্বারা","gacadarao":"গাছাদ্বারাও","gacadarai":"গাছাদ্বারাই","gacadwarao":"গাছাদ্বারাও","gacadwarai":"গাছাদ্বারাই","gachadarao":"গাছাদ্বারাও","gachadarai":"গাছাদ্বারাই","gachadwarao":"গাছাদ্বারাও","gachadwarai":"গাছাদ্বারাই","gachhadarao":"গাছাদ্বারাও","gachhadarai":"গাছাদ্বারাই","gachhadwarao":"গাছাদ্বারাও","gachhadwarai":"গাছাদ্বারাই","gachhidarao":"গাছিদ্বারাও","gachhidarai":"গাছিদ্বারাই","gachhidwarao":"গাছিদ্বারাও","gachhidwarai":"গাছিদ্বারাই","gachidarao":"গাছিদ্বারাও","gachidarai":"গাছিদ্বারাই","gachidwarao":"গাছিদ্বারাও","gachidwarai":"গাছিদ্বারাই","gacidarao":"গাছিদ্বারাও","gacidarai":"গাছিদ্বারাই","gacidwarao":"গাছিদ্বারাও","gacidwarai":"গাছিদ্বারাই","tukudarao":"টুকুদ্বারাও","tukudarai":"টুকুদ্বারাই","tukudwarao":"টুকুদ্বারাও","tukudwarai":"টুকুদ্বারাই","tukundara":"টুকুনদ্বারা","tukundwara":"টুকুনদ্বারা","tukundarao":"টুকুনদ্বারাও","tukundarai":"টুকুনদ্বারাই","tukundwarao":"টুকুনদ্বারাও","tukundwarai":"টুকুনদ্বারাই"};
  var TABLE_LIST = {"a":["a","aa","e","oi","o","nya","y"],"b":["b","bh"],"c":["c","ch","k"],"d":["d","dh","dd","ddh"],"e":["i","ii","e","y"],"f":["ph"],"g":["g","gh","j"],"h":["h"],"i":["i","ii","y"],"j":["j","jh","z"],"k":["k","kh"],"l":["l"],"m":["h","m"],"n":["n","nya","nga","nn"],"o":["a","u","uu","oi","o","ou","y"],"p":["p","ph"],"q":["k"],"r":["rri","h","r","rr","rrh"],"s":["s","sh","ss"],"t":["t","th","tt","tth","khandatta"],"u":["u","uu","y"],"v":["bh"],"w":["o"],"x":["e","k"],"y":["i","y"],"z":["h","j","jh","z"]};
  var dictTables = null;

  /* ---------- levenshtein.js (with transpositions) ---------- */
  function levenshtein(a, b) {
    var i, j, cost, d = [];
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    for (i = 0; i <= a.length; i++) { d[i] = []; d[i][0] = i; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + cost);
        }
      }
    }
    return d[a.length][b.length];
  }

  /* ---------- dbsearch.js ---------- */
  function dbSearch(enText) {
    if (!dictTables) return [];
    var lmc = enText.toLowerCase().charAt(0);
    var tableList = TABLE_LIST[lmc] || [];
    var pattern = '^' + regexServer.parse(enText) + '$';
    var re;
    try { re = new RegExp(pattern); } catch (e) { return []; }
    var ret = [];
    for (var t = 0; t < tableList.length; t++) {
      var arr = dictTables['w_' + tableList[t]];
      if (!arr) continue;
      for (var w = 0; w < arr.length; w++) if (re.test(arr[w])) ret.push(arr[w]);
    }
    return ret;
  }

  /* ---------- suggestionbuilder.js ---------- */
  var STORE_KEY = 'swati.avroCandidates';
  var candidateSelections = {};
  try { candidateSelections = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { candidateSelections = {}; }
  var phoneticCache = {};
  var tempCache = {};

  function saveSelections() { try { localStorage.setItem(STORE_KEY, JSON.stringify(candidateSelections)); } catch (e) {} }
  function getClassicPhonetic(banglish) { return Avroparser.parse(banglish); }
  function correctCase(banglish) { return Avroparser.fixString(banglish); }

  function getDictionarySuggestion(splitWord) {
    var key = splitWord.middle.toLowerCase();
    return phoneticCache[key] ? phoneticCache[key].slice(0) : dbSearch(key);
  }

  function getAutocorrect(word, splitWord) {
    var corrected = {};
    if (Object.prototype.hasOwnProperty.call(autocorrectdb, word)) {
      if (autocorrectdb[word] === word) { corrected.corrected = word; corrected.exact = true; }      // smiley rule
      else { corrected.corrected = getClassicPhonetic(autocorrectdb[word]); corrected.exact = false; }
    } else {
      var correctedMiddle = correctCase(splitWord.middle);
      if (Object.prototype.hasOwnProperty.call(autocorrectdb, correctedMiddle)) {
        corrected.corrected = getClassicPhonetic(autocorrectdb[correctedMiddle]);
        corrected.exact = false;
      }
    }
    return corrected;
  }

  function separatePadding(word) {
    var match = word.match(/(^(?::`|\.`|[\-\]~!@#%&*()_=+[{}'";<>\/?|.,])*?(?=(?:,{2,}))|^(?::`|\.`|[\-\]~!@#%&*()_=+[{}'";<>\/?|.,])*)(.*?(?:,,)*)((?::`|\.`|[\-\]~!@#%&*()_=+[{}'";<>\/?|.,])*$)/);
    return { begin: match[1], middle: match[2], end: match[3] };
  }

  function sortByPhoneticRelevance(phonetic, dictSuggestion) {
    var dist = {};
    dictSuggestion.forEach(function (w) { if (!(w in dist)) dist[w] = levenshtein(phonetic, w); });
    return dictSuggestion.slice(0).map(function (w, i) { return [w, i]; })
      .sort(function (a, b) { return (dist[a[0]] - dist[b[0]]) || (a[1] - b[1]); })    // stable, like Avro
      .map(function (x) { return x[0]; });
  }

  function addToArray(arr, item) { if (arr.indexOf(item) === -1) arr.push(item); }
  function isKar(input) { return input.length > 0 && /^[ািীুূৃেৈোৌৄ]$/.test(input.charAt(0)); }
  function isVowel(input) { return input.length > 0 && /^[অআইঈউঊঋএঐওঔঌৡািীুূৃেৈোৌ]$/.test(input.charAt(0)); }
  function addToTempCache(full, base, eng) { if (!tempCache[full]) tempCache[full] = { base: base, eng: eng }; }

  // Word + suffix (e.g. "amader" = "ama" + "der") built from words already found in the cache
  function joinSuffix(cacheItem, suffix) {
    var right = cacheItem.substr(-1), left = suffix.substr(0, 1);
    if (isVowel(right) && isKar(left)) return cacheItem + 'য়' + suffix;                          // য়
    if (right === 'ৎ') return cacheItem.substr(0, cacheItem.length - 1) + 'ত' + suffix;      // ৎ -> ত
    if (right === 'ং') return cacheItem.substr(0, cacheItem.length - 1) + 'ঙ' + suffix;      // ং -> ঙ
    return cacheItem + suffix;
  }
  function addSuffix(splitWord) {
    var word = splitWord.middle.toLowerCase(), len = word.length;
    var rList = phoneticCache[word] ? phoneticCache[word].slice(0) : [];
    tempCache = {};
    if (len >= 2) {
      for (var j = 1; j <= len; j++) {
        var testSuffix = word.substr(j, len);
        var suffix = suffixDict[testSuffix];
        if (!suffix) continue;
        var key = word.substr(0, word.length - testSuffix.length);
        if (!phoneticCache[key]) continue;
        for (var k = 0; k < phoneticCache[key].length; k++) {
          var cacheItem = phoneticCache[key][k];
          var full = joinSuffix(cacheItem, suffix);
          rList.push(full);
          if (cacheItem.substr(-1) !== 'ং') addToTempCache(full, cacheItem, key);
        }
      }
    }
    return rList;
  }

  function getPreviousSelection(splitWord, suggestionWords) {
    var word = splitWord.middle, len = word.length, selectedWord = '';
    if (candidateSelections[word]) {
      selectedWord = candidateSelections[word];
    } else if (len >= 2) {
      for (var j = 1; j < len; j++) {
        var testSuffix = word.substr(-j).toLowerCase();
        var suffix = suffixDict[testSuffix];
        if (!suffix) continue;
        var key = word.substr(0, word.length - testSuffix.length);
        if (candidateSelections[key]) {
          selectedWord = joinSuffix(candidateSelections[key], suffix);
          candidateSelections[word] = selectedWord;
          break;
        }
      }
    }
    var i = suggestionWords.indexOf(selectedWord);
    return i < 0 ? 0 : i;
  }

  function joinSuggestion(autoCorrect, dictSuggestion, phonetic, splitWord) {
    var words = [];
    if (autoCorrect.corrected) {                                     // 1st: autocorrect
      words.push(autoCorrect.corrected);
      if (!autoCorrect.exact) dictSuggestion.push(autoCorrect.corrected);
    }
    var mkey = splitWord.middle.toLowerCase();                       // 2nd: dictionary (+ suffixes)
    if (!phoneticCache[mkey] && dictSuggestion.length > 0) phoneticCache[mkey] = dictSuggestion.slice(0);
    var sorted = sortByPhoneticRelevance(phonetic, addSuffix(splitWord));
    for (var i = 0; i < sorted.length; i++) addToArray(words, sorted[i]);
    addToArray(words, phonetic);                                     // 3rd: classic Avro Phonetic
    var prevSelection = getPreviousSelection(splitWord, words);
    for (i = 0; i < words.length; i++) {                             // padding (punctuation) back on
      if (!(autoCorrect.exact && autoCorrect.corrected === words[i])) words[i] = splitWord.begin + words[i] + splitWord.end;
    }
    return { words: words, prevSelection: prevSelection };
  }

  function suggest(word) {
    var splitWord = separatePadding(word);
    splitWord.begin = getClassicPhonetic(splitWord.begin);
    splitWord.end = getClassicPhonetic(splitWord.end);
    var phonetic = getClassicPhonetic(splitWord.middle);
    var dictSuggestion = getDictionarySuggestion(splitWord);
    var autoCorrect = getAutocorrect(word, splitWord);
    return joinSuggestion(autoCorrect, dictSuggestion, phonetic, splitWord);
  }

  // The user picked a different word in the list (arrow keys or click)
  function updateCandidateSelection(word, candidate) {
    candidateSelections[separatePadding(word).middle] = candidate;
  }

  // The word was finished (space, Enter, punctuation...)
  function stringCommitted(word, candidate) {
    if (tempCache[candidate]) {
      var base = tempCache[candidate].base, eng = tempCache[candidate].eng;
      if (!candidateSelections[eng]) candidateSelections[eng] = base;
    }
    saveSelections();
  }

  /* ---------- dictionary loading (gzip + base64 inside the page) ---------- */
  function b64ToBytes(b64) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  function gunzipToText(bytes) {
    if (typeof DecompressionStream === 'function') {
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).text();
    }
    // Older browsers (e.g. iOS 15): pako, included in this page (no internet needed)
    return new Promise(function (resolve, reject) {
      try { resolve(window.pako.ungzip(bytes, { to: 'string' })); } catch (e) { reject(e); }
    });
  }
  function loadDictionary(b64) {
    return gunzipToText(b64ToBytes(b64)).then(function (text) {
      dictTables = JSON.parse(text);
      phoneticCache = {};
      var n = 0; for (var k in dictTables) n += dictTables[k].length;
      return n;
    });
  }
  function setDictionary(tables) { dictTables = tables; phoneticCache = {}; }

  return {
    suggest: suggest, updateCandidateSelection: updateCandidateSelection, stringCommitted: stringCommitted,
    loadDictionary: loadDictionary, setDictionary: setDictionary,
    dictionaryReady: function () { return !!dictTables; },
    _tables: function () { return dictTables; },   // used by the keyboard for Bangla word completion
    forgetChoices: function () { candidateSelections = {}; saveSelections(); }
  };
})();
if (false) module.exports = SwatiSuggest;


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
if (false) module.exports = SwatiLayouts;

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
if (false) module.exports = SwatiKeyboardCore;
