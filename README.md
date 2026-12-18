# স্বাতী (Swati)

ফোনেটিক বাংলা টাইপিং, বিজয় → ইউনিকোড এবং ইউনিকোড → বিজয় রূপান্তর। সব কাজ ব্রাউজারেই হয়: লেখা কোথাও পাঠানো হয় না, আর একবার খোলার পর ইন্টারনেট ছাড়াও চলে।

Phonetic Bangla typing, Bangla voice typing, Word (.docx) export in the Kalpurush font, and Bijoy ⇄ Unicode conversion. Everything runs in the browser, and after the first visit it also works offline. You can install it as an app on Android, iPhone/iPad and Windows.

## Voice typing

Press **বলে লিখুন** and speak Bangla, preferably in Google Chrome (the page says so when another browser is used). The first time, Swati asks Chrome whether it can download a Bangla speech-recognition model to the computer. If Chrome can, Swati shows a warning, then downloads and installs the model automatically, and voice typing works offline from then on. If Chrome can't (as of Chrome 158, Chrome offers no Bangla model yet), Swati explains that and, once you agree, uses Chrome's online recognition: Google's servers, so it needs internet. Safari uses Apple's servers. Voice typing needs https. Text goes in where the cursor is. If a word comes out wrong, select it and type it phonetically (for example `shotto`), and the right Bangla word replaces it. You can say punctuation: দাঁড়ি, কমা, প্রশ্নবোধক চিহ্ন, বিস্ময়সূচক চিহ্ন, নতুন লাইন, নতুন অনুচ্ছেদ.

The mic button works best in Google Chrome on computers and Android. Where it doesn't work (Firefox, or the iPhone home-screen app), use the keyboard's own microphone: Gboard has Bangla voice typing.

## Word file

**Word ফাইল (.docx) সংরক্ষণ** saves the text as a Word document in Kalpurush. The font is embedded in the file, so it looks the same on computers that don't have Kalpurush installed.

## Put it online

The folder is a plain static website with no build step, no server code and no outside links (fonts and libraries are included).

**GitHub Pages**
1. Create a repository, for example `swati`, and upload **all** files in this folder (keep the `icons` folder and the `.nojekyll` file).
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
