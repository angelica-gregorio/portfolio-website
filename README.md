# Angelica Gregorio — Portfolio

A portfolio site with an admin dashboard. You edit projects, experience, education, awards, certifications, the gallery, skills and the About text at `/admin.html`. The site updates within about a minute, with no code changes.

| Part | What it does |
|---|---|
| `index.html`, `css/`, `js/app.js` | The public site (plain HTML, Bootstrap, vanilla JS) |
| `admin.html`, `js/admin.js` | The admin dashboard |
| `js/data.js` | Default content. Used if the API can't be reached, and copied into the database by `npm run seed` |
| `server/src/` | Express API: content, photo uploads, admin password check |
| `api/index.js` | Vercel entry: runs the Express API for `/api` requests |
| MongoDB Atlas (free) | Stores the content and uploaded photos |

```
server/src/
  app.js          Express app
  db.js           MongoDB connection (reused between requests)
  auth.js         Admin password check (with a limit on wrong guesses)
  schema.js       What each section may contain; every save is checked against it
  index.js        Runs the site + API on your computer
  seed.js         Copies js/data.js into the database
  models/         Content (one document), Image (uploaded photos)
  routes/api.js   API routes
```

## 1. MongoDB

You can reuse the Atlas cluster from your other site. Just use a new database name.

1. In Atlas, **Connect → Drivers** and copy the connection string.
2. Put `portfolio` before the `?`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority`
3. **Network Access** must allow `0.0.0.0/0`, because Vercel has no fixed IP address.

## 2. Run it on your computer

```
npm install
copy .env.example .env      (then fill in MONGODB_URI and ADMIN_PASSWORD)
npm run seed                (puts the starting content in the database, once)
npm run dev
```

Open http://localhost:5000 for the site and http://localhost:5000/admin.html for the dashboard.

## 3. Put it on Vercel

1. Push this repository to GitHub and import it at https://vercel.com/new.
2. **Framework Preset: Other.** Leave the build command and output directory empty.
3. **Environment Variables:** add `MONGODB_URI` and `ADMIN_PASSWORD`.
4. Deploy. The dashboard is at `https://your-site.vercel.app/admin.html`.

## Using the dashboard

- Pick a section on the left, change things, then click **Save changes**. Each section saves on its own.
- **Add** puts a new item at the top. Use the arrows to reorder, the copy icon to duplicate, the bin to delete.
- **Upload photo** shrinks the image in your browser (longest side 1600 px, WebP), then stores it in MongoDB.
- Icons are Bootstrap Icons names, like `bi-trophy-fill` ([browse them](https://icons.getbootstrap.com/)).
- Changes appear on the live site within about a minute, because the content is cached briefly so the site stays fast.

## Notes

- The page shows the content in `js/data.js` straight away, then swaps in the saved content from the database. If the API is down, or you open `index.html` directly from disk, it keeps showing `js/data.js`.
- A section that is empty in the database also shows `js/data.js`. The gallery and certifications are the exception: once the other sections have content, emptying them in the dashboard hides them.
- `npm run seed:force` replaces the database content with `js/data.js`. Use it with care: it overwrites dashboard edits.
- Deleting a photo from an item doesn't delete the uploaded file from the database. That's fine on the free plan for a long time.
- The contact form still sends through Formspree.

## Security

What's in place:

- **Admin password checked on the server** for every save and upload, compared in constant time.
- **Limit on password guessing:** 10 wrong tries from one address locks it out for 15 minutes. The count is stored in MongoDB (`loginfails`, auto-deleted), so it holds on Vercel too.
- **Input checks:** every save is checked against `server/src/schema.js`; output is escaped; `javascript:` links are blocked.
- **Security headers** (in `vercel.json`, also applied by `npm run dev`): Content Security Policy, clickjacking protection, `nosniff`, HSTS, referrer and permissions policies. No inline scripts or `onclick=""` attributes, so the policy can block injected code. Uploaded images are served sandboxed.
- **`/.well-known/security.txt`** tells security researchers how to report problems privately.
- **Dependabot** (`.github/dependabot.yml`) opens pull requests for vulnerable packages.
- **Contact form spam trap** (`_gotcha` field).

Your part:

- Keep `.env` private. This repository is public, so never put passwords in code. If a secret leaks, change it in Atlas and Vercel right away.
- Use a long, unique `ADMIN_PASSWORD` (20+ random characters is best).
- In Atlas, give the database user `readWrite` on `portfolio` only.
- Turn on two-factor login for GitHub, Vercel, MongoDB and your email.
- Run `npm audit` now and then. Update `Expires` in `security.txt` before 2027-12-24.
- When adding a new outside service (fonts, analytics, embeds), add its domain to the Content Security Policy in `vercel.json`, or the browser will block it.
