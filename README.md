# K.Flym's Fantastic Library of All Things Useful Ever

A usable "Library of Babel": a digital guide to pretty much anything.

| Source | What it gives you |
|---|---|
| **The catalog** | 35 categories and 580+ subjects, each with its own shelf of topics (3,800+ links) |
| **Wikipedia** | Full articles on 6+ million topics, read right inside the site |
| **OpenAlex** | 250+ million research papers, with authors, abstracts, citation counts and free full-text links |
| **World map** | Satellite, street and terrain maps you can search with any words, with "Open in Google Earth" on every pin |
| **Fun zone: Pixel Swap** | Upload any picture and its own pixels rearrange into a president (or any target you upload) |
| **Your own guides** | Pages you write yourself, shown under "★ K.Flym's Guides" |

Contact: KasumiFlym@Proton.me

## The World Map

Click **🌍 World map** at the top of any page.

- **Search with any words**, such as "biggest houses in the world", "active volcanoes" or "castles in Scotland". The map pins every matching encyclopedia article that has a location. When a "List of…" article comes up (like *List of largest houses*), it pins everything on that list too. Plain place names such as "Jacmel" or "Tokyo" fly straight there.
- **Click anywhere** to see what's there, and use **📍 What's near me?** for your own area.
- **Each pin** has a photo, a short summary, *Read in library*, *Open in Google Earth* (3D view) and *Nearby*.
- **Switch views** (Satellite, Street map or Terrain) with the layers button in the top-right corner of the map.
- Articles about places get a **🌍 Show on map** button.

The map uses free services: Leaflet, Esri satellite imagery, OpenStreetMap and OpenTopoMap. It needs no API key or account. A real Google Earth view can't be embedded without a paid Google key, which is why each pin links to Google Earth instead.

## Pixel Swap (Fun zone)

Upload any picture, pick a target (Barack Obama, Donald Trump, Joe Biden, or **Your own**), and click **Swap the pixels!**. Every pixel flies to a new spot and forms the target picture, using only your picture's own pixels, with nothing added or recolored. Visitors can replay the animation, reverse it, or download the result.

**To add or change a preset:** put a square-ish picture in the `fun` folder, then add a line to `SWAP_TARGETS` at the top of `pixelswap.js`:

```js
{ name: "Abraham Lincoln", file: "fun/lincoln.jpg" },
```

Everything runs inside the visitor's browser, and no pictures are uploaded anywhere. The three presets are official White House portraits; works by the US federal government are generally in the public domain.

## Secret game redeem menu

Typing your secret phrase as the message in the contact form opens **🎮 Redeem a game** instead of sending an email. Players enter a code and download their game.

The phrase isn't written anywhere in the site. `library-config.js` only holds a scrambled fingerprint of it (`GAME_PHRASE_HASH`), which can't be turned back into the phrase. To change the phrase, use the **Secret phrase** section of `admin.html` and paste the new hash into `library-config.js`.

Codes are checked by your Cloudflare Worker, not by this website. Setup steps for the Worker and the admin page are in the separate **kflym-game-worker** package. Once the Worker is live, paste its address into `GAME_WORKER_URL` in `library-config.js`.

**Never upload `admin.html` or your Worker secrets to this site.** Everything on GitHub Pages, and in a public GitHub repo, can be read by anyone.

## The contact form (one-time setup)

The "Contact K.Flym" button opens a form. Messages are delivered to your email through [FormSubmit](https://formsubmit.co), which is free and needs no account.

1. Once the site is live on GitHub Pages, send yourself a test message through the form.
2. FormSubmit emails **KasumiFlym@Proton.me** an **activation link**. Click it. Check your spam folder if you don't see it. Messages only start arriving after this step.
3. Optional, to hide your email from the page's code: FormSubmit's confirmation gives you a random code. In `library-config.js`, set `CONTACT_FORM_ENDPOINT` to `"https://formsubmit.co/ajax/YOUR-RANDOM-CODE"`.

Replies work normally: hitting Reply in your inbox goes to the visitor's email. The form only sends from the live website, not from a file opened on your computer.

---

## Files

```
index.html           the page layout (rarely needs editing)
style.css            colors, fonts, look
app.js               the engine (no need to edit)
map.js               the World Map (edit MAP_EXAMPLES at the top for its example searches)
pixelswap.js         Pixel Swap (edit SWAP_TARGETS at the top to change the preset pictures)
fun/                 the preset target pictures for Pixel Swap
catalog.js           ← EDIT THIS to add categories, subjects and topics
library-config.js    ← EDIT THIS for your email, guides and home-page chips
pages/               ← PUT YOUR GUIDES HERE (.md files)
```

---

## How to add stuff

### 1. Add a subject

Open `catalog.js`, find the category it belongs in, and add one line:

```js
["Cooking for one", "Meal preparation | Batch cooking | Leftovers | Food storage"],
```

That's `["Subject name", "Topic | Topic | Topic"]`. Topics are Wikipedia article titles separated by a `|` (vertical bar).

If the subject name isn't itself a Wikipedia article, add a third part saying which article to use as the introduction:

```js
["Laundry & ironing", "Ironing | Starch | Laundry symbol", "Ironing"],
```

**Getting titles right:** open the article on Wikipedia and copy the title from the address bar. For example, `wikipedia.org/wiki/Matrix_(mathematics)` → `Matrix (mathematics)`. It doesn't have to be perfect, though. If a title doesn't match an article, the library automatically searches for it instead.

### 2. Add a whole new category

Copy an entire block from `{ name: "...", subjects: [` down to its closing `]},`, paste it, and change the name and subjects. Categories appear in the sidebar in the order they're listed.

**Finding things:** the sidebar's "Filter subjects…" box searches subject names *and* their topics. For example, typing `squat` finds every exercise subject that includes squats.

### 3. Write your own guide page

1. Create a text file ending in `.md` inside the `pages` folder, for example `pages/best-study-tips.md`.
2. Write it in **Markdown**, which is plain text with simple formatting:

   ```markdown
   ## A heading
   Normal paragraph text. **Bold**, *italic*.

   - a bullet
   - another bullet

   Link to any Wikipedia article in the library: [[Black hole]]
   With different link text: [[Black hole|this weird space thing]]
   Link to any website: [Khan Academy](https://www.khanacademy.org)
   ```
3. Register it in `library-config.js` under `MY_PAGES`:

   ```js
   { title: "Best study tips", file: "best-study-tips.md", tags: "study exams memory" },
   ```

   `tags` are extra words that help search find your guide. Guides appear with a ★ in search suggestions and at the top of search results.

`pages/linear-algebra-guide.md` is a full example to copy from.

### 4. Change the home page "try these" chips

Edit `SAMPLE_TOPICS` in `library-config.js`.

### 5. Upload your changes

On GitHub, open the file and click the ✏️ pencil to edit it there, or use **Add file → Upload files** to replace or add files (including new ones in `pages/`). The live site updates within a minute or two. If you don't see a change, hard-refresh your browser with Ctrl+Shift+R.

**If something breaks after an edit** (for example, the sidebar goes blank), it's almost always a missing comma, quote or bracket in `catalog.js` or `library-config.js`. Every subject line looks like `["Name", "Topics"],`, with a comma at the end.

---

## Put it on GitHub Pages (first time)

1. Create a new repository on GitHub. To have the site at `https://YOURNAME.github.io`, name the repository `YOURNAME.github.io`.
2. Upload **everything**, including the `pages` folder (drag the whole folder into the upload box).
3. Go to **Settings → Pages**. Choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Wait a minute or two. The site will be live at the address shown on that page.

> Opening `index.html` straight from your computer works for everything except your own guides, because browsers block reading local files. Guides work once the site is on GitHub Pages.

## Credits

Articles come from [Wikipedia](https://en.wikipedia.org) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Research paper data comes from [OpenAlex](https://openalex.org) (CC0). Map imagery is © Esri, Maxar and Earthstar Geographics; map data is © OpenStreetMap contributors.
