# Multilingual Text Translation and Language Assistant

A web-based Natural Language Processing (NLP) application that translates text between multiple languages using pretrained Transformer-based neural machine translation models. It also offers language detection, translation history, favorites, text statistics, TXT export, and browser text-to-speech functionality.

## Team Members

| Name | Roll Number |
|---|---|
| **Bhragender Kumar Singh** | `2401730131` |
| **Aayush Sharma** | `2401730128` |
| **Gaurav Chauhan** | `2401730146` |


## Overview

Language barriers can make communication, learning, travelling, and accessing information difficult. This project provides a user-friendly platform where users can enter text, select a target language, and receive a contextual translation.

The backend is implemented with Python, Flask, SQLite, and Hugging Face Transformers (`MarianMT`). The React + Vite + Tailwind CSS frontend seamlessly connects to the Flask API when running and also includes a built-in Browser NMT & Language Detection fallback mode so the web interface works immediately even without a local Python server.

## Features

### Core Features
- **Text Translation**: Contextual translation across 10 languages (`en`, `hi`, `fr`, `es`, `de`, `it`, `pt`, `ar`, `zh`, `ja`)
- **Source-Language Detection**: Automatic language detection via script analysis, n-gram heuristics, or backend detector
- **Source & Target Language Selection**: Explicit language picking or `Auto-detect` mode
- **Swap Language Controls**: Swap source and target languages (enabled when source language is explicitly selected)
- **Copy Translated Text**: One-click clipboard copy with visual confirmation
- **Text-to-Speech Playback**: Listen to source or translated text using the Browser Speech Synthesis API
- **Translation History**: Persistent history with timestamps and language-pair metadata
- **Clear Translation History**: Clear saved history with confirmation
- **Responsive Interface**: Adaptive desktop split-pane and mobile-friendly layout with Light & Dark modes

### Optional Features Included
- **Favorite Translations**: Bookmark important translations and filter by favorites
- **Search Translation History**: Real-time search across source text, translated text, and language codes
- **Download Translation as TXT**: Export translations and metadata as `.txt` files
- **Text Statistics**: Live character, word, and sentence counts plus translation latency metrics
- **Pivoted Language Pairs**: Automatic two-step pivot via English in the MarianMT backend when a direct pair model is unavailable

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Backend | Python + Flask |
| Translation | Hugging Face Transformers |
| Translation Model | MarianMT (`Helsinki-NLP/opus-mt-*`) |
| Deep Learning | PyTorch |
| Language Detection | `langdetect` / fastText + Unicode script heuristics |
| Text-to-Speech | Browser Speech Synthesis API |
| Database | SQLite |

## Project Structure

```text
multilingual-language-assistant/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Translator.jsx
│   │   │   ├── LanguageSelector.jsx
│   │   │   ├── TranslationOutput.jsx
│   │   │   └── HistoryPanel.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── History.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── data/
│   │   │   └── languages.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── models/
│   │   └── translation_model.py
│   ├── services/
│   │   ├── translation_service.py
│   │   └── language_detection.py
│   ├── routes/
│   │   ├── translate.py
│   │   └── history.py
│   ├── database/
│   │   └── db.py
│   ├── app.py
│   └── requirements.txt
├── README.md
└── .gitignore
```

## API Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/health` | GET | Backend health & active status |
| `/api/translate` | POST | Translate input text |
| `/api/detect-language` | POST | Detect the input language |
| `/api/history` | GET | Retrieve translation history |
| `/api/history` | DELETE | Clear history |
| `/api/favorites` | GET | Retrieve saved translations |
| `/api/favorites` | POST | Save or remove a favorite translation |

## Setup and Installation

### 1. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:4000`).

### 2. Backend Setup (Python + Flask + MarianMT)

Requires Python 3.10+.

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows PowerShell**: `.\venv\Scripts\Activate.ps1`
- **macOS / Linux**: `source venv/bin/activate`

Install dependencies and start Flask:

```bash
pip install -r requirements.txt
python app.py
```

The Flask API runs on `http://localhost:5000`.

## Disclaimer

Machine translation may produce inaccurate or contextually inappropriate results. Verify important translations, especially for legal, medical, financial, or other high-stakes content.
