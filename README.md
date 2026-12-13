# 🎧 MoodSync – Emotion Based Music Recommender

MoodSync detects a user's emotion from a short text message (or a mood picked manually) and recommends songs that match it.
Built as a Project-Based Learning (PBL) project at Narsimha Reddy Engineering College.

## Features
- Text-based emotion detection (lexicon + negation + intensifier handling + emoji support) across 8 moods
- Mood confidence breakdown bars
- Curated English, Hindi, Telugu and instrumental songs, filterable by language and energy
- Opens each song on YouTube / Spotify search
- Favourites and a mood journal saved in the browser (localStorage)
- Fully client-side: no installation, no backend, no API keys

## How to run
1. Clone: `git clone https://github.com/jasmitha022006/MoodSync.git`
2. Open `index.html` in any modern browser (or run `python -m http.server` and visit `http://localhost:8000`).

## Live demo (GitHub Pages)
Repository → **Settings → Pages → Branch: main / root → Save**. The site goes live at `https://jasmitha022006.github.io/MoodSync/`.

## Project structure
| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Styling and mood-based theming |
| `app.js` | Emotion detection, song dataset, recommendation logic, storage |

## Tech stack
HTML5, CSS3, JavaScript (ES6)

## Future scope
Facial-expression detection, Spotify Web API playback, ML-based sentiment model, user accounts.
