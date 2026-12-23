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

- If the API is down, or you open `index.html` directly from disk, the site shows the content in `js/data.js`. It never shows a blank page.
- `npm run seed:force` replaces the database content with `js/data.js`. Use it with care: it overwrites dashboard edits.
- Deleting a photo from an item doesn't delete the uploaded file from the database. That's fine on the free plan for a long time.
- The contact form still sends through Formspree.
