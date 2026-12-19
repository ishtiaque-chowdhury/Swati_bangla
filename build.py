#!/usr/bin/env python3
"""Copies the shared Swati keyboard files into the web, Android and iPhone projects.
Run this after changing anything in shared/:  python3 build.py"""
import base64, os, shutil
H = os.path.dirname(os.path.abspath(__file__))
S = lambda f: os.path.join(H, 'shared', f)
read = lambda f: open(S(f), encoding='utf-8').read()

ENGINE = ['avro-phonetic.js', 'swati-suggest.js', 'layouts.js', 'keyboard-core.js']
UI = ['keyboard-ui.js']
strip = lambda js: js.replace("if (typeof module === 'object' && module.exports)", "if (false)")

# 1. Web keyboard: one self-contained page
t = open(os.path.join(H, 'web', 'keyboard.template.html'), encoding='utf-8').read()
t = t.replace('/*CSS*/', read('keyboard.css'))
t = t.replace('/*DICT*/', base64.b64encode(open(S('avro-dict.json.gz'), 'rb').read()).decode())
t = t.replace('/*PAKO*/', read('pako-inflate.js'))
t = t.replace('/*ENGINE*/', '\n'.join(strip(read(f)) for f in ENGINE + UI))
open(os.path.join(H, 'web', 'keyboard.html'), 'w', encoding='utf-8').write(t)

# 2. Android: the keyboard page and its files go into the app's assets
a = os.path.join(H, 'android', 'app', 'src', 'main', 'assets', 'keyboard')
os.makedirs(a, exist_ok=True)
for f in ENGINE + UI + ['keyboard.css', 'avro-dict.json.gz', 'pako-inflate.js']:
    shutil.copy(S(f), a)

# 3. iPhone: the engine runs in JavaScriptCore; keys are drawn natively
i = os.path.join(H, 'ios', 'KeyboardExtension', 'Engine')
os.makedirs(i, exist_ok=True)
open(os.path.join(i, 'swati-engine.js'), 'w', encoding='utf-8').write('\n'.join(strip(read(f)) for f in ENGINE))
shutil.copy(S('avro-dict.json.gz'), i)
print('Built web/keyboard.html, Android assets and iPhone engine.')
