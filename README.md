# Super Custom Page (GitHub-hosted)

A starter project to build a **guns.lol-style customizable profile page** that can be hosted on **GitHub Pages**.

## What this project includes

- A static web app (`web/`) ready for GitHub Pages deployment.
- Google sign-in with Firebase Auth.
- Per-user profile editor (title, bio, colors, music URL).
- A music player + beat-reactive color visualizer (Web Audio API).
- SDK examples in multiple languages (`sdk/javascript`, `sdk/typescript`, `sdk/python`) for reading/writing page configuration JSON.

> ⚠️ Note: This is an original implementation inspired by your requested concept, not a copy of any proprietary site code.

## Architecture

- **Frontend**: HTML/CSS/JavaScript (no build step required).
- **Auth + data**: Firebase Auth (Google provider) + optional Firestore persistence.
- **Hosting**: GitHub Pages.

## Quick start

1. Create a Firebase project.
2. Enable **Authentication > Sign-in method > Google**.
3. (Optional) Create **Firestore** database for cloud persistence.
4. Copy `web/firebase.config.example.js` to `web/firebase.config.js` and fill values.
5. Run locally with any static server:
   - `python3 -m http.server 8080 --directory web`
6. Open <http://localhost:8080>

## Deploy to GitHub Pages

1. Push this repo to GitHub.
2. In repo settings, enable GitHub Pages from branch `main` (or your branch) and folder `/web`.
3. Ensure `firebase.config.js` exists in the deployed folder with your real keys.

## Security and production notes

- Firebase API keys are public by design, but lock down Auth domains and Firestore rules.
- Use Firestore security rules so each user can only edit their own page.
- Add a custom domain if needed.

## Suggested next features

- Custom blocks (links, social icons, embeds).
- Drag-and-drop page section ordering.
- Theme marketplace.
- Shareable `/@username` routes via Cloudflare Pages Functions / Firebase Hosting rewrites.
