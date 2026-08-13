# Gym Tracker

A mobile-first personal gym workout & progress tracker. Phase 1: pure HTML/CSS/JS, no build step, no backend — all data lives in your browser's LocalStorage.

## Run it locally

No installation needed. Just open `index.html` in a browser:

- Double-click `index.html`, or
- Right-click → Open With → your browser

For the best experience (and to test on your phone), serve it over a local network instead of using `file://`:

```bash
cd gym-tracker
python3 -m http.server 8000
```

Then visit `http://localhost:8000` on your computer, or `http://<your-computer's-LAN-IP>:8000` on your phone (make sure both devices are on the same Wi-Fi).

## Deploy it online (so you can open it from your phone anywhere)

**Netlify (easiest, drag-and-drop):**
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag the whole `gym-tracker` folder onto the page
3. You'll get a live URL immediately — open it on your phone and add it to your home screen

**GitHub Pages:**
1. Create a new GitHub repo and push this folder to it
2. In the repo, go to Settings → Pages
3. Set the source to your main branch, root folder
4. Your site will be live at `https://<username>.github.io/<repo-name>/`

**Vercel:**
1. Go to [vercel.com/new](https://vercel.com/new) and import the folder/repo
2. No build settings needed — it's a static site
3. Deploy, then open the given URL on your phone

## Updating later

Just edit the files and re-deploy the same way (re-drag to Netlify, `git push` for GitHub Pages/Vercel). There's no build step to run first.

## Data & backup

Your workouts, bodyweight log, and routine live only in this browser, on this device. Use **Settings → Export Data** regularly to download a JSON backup, especially before clearing browser data or switching phones. **Settings → Import Data** restores from that file.

## Project structure

```
gym-tracker/
├── index.html          App shell, navigation, script includes
├── css/
│   └── style.css       All styling (design tokens, components, responsive rules)
├── js/
│   ├── data.js         Exercise database + default 6-day PPL routine (seed data only)
│   ├── storage.js       Only file that touches LocalStorage — swap this later for a real backend
│   ├── workout.js       Workout session logic (start/finish, timers, previous performance, overload suggestions)
│   └── app.js           All DOM rendering + event handling
└── assets/              (empty — for future icons/images)
```

See the comment block at the bottom of `js/storage.js` for notes on migrating to a real backend (e.g. Supabase) later without rewriting the rest of the app.
