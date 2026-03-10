# ProTyper

Beautiful, minimal typing practice site. Open `index.html` in a browser and click "Try the Test" to start.

Files added:

- `index.html` — home page describing the purpose
- `typing.html` — the typing test UI
- `styles.css` — styles for the site
- `typing.js` — client-side test logic

To run locally (recommended):

```
# from inside c:\Users\HP\Desktop\class\web\project
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

Lessons and ratings
-------------------

Open `index.html` to view the Lessons section. Each lesson has a 1–5 star rating (click to save). Ratings are stored locally in your browser using `localStorage`.

Authentication & profiles
-------------------------

This demo supports client-side registration and login (stored in your browser `localStorage`). Use the `Register` or `Login` links in the header. When signed in, your practice results (WPM, accuracy, timestamp, sample) are saved to your profile visible at `profile.html`.

Security: this is a local/demo-only system and is not secure for real accounts — do not use real passwords.
 
Sign up details
---------------

The signup form now collects first name, last name, email, username, birthday, gender and password — similar to many social signup flows. All account data is stored in your browser's `localStorage` for this demo. Again: this is not secure for production.
