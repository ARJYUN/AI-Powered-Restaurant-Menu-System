# Dietary & Allergen Filtering Module

This small demo implements rule-based dietary and allergen filtering for a restaurant menu.

Testing notes:

- Browsers often block `fetch('./menu.json')` when opening `index.html` via the `file://` protocol. If `menu.json` fails to load, the app silently uses a built-in fallback dataset.
- For accurate testing, run a local HTTP server in the project folder:

  - Python 3:

    ```bash
    python -m http.server 8000
    # then open http://localhost:8000 in your browser
    ```

  - Node (if installed):

    ```bash
    npx serve .
    ```

The UI will now avoid showing failure messages to end users and will log details to the developer console instead.
