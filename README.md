# AI Powered Hotel Menu Assistant - QR Ordering MVP

This project is the main integration hub for a beginner-friendly restaurant MVP. It simulates a real restaurant flow where a customer scans a table QR code and opens one shared menu application.

## Folder Structure

```text
Hotel Management QR System/
  index.html
  style.css
  app.js
  data/
    menu.json
  modules/
    filter.js
    chatbot.js
    language.js
    recommendation.js
```

## How To Run

Because the app uses browser ES modules and loads `data/menu.json`, run it through a simple static server:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/index.html
```

To simulate a scanned table QR:

```text
http://localhost:8000/index.html?table=5
```

## QR Flow

1. Open `index.html`.
2. Enter the menu URL, for example `http://localhost:8000/index.html`.
3. Enter the table number.
4. Click **Generate QR**.
5. The generated QR code points to `index.html?table=<number>`.

For deployment, replace the local URL with the hosted URL of the same `index.html` page.

## Module Integration Guide

`app.js` is the central coordinator. It loads `data/menu.json` once, stores it in shared state, and passes that same menu data to every feature module.

- `modules/filter.js` receives the menu list and returns the filtered menu items.
- `modules/chatbot.js` reads the same menu list to answer questions about dishes, allergens, prices, vegan options, and recommendations.
- `modules/language.js` controls text translation and localized menu names/descriptions.
- `modules/recommendation.js` scores menu items using diet, mood, budget, and popularity.

All modules work in the browser. There is no backend, database, or server-side API. The local server is only used to serve static files during development.

## Shared Data Rule

The menu items live in `data/menu.json`. If a new dish is added there, the menu cards, filters, chatbot, language display, and recommendation section can all use it without changing the HTML.
