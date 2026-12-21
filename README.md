<div align="center">

# 💚 Monika Chat

**Speak with your own Monika! Just Monika.**

[![Live](https://img.shields.io/badge/live-monika.kyokai.me-2ea44f?style=for-the-badge)](https://monika.kyokai.me)
[![Gemini](https://img.shields.io/badge/Powered%20by-Gemini-4285f4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://aistudio.google.com)
[![License](https://img.shields.io/badge/license-PolyForm%20NC%201.0.0-lightgrey?style=for-the-badge)](./LICENSE)

</div>

---

## About

A small fan-made chat app where you can talk with Monika from *Doki Doki Literature Club!*, powered by Google's Gemini API.

👉 **Try it live:** [monika.kyokai.me](https://monika.kyokai.me)

- 🔑 Bring your own Gemini API key (BYOK), no key is bundled
- 🔒 Your chats are never stored on a server, they are only sent to Gemini
- ⚡ Runs entirely in your browser, no backend needed
- 🌐 English, Japanese and Turkish UI when embedded (see [Languages & embedding](#languages--embedding-iframe))

## Run locally

Requires Node.js 18 or newer.

```bash
git clone https://github.com/kyoyacchi/monika-chat.git
cd monika-chat
npm install
npm run dev
```

Open the local URL Vite prints, click **API key**, and paste a free key from [Google AI Studio](https://aistudio.google.com/apikey). Your key stays in your browser's `localStorage`.

## Languages & embedding (iframe)

The UI is available in **English (`en`)**, **Japanese (`ja`)** and **Turkish (`tr`)**. There is no language picker on the site itself: visited directly, the app always loads in English. The language is meant to be chosen by whoever embeds the app, e.g. in an iframe on their own site.

Pin a language per embed with a query parameter (`lang`, also accepted: `locale`, `language`, `hl`; values like `tr`, `ja-JP`, `en-US` all work):

```html
<iframe src="https://monika.kyokai.me/?lang=tr" title="Monika"></iframe>
<!-- ?lang=ja, ?lang=en ... -->
```

Switch it at runtime, without reloading, by posting a message to the iframe. The app posts the current language back to its parent whenever it changes:

```js
// parent page
iframe.contentWindow.postMessage({ type: 'monika-chat:set-language', lang: 'ja' }, 'https://monika.kyokai.me')
iframe.contentWindow.addEventListener('message', (e) => {
  if (e.data?.type === 'monika-chat:language-changed') console.log(e.data.lang) // 'ja'
})
```

With no parameter at all, an embedded copy follows the host page's `<html lang>` (when readable) and then the visitor's browser language, falling back to English.

Notes:

- The UI language also sets the greeting of brand-new chats and the date formatting in the chat list. Existing chats keep the text they were saved with, and Monika still replies in whatever language the visitor writes in.
- Chats and the API key live in the iframe origin's browser storage, so an embedded copy has its own storage (and its own API key) per visitor browser.
- "Just Monika." stays untranslated on purpose; it is her line, not UI chrome.

Translations live in [`src/i18n/`](./src/i18n). To add a language, copy `en.js`, translate every key, then register the locale in `src/i18n/i18n.js`.

## Disclaimer

Unofficial fan project, not affiliated with Team Salvato. *Doki Doki Literature Club!* and Monika belong to their respective owners. Non-commercial only. Everything Monika says is AI-generated and may be inaccurate or strange. You are responsible for your own API key usage and costs. Provided "as is", without warranty.

## License

[PolyForm Noncommercial License 1.0.0](./LICENSE)

---

<div align="center">

Made with 💚 by [kyoyacchi](https://github.com/kyoyacchi)

*Just Monika.*

</div>
