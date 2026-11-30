# KiranaKhata Voice
Live : https://kiranakhata-voice.vercel.app/

A hands-free, voice-first digital credit (*udhaar*) ledger and low-stock reorder assistant built for small retail grocery (*kirana*) shopkeepers in India.

## Highlights

- **Zero Secret Keys Required**: Runs 100% locally in the browser using the Web Speech API (`SpeechRecognition` with `lang='hi-IN'` + `speechSynthesis`) and a custom deterministic Hinglish/Hindi NLP intent parser (`src/utils/voiceParser.js`).
- **7 Voice Intents + Noise Confidence Gate**:
  - `ADD_CREDIT`: `"Ramesh Sharma ke naam pe 350 rupaye likh do, do kilo chini aur ek tel ka packet"`
  - `SETTLE_PAYMENT`: `"Ramesh ne 500 rupaye jama kar diye"`
  - `QUERY_BALANCE`: `"Ramesh ka total kitna hua?"`
  - `SEND_WHATSAPP`: `"Haan, WhatsApp par bhej do"`
  - `ADD_STOCK`: `"Tata Namak khatam hone wala hai, list mein daal do"`
  - `DISAMBIGUATE`: `"Sharma ji ke 200 rupaye likh do"` (prompts clickable cards for *Ramesh Sharma* vs *Suresh Sharma*)
  - `UNDO_LAST`: `"Pichli entry hata do"` (reverts via undo snapshot stack)
  - **Noise Confidence Gate**: Blocks utterances with `confidence < 0.70` or `< 3` characters.
- **Fuzzy Accent Matching & Hindi Numbers**: Levenshtein distance `<= 2` matches regional variations (`"Rames"`, `"Rameshwa"` -> `"Ramesh Sharma"`), and extracts both digits (`"₹500"`) and Hindi number words (`"paanch sau"`, `"ek hazaar"`).
- **1-Tap Voice Simulator Chips**: Built-in simulator chips allow testing every intent and the noise gate without a microphone or in headless Docker browsers.

## One-Command Docker Setup (Port 3000)

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000).

## Local Development

```bash
npm install
npm run dev
```

To create a production build and preview on port 3000:

```bash
npm run build
npm run preview -- --host 0.0.0.0 --port 3000
```

## Environment Variables

No `.env` file or API keys are required. See `.env.example` for optional configuration placeholders.
