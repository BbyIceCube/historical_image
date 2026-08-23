# 🏛️ History Checker — Object & Artifact History Encyclopedia

**History Checker** is a Wikipedia-inspired research web application that allows users to upload photos of artifacts, antiques, coins, tools, or heirlooms, identifies them using Google Gemini Vision, and renders a structured, scholarly encyclopedia article.

---

## 🌟 Key Features

- **Wikipedia Research Layout**: Clean, article-based layout (not a chatbot) with:
  - Header with title, subtitle, era, and classification pills
  - AI confidence indicator badge (High / Medium / Low) with full verification methodology modal
  - Classic Wikipedia-style Infobox on the right with uploaded specimen image and quick facts
  - Interactive Table of Contents (TOC) with auto-tracking ScrollSpy
  - In-depth sections: *Overview*, *Historical Background*, *Origin & Time Period*, *Interactive Chronological Timeline*, *Cultural Significance*, *Evolution of the Object*, *Interesting Facts*, *Academic Sources & References*
  - Explicit uncertainty and caution warning notices if an object is ambiguous
- **Light & Dark Theme**:
  - Full academic parchment light mode and obsidian library dark mode
  - Respects OS preference and persists state via `localStorage`
  - Instant theme switching without FOUC (Flash of Unstyled Content)
- **Academic Utilities**:
  - Auto-generated citations in APA, MLA, Chicago, and BibTeX formats
  - Print / Save as PDF styling optimized for physical paper or archival export
  - Share link support
- **4 Instant Presets**: Test immediately with pre-loaded verified specimens (*Antikythera Mechanism*, *Leica I Model A Camera*, *Caesar's Elephant Denarius*, *Planispheric Astrolabe*) even prior to configuring an API key.
- **Node.js + Express Backend**: The `GEMINI_API_KEY` is kept safe in the server-side `.env` file and never exposed to the frontend.

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Gemini API Key
Create or update `.env` in the root folder:
```env
PORT=3000
GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*(Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey))*.

### 3. Start the Server
```bash
npm start
```
Or for auto-reloading development:
```bash
npm run dev
```

### 4. Open in Browser
Visit [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📂 Project Architecture

```
find_product/
├── .env                  # Environment secrets (GEMINI_API_KEY)
├── .env.example          # Environment variable template
├── package.json          # Express, @google/generative-ai, multer, dotenv, cors
├── server.js             # Express API server & Gemini Vision prompt pipeline
├── README.md             # Documentation
└── public/
    ├── index.html        # Wikipedia-style semantic layout
    ├── style.css         # Light/dark academic design system & infobox
    └── app.js           # Client controller, TOC ScrollSpy, upload & rendering
```

---

## 🛡️ Truthfulness & Uncertainty Notice

History Checker follows strict academic guidelines:
- If an object cannot be verified from a photograph, it will explicitly lower the confidence score and display a caution banner.
- No historical facts or museum provenance are fabricated.
