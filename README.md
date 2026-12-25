# স্বাতী বাংলা লিখন v4.4 (Swati)

ফোনেটিক বাংলা টাইপিং, বিজয় → ইউনিকোড এবং ইউনিকোড → বিজয় রূপান্তর। সব কাজ ব্রাউজারেই হয়: লেখা কোথাও পাঠানো হয় না, আর একবার খোলার পর ইন্টারনেট ছাড়াও চলে।

Phonetic Bangla typing, Bangla voice typing, Word (.docx) and PDF export with the Kalpurush font embedded, and Bijoy ⇄ Unicode conversion. Everything runs in the browser, and after the first visit it also works offline. You can install it as an app on Android, iPhone/iPad and Windows.

## Voice typing

Press **বলে লিখুন** and speak Bangla. Text goes in where the cursor is. If a word comes out wrong, select it and type it phonetically (for example `shotto`), and the right Bangla word replaces it. You can say punctuation: দাঁড়ি, কমা, প্রশ্নবোধক চিহ্ন, বিস্ময়সূচক চিহ্ন, নতুন লাইন, নতুন অনুচ্ছেদ.

Since v4.4, words are typed into the box **while you speak**. They are corrected when each phrase is finished.

- **Windows, Android and Mac with Google Chrome:** Chrome's own recognition is used. It's real-time, needs internet, and sends the voice to Google. If Chrome ever offers a downloadable Bangla model, Swati installs it automatically after a warning. If there is no internet, or the browser has no Bangla recognition (for example Edge or Firefox), Swati offers its own model instead.
- **iPhone, iPad (Safari or Chrome) and Safari on Mac:** Apple has no Bangla speech recognition, so Swati uses its own Bangla speech model, a Whisper-small model fine-tuned for Bangla (Apache-2.0). The first press warns that about 300 MB will be downloaded, then downloads it from Hugging Face. After that it works offline and the voice never leaves the device. The model uses several processor cores at once (the service worker makes the page "cross-origin isolated" for this; on the very first visit the page reloads itself once to switch it on). On fast devices it also shows a preview of the phrase while you speak; on slower ones, text appears shortly after each pause. It works best on newer phones (iPhone from 2020 on) and needs iOS 16.4 or newer. If the site isn't opened for a long time, iPhone may clear the stored model; adding Swati to the Home Screen prevents that.

## Word and PDF files

**Word ফাইল (.docx) সংরক্ষণ** saves the text as a Word document in Kalpurush. The font is embedded in the file, so it looks the same on computers that don't have Kalpurush installed.

The **Bijoy → Unicode** and **Unicode → Bijoy** boxes have their own **Word ফাইল** and **PDF ফাইল** buttons too: Unicode text is saved with Kalpurush embedded. Bijoy text uses **SutonnyMJ**: it is commercial (it comes with Bijoy), so it is not included in the page; the page shows Bijoy text in the SutonnyMJ installed on the device and, in desktop Chrome or Edge, embeds that SutonnyMJ in Word and PDF files (the browser asks once for permission to use local fonts). Without SutonnyMJ, the free Siyam Rupali ANSI is shown and embedded instead. Text typed by voice or phonetically goes into the typing box, whose Word and PDF buttons save it.

**PDF ফাইল (.pdf) সংরক্ষণ** saves the same text as an A4 PDF with Kalpurush embedded, ready to print or send. The text is arranged with HarfBuzz, so conjuncts and vowel signs print exactly as on screen, and it can still be copied and searched. The PDF engine is `vendor/harfbuzz.wasm`: upload the `vendor` folder too (if it is missing, the page downloads the same file from jsDelivr).

## Put it online

The folder is a plain static website with no build step, no server code and no outside links (fonts and libraries are included).

**GitHub Pages**
1. Create a repository, for example `swati`, and upload **all** files in this folder (keep the `icons` folder; the hidden `.nojekyll` file is optional).
2. Go to Settings › Pages. Under "Build and deployment", choose *Deploy from a branch*, then pick `main` and `/ (root)`, and click Save.
3. After a minute the app is at `https://<your-user-name>.github.io/swati/`.

**Any other host** (Netlify, Cloudflare Pages, Vercel, cPanel, nginx, Apache…): upload the folder as it is. It works in a sub-folder too, because every path is relative.

Use **https**. Installing as an app and working offline need it (GitHub Pages and the hosts above use https automatically).

## Install as an app

| Device | How |
|---|---|
| Android (Chrome, Edge, Samsung Internet) | Tap **⤓ অ্যাপ হিসেবে ইনস্টল** at the top, or menu ⋮ › *Install app / Add to Home screen* |
| iPhone / iPad (Safari) | Share button (□↑) › **Add to Home Screen** (the page shows this hint once) |
| Windows (Edge or Chrome) | Click **⤓ অ্যাপ হিসেবে ইনস্টল**, or the install icon in the address bar. Swati then shows up in the Start menu |

## Without a server

Double-click `index.html` and it opens in your browser, so you can use it straight from a USB stick or a shared folder. The app install and the offline cache need the hosted (https) version.

## Updating

Replace the files and upload them again. `sw.js` holds a version number that changes with every build, so installed apps pick up the new version the next time they're opened online.

## Licences

See `THIRD-PARTY-NOTICES.txt`. In short: Avro Phonetic (MPL), the Kalpurush and Siyam Rupali fonts (SIL OFL 1.1), and pako (MIT).
