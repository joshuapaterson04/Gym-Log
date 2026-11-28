GYM LOG: STANDALONE APP
=======================

What's in this folder
- index.html            the app (your programme is already in it)
- sw.js                 lets it work with no signal
- manifest.webmanifest  lets your phone install it like an app
- icon-*.png            the home screen icon

It has to be online once so your phone can install it. Pick ONE of these free options.

OPTION A: GitHub Pages (works from a phone or a computer)
1. Make a free account at github.com.
2. Tap + (top right) > New repository. Name it gym-log, set it to Public, tap Create.
3. Tap "uploading an existing file". Add ALL the files from this folder (not the folder itself). Tap Commit changes.
4. Go to Settings > Pages. Under "Branch" pick main and / (root), then Save.
5. Wait 1-2 minutes. Your app is at:  https://YOUR-USERNAME.github.io/gym-log/

OPTION B: Netlify (easiest from a computer)
1. Make a free account at netlify.com.
2. Go to app.netlify.com/drop and drag this whole folder onto the page.
3. It gives you a link like https://something.netlify.app. You can rename it in Site settings.

PUT IT ON YOUR HOME SCREEN
- iPhone: open the link in Safari > Share > Add to Home Screen.
- Android: open the link in Chrome > the three dots > Install app (or Add to Home screen).
Open it from the icon from now on. After the first open it works with no signal.

GOOD TO KNOW
- Your data is saved on your phone, not online. Anyone who opens the link only sees the
  starting programme, never what you log.
- Use Workout tab > Backup > Download backup every few weeks. Restore it if you change
  phone or clear your browser data.
- Uploading a programme works with pasted text or a text file. Screenshots need the
  Claude version.
- To get an updated version from Claude later: replace index.html with the new one, and
  change 'gymlog-v1' in sw.js to 'gymlog-v2'. Your logged data stays on your phone.
