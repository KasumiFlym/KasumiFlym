/* ==========================================================
   K.Flym's Fantastic Library — app.js
   Settings live in library-config.js. You shouldn't need to
   edit this file to add content.
   Sources: Wikipedia (articles), OpenAlex (research papers),
   and your own Markdown guides in the /pages folder.
   ========================================================== */

const SITE_NAME = "K.Flym's Library";

/* ---------- API helpers ---------- */
const API = "https://en.wikipedia.org/w/api.php";
const REST = "https://en.wikipedia.org/api/rest_v1";
const OPENALEX = "https://api.openalex.org/works";

async function wikiApi(params) {
  const url = new URL(API);
  Object.entries({ format: "json", formatversion: "2", origin: "*", ...params })
    .forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(data.error.info || "Wikipedia error");
  return data;
}

async function wikiSummary(title) {
  const res = await fetch(`${REST}/page/summary/${toSlug(title)}`);
  if (!res.ok) throw new Error(`No summary for ${title}`);
  return res.json();
}

const toSlug = (title) => encodeURIComponent(title.replace(/ /g, "_"));
const fromSlug = (slug) => decodeURIComponent(slug).replace(/_/g, " ");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const subjectSlug = (s) => s.slug;

/* ---------- Build the subject list from catalog.js ---------- */
const CATEGORIES = CATALOG.map((c) => ({
  name: c.name,
  slug: slugify(c.name),
  subjects: c.subjects.map(([raw, topics, page, note]) => ({
    label: raw.replace(/~~/g, ""),                                         // plain text (search, titles)
    html: esc(raw).replace(/~~(.+?)~~/g, "<s>$1</s>"),                     // with crossed-out words
    note: note || "",
    page: page || raw.replace(/~~/g, ""),
    topics: String(topics || "").split("|").map((t) => t.trim()).filter(Boolean),
    category: c.name,
    slug: slugify(raw.replace(/~~/g, "")),
  })),
}));
const SUBJECTS = CATEGORIES.flatMap((c) => c.subjects);
const guideSlug = (p) => p.file.replace(/\.md$/i, "");
const trimText = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)).replace(/[.,;:]$/, "") + "…";

/* ---------- DOM refs ---------- */
const $content = document.getElementById("content");
const $form = document.getElementById("search-form");
const $input = document.getElementById("search-input");
const $sugg = document.getElementById("suggestions");
const $subjects = document.getElementById("subject-list");
const $guides = document.getElementById("guide-list");
const $sidebar = document.getElementById("sidebar");

/* ---------- Sidebar ---------- */
$subjects.innerHTML = CATEGORIES.map((c) => `
  <details class="cat" data-cat="${c.slug}">
    <summary>${esc(c.name)} <span class="count">${c.subjects.length}</span></summary>
    <ul>${c.subjects.map((s) =>
      `<li><a href="#/subject/${s.slug}" data-key="subject:${s.slug}" data-search="${esc((s.label + " " + c.name + " " + s.topics.join(" ")).toLowerCase())}">${s.html}</a></li>`).join("")}
    </ul>
  </details>`).join("");

// Filter box: show only subjects whose name, category or topics match
const $filter = document.getElementById("subject-filter");
$filter.addEventListener("input", () => {
  const q = $filter.value.trim().toLowerCase();
  let any = false;
  $subjects.querySelectorAll("details.cat").forEach((d) => {
    let shown = 0;
    d.querySelectorAll("li").forEach((li) => {
      const hit = !q || li.firstElementChild.dataset.search.includes(q);
      li.hidden = !hit;
      if (hit) shown++;
    });
    d.hidden = shown === 0;
    d.open = q ? shown > 0 : d.dataset.keepOpen === "1";
    if (shown) any = true;
  });
  document.getElementById("no-match").hidden = any;
});

if (MY_PAGES.length) {
  $guides.innerHTML = MY_PAGES.map((p) =>
    `<li><a href="#/guide/${encodeURIComponent(guideSlug(p))}" data-key="guide:${esc(guideSlug(p))}">${esc(p.title)}</a></li>`).join("");
} else {
  document.getElementById("guides-section").hidden = true;
}

function markActive(key) {
  $sidebar.querySelectorAll("details.cat").forEach((d) => (d.dataset.keepOpen = ""));
  $sidebar.querySelectorAll("a[data-key]").forEach((a) => {
    const on = a.dataset.key === key;
    a.classList.toggle("active", on);
    if (on) {
      const d = a.closest("details");
      if (d) { d.open = true; d.dataset.keepOpen = "1"; }
      a.scrollIntoView({ block: "nearest" });
    }
  });
}

document.getElementById("menu-btn").addEventListener("click", () => $sidebar.classList.toggle("open"));
$sidebar.addEventListener("click", (e) => { if (e.target.closest("nav a")) $sidebar.classList.remove("open"); });

/* ---------- Contact form ----------
   Messages are sent through FormSubmit (formsubmit.co), a free service
   that forwards form messages to CONTACT_EMAIL. See README for setup. */
const $dialog = document.getElementById("contact-dialog");
const $cform = document.getElementById("contact-form");
const $cstatus = document.getElementById("contact-status");
const $csend = document.getElementById("contact-send");

document.getElementById("contact-btn").addEventListener("click", () => {
  $cstatus.textContent = "";
  $cstatus.className = "form-status";
  $dialog.showModal();
  $cform.querySelector("input[name=name]").focus();
});
document.getElementById("contact-close").addEventListener("click", () => $dialog.close());
$dialog.addEventListener("click", (e) => { if (e.target === $dialog) $dialog.close(); }); // click outside closes

function setStatus(msg, kind) {
  $cstatus.innerHTML = msg;
  $cstatus.className = `form-status ${kind || ""}`;
}

/* ---------- Secret: game redeem menu ---------- */
// The phrase itself is never stored, only a PBKDF2 hash of it (see library-config.js)
const PHRASE_SALT = "kflym-library-phrase-v1";
async function isSecretPhrase(s) {
  const text = String(s || "").replace(/\s+/g, "").toLowerCase();
  if (text.length < 6 || text.length > 80 || typeof GAME_PHRASE_HASH !== "string" || !window.crypto?.subtle) return false;
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(text), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(PHRASE_SALT), iterations: 150000, hash: "SHA-256" }, key, 256);
    const hex = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
    return hex === GAME_PHRASE_HASH.toLowerCase();
  } catch { return false; }
}

function openRedeem() {
  $cform.querySelector("[name=message]").value = "";
  $dialog.close();
  const d = document.getElementById("redeem-dialog");
  document.getElementById("redeem-status").className = "form-status";
  document.getElementById("redeem-status").textContent = "";
  d.showModal();
  document.getElementById("redeem-code").focus();
}
let phraseTimer;
$cform.querySelector("[name=message]").addEventListener("input", (e) => {
  clearTimeout(phraseTimer);
  const v = e.target.value;
  phraseTimer = setTimeout(async () => { if (e.target.value === v && (await isSecretPhrase(v))) openRedeem(); }, 350);
});

(() => {
  const d = document.getElementById("redeem-dialog");
  const form = document.getElementById("redeem-form");
  const status = document.getElementById("redeem-status");
  const go = document.getElementById("redeem-go");
  const input = document.getElementById("redeem-code");
  const say = (html, kind) => { status.innerHTML = html; status.className = `form-status ${kind || ""}`; };
  document.getElementById("redeem-close").onclick = () => d.close();
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });

  // Auto-format as the player types: KFLYM-ABCD-EFGH-JKLM
  input.addEventListener("input", () => {
    let raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (raw.length > 5 && !raw.startsWith("KFLYM")) raw = "KFLYM" + raw;
    raw = raw.slice(0, 17);
    const parts = [raw.slice(0, 5), raw.slice(5, 9), raw.slice(9, 13), raw.slice(13, 17)].filter(Boolean);
    input.value = parts.join("-");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = input.value.trim();
    if (!/^KFLYM-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return say("Codes look like <b>KFLYM-XXXX-XXXX-XXXX</b>.", "err");
    if (!GAME_WORKER_URL) return say("The game server isn't set up yet. Ask K.Flym!", "err");
    go.disabled = true; go.textContent = "Checking…"; say("", "");
    try {
      const res = await fetch(GAME_WORKER_URL.replace(/\/$/, "") + "/redeem", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }),
      });
      const type = res.headers.get("Content-Type") || "";
      if (!res.ok || !type.includes("text/html")) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Server error ${res.status}`);
      }
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "kflym-game.html";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      input.value = "";
      say("✓ Code redeemed! <b>kflym-game.html</b> is downloading. Open it from your Downloads folder (see “How do I play it?” below).", "ok");
      form.querySelector(".redeem-help").open = true;
    } catch (err) {
      say(esc(err.message === "Failed to fetch" ? "Couldn't reach the game server. Check your internet and try again." : err.message), "err");
    } finally {
      go.disabled = false; go.textContent = "Redeem & download";
    }
  });
})();

$cform.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData($cform);
  if ((await isSecretPhrase(f.get("message"))) || (await isSecretPhrase(f.get("name")))) return openRedeem();
  const name = f.get("name").trim(), email = f.get("email").trim(), message = f.get("message").trim();

  if (f.get("_honey")) return setStatus("Message sent. Thank you!", "ok");      // bot: pretend success
  if (!name || !email || !message) return setStatus("Please fill in your name, email and message.", "err");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setStatus("That email address doesn't look right.", "err");
  if (location.protocol === "file:") {
    return setStatus(`The form only sends from the live website, not from a file opened on your computer.
      For now you can email <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a>.`, "err");
  }

  $csend.disabled = true;
  $csend.textContent = "Sending…";
  setStatus("", "");
  try {
    const res = await fetch(CONTACT_FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name, email, message,
        topic: f.get("topic"),
        _subject: `Library message: ${f.get("topic")} from ${name}`,
        _replyto: email,
        _template: "table",
        _captcha: "false",
        page: location.href,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || String(data.success) === "false") throw new Error(data.message || `Error ${res.status}`);
    $cform.reset();
    setStatus("✓ Message sent! K.Flym will get back to you by email.", "ok");
  } catch (err) {
    setStatus(`Sorry, the message couldn't be sent (${esc(err.message)}).
      You can email <a href="mailto:${esc(CONTACT_EMAIL)}">${esc(CONTACT_EMAIL)}</a> directly instead.`, "err");
  } finally {
    $csend.disabled = false;
    $csend.textContent = "Send message";
  }
});

/* ---------- Search box + autocomplete ---------- */
let suggTimer, suggIndex = -1, suggItems = [];
let searchNotice = "";

$input.addEventListener("input", () => {
  clearTimeout(suggTimer);
  const q = $input.value.trim();
  if (q.length < 2) return hideSuggestions();
  suggTimer = setTimeout(() => loadSuggestions(q), 180);
});

$input.addEventListener("keydown", (e) => {
  if ($sugg.hidden) return;
  if (e.key === "ArrowDown") { e.preventDefault(); moveSugg(1); }
  else if (e.key === "ArrowUp") { e.preventDefault(); moveSugg(-1); }
  else if (e.key === "Escape") hideSuggestions();
  else if (e.key === "Enter" && suggIndex >= 0) { e.preventDefault(); pickSuggestion(suggItems[suggIndex]); }
});

document.addEventListener("click", (e) => { if (!$form.contains(e.target)) hideSuggestions(); });

async function loadSuggestions(q) {
  const guides = matchGuides(q).slice(0, 3).map((p) => ({ type: "guide", title: p.title, slug: guideSlug(p) }));
  const subjs = matchSubjects(q).slice(0, 3).map((s) => ({ type: "subject", title: s.label, slug: s.slug }));
  let wiki = [];
  try {
    const data = await wikiApi({ action: "opensearch", search: q, limit: 8, namespace: 0, formatversion: "1" });
    wiki = (data[1] || []).map((t) => ({ type: "wiki", title: t }));
  } catch { /* offline: show guides only */ }
  if ($input.value.trim() !== q) return;
  suggItems = [...guides, ...subjs, ...wiki];
  suggIndex = -1;
  if (!suggItems.length) return hideSuggestions();
  $sugg.innerHTML = suggItems.map((s, i) =>
    `<li role="option" data-i="${i}">${s.type === "guide" ? "★ " : ""}${esc(s.title)}${s.type === "subject" ? ' <em class="sugg-tag">subject</em>' : ""}</li>`).join("");
  $sugg.hidden = false;
}

$sugg.addEventListener("mousedown", (e) => {
  const li = e.target.closest("li");
  if (li) { e.preventDefault(); pickSuggestion(suggItems[+li.dataset.i]); }
});

function moveSugg(d) {
  suggIndex = (suggIndex + d + suggItems.length) % suggItems.length;
  [...$sugg.children].forEach((li, i) => li.classList.toggle("active", i === suggIndex));
}
function hideSuggestions() { $sugg.hidden = true; suggIndex = -1; }

function pickSuggestion(s) {
  hideSuggestions();
  $input.value = "";
  $sidebar.classList.remove("open");
  location.hash = s.type === "guide" ? `#/guide/${encodeURIComponent(s.slug)}`
    : s.type === "subject" ? `#/subject/${s.slug}` : `#/wiki/${toSlug(s.title)}`;
}

function runSearch(q, where = "search") {
  q = q.trim();
  if (!q) return;
  hideSuggestions();
  $sidebar.classList.remove("open");
  location.hash = `#/${where}/${encodeURIComponent(q)}`;
}

$form.addEventListener("submit", (e) => { e.preventDefault(); runSearch($input.value); });

function matchSubjects(q) {
  const ql = q.toLowerCase().trim();
  return SUBJECTS.filter((s) => s.label.toLowerCase().includes(ql) || s.category.toLowerCase().includes(ql) ||
    ql.split(/\s+/).every((w) => w.length > 2 && s.label.toLowerCase().includes(w)));
}

function matchGuides(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return MY_PAGES.filter((p) => {
    const hay = `${p.title} ${p.tags || ""}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- Router ---------- */
window.addEventListener("hashchange", route);
route();

function route() {
  const h = location.hash;
  let m;
  if ((m = h.match(/^#\/map(?:\/(.*))?$/))) return showMap(m[1] ? decodeURIComponent(m[1]) : "");
  teardownMap();
  if ((m = h.match(/^#\/wiki\/(.+?)(?:#(.*))?$/))) return showArticle(fromSlug(m[1]), m[2] && decodeURIComponent(m[2]));
  if ((m = h.match(/^#\/search\/(.+)$/))) return showSearch(decodeURIComponent(m[1]));
  if ((m = h.match(/^#\/papers\/(.+)$/))) return showPapers(decodeURIComponent(m[1]));
  if ((m = h.match(/^#\/subject\/(.+)$/))) return showSubject(m[1]);
  if ((m = h.match(/^#\/category\/(.+)$/))) return showCategory(m[1]);
  if (h === "#/subjects") return showAllSubjects();
  if (h === "#/pixel-swap") return showPixelSwap();
  if (h === "#/random-subject") {
    const s = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)];
    return location.replace(`#/subject/${s.slug}`);
  }
  if ((m = h.match(/^#\/guide\/(.+)$/))) return showGuide(decodeURIComponent(m[1]));
  if (h === "#/random") return showRandom();
  showHome();
}

function setLoading(msg = "Fetching from the stacks") {
  $content.innerHTML = `<p class="loading">${esc(msg)}</p>`;
  $content.scrollTop = 0;
}

function showError(err, extraHtml = "") {
  $content.innerHTML = `<div class="error-box"><strong>Hmm, something went wrong.</strong><br>${esc(err.message || err)}${extraHtml}</div>`;
}

/* ---------- Home ---------- */
async function showHome() {
  markActive(null);
  document.title = "K.Flym's Fantastic Library of All Things Useful Ever";
  $content.innerHTML = `
    <section class="home-hero">
      <h1>Every topic, one shelf.</h1>
      <p>A usable Library of Babel: search anything (apples, Apple, the moon landing, late-night
         pretzels), read the full article, then dig into the actual research papers behind it.</p>
      <form class="big-search" id="big-search">
        <input type="search" placeholder="What do you want to know?" aria-label="Search">
        <button type="submit">Search</button>
      </form>
      <div class="chips">
        ${SAMPLE_TOPICS.map((t) => `<a class="chip" href="#/wiki/${toSlug(t)}">${esc(t)}</a>`).join("")}
      </div>
    </section>
    <section class="cards">
      <article class="card" id="featured-card"><h2>Today's featured article</h2><p class="loading">Loading</p></article>
      <article class="card" id="otd-card"><h2>On this day</h2><p class="loading">Loading</p></article>
      <article class="card">
        <h2>🎉 Fun zone</h2>
        <h3><a href="#/pixel-swap">Pixel Swap</a></h3>
        <p>Upload any picture and watch its own pixels rearrange themselves into a president, or anything you like.</p>
        <button class="random-btn" type="button" onclick="location.hash='#/pixel-swap'">Try it</button>
      </article>
      <article class="card map-card">
        <h2>World map</h2>
        <h3><a href="#/map">Explore the planet</a></h3>
        <p>Satellite map you can search with any words: “biggest houses in the world”, “volcanoes”, “castles in Scotland”. Click anywhere to see what's there.</p>
        <button class="random-btn" type="button" onclick="location.hash='#/map/biggest houses in the world'">Try it</button>
      </article>
      <article class="card">
        <h2>The catalog</h2>
        <h3><a href="#/subjects">Browse ${SUBJECTS.length} subjects</a></h3>
        <p>${CATEGORIES.length} categories, from linear algebra and military strategy to ironing, knots and every exercise you can think of.</p>
        <button class="random-btn" type="button" onclick="location.hash='#/random-subject'">Random subject</button>
      </article>
      <article class="card">
        <h2>Feeling curious?</h2>
        <h3>Pull a random book off the shelf</h3>
        <p>Open a random article from the millions in the collection.</p>
        <button class="random-btn" type="button" onclick="location.hash='#/random'">Surprise me</button>
      </article>
    </section>`;
  $content.scrollTop = 0;

  const big = document.getElementById("big-search");
  big.addEventListener("submit", (e) => { e.preventDefault(); runSearch(big.querySelector("input").value); });

  try {
    const d = new Date();
    const y = d.getFullYear(), mo = String(d.getMonth() + 1).padStart(2, "0"), da = String(d.getDate()).padStart(2, "0");
    const feed = await (await fetch(`${REST}/feed/featured/${y}/${mo}/${da}`)).json();
    const tfa = feed.tfa;
    const fc = document.getElementById("featured-card");
    if (fc && tfa) {
      fc.innerHTML = `<h2>Today's featured article</h2>
        ${tfa.thumbnail ? `<img src="${esc(tfa.thumbnail.source)}" alt="">` : ""}
        <h3><a href="#/wiki/${toSlug(tfa.titles.canonical.replace(/_/g, " "))}">${esc(tfa.titles.normalized)}</a></h3>
        <p>${esc(trimText(tfa.extract || "", 280))}</p>`;
    }
    const otd = feed.onthisday && feed.onthisday[0];
    const oc = document.getElementById("otd-card");
    if (oc && otd) {
      const p = otd.pages && otd.pages[0];
      oc.innerHTML = `<h2>On this day · ${esc(otd.year)}</h2>
        <p>${esc(otd.text)}</p>
        ${p ? `<p style="margin-top:10px"><a href="#/wiki/${toSlug(p.titles.canonical.replace(/_/g, " "))}">Read: ${esc(p.titles.normalized)} →</a></p>` : ""}`;
    }
  } catch {
    document.getElementById("featured-card")?.remove();
    document.getElementById("otd-card")?.remove();
  }
}

/* ---------- Subject page ---------- */
async function showSubject(slug) {
  const s = SUBJECTS.find((x) => subjectSlug(x) === slug);
  if (!s) return showError(new Error("That subject isn't on the shelf."));
  markActive(`subject:${slug}`);
  document.title = `${s.label} — ${SITE_NAME}`;
  const topics = s.topics || [];

  $content.innerHTML = `
    <header class="article-head">
      <p class="kicker"><a href="#/category/${slugify(s.category)}">${esc(s.category)}</a> › Subject</p>
      <h1>${s.html}</h1>
      <div class="article-tools">
        <a href="#/wiki/${toSlug(s.page)}">Read the full article</a>
        <a href="#/papers/${encodeURIComponent(s.label)}">Research papers</a>
        <a href="#/search/${encodeURIComponent(s.label)}">Search everything</a>
      </div>
    </header>
    ${s.note ? `<aside class="subject-note">${esc(s.note)}</aside>` : ""}
    <div class="subject-intro" id="subject-intro"><p class="loading">Loading introduction</p></div>
    ${topics.length ? `<h2 class="shelf-head">Topics on this shelf</h2><div class="topic-grid" id="topic-grid">
      ${topics.map((t) => `<a class="topic-card" href="#/wiki/${toSlug(t)}" data-title="${esc(t)}"><strong>${esc(t)}</strong><span></span></a>`).join("")}
    </div>` : ""}
    ${siblingsHtml(s)}`;
  $content.scrollTop = 0;

  wikiSummary(s.page).then((sum) => {
    const el = document.getElementById("subject-intro");
    if (!el) return;
    el.innerHTML = `${sum.thumbnail ? `<img src="${esc(sum.thumbnail.source)}" alt="">` : ""}<p>${esc(sum.extract)}</p>`;
  }).catch(() => { document.getElementById("subject-intro")?.remove(); });

  // Fill in a one-line description under each topic
  document.querySelectorAll("#topic-grid .topic-card").forEach((card) => {
    wikiSummary(card.dataset.title)
      .then((sum) => { card.querySelector("span").textContent = trimText(sum.description || sum.extract || "", 110); })
      .catch(() => {
        // No exact article: send this card to a search instead
        card.href = `#/search/${encodeURIComponent(card.dataset.title)}`;
        card.querySelector("span").textContent = "Search the library for this →";
      });
  });
}

function siblingsHtml(s) {
  const cat = CATEGORIES.find((c) => c.name === s.category);
  const others = cat.subjects.filter((x) => x !== s);
  if (!others.length) return "";
  return `<h2 class="shelf-head">More in ${esc(cat.name)}</h2>
    <div class="chips">${others.map((x) => `<a class="chip" href="#/subject/${x.slug}">${x.html}</a>`).join("")}</div>`;
}

/* ---------- All subjects ---------- */
function showAllSubjects() {
  markActive(null);
  document.title = `All subjects — ${SITE_NAME}`;
  $content.innerHTML = `
    <header class="article-head">
      <p class="kicker">The catalog</p>
      <h1>All ${SUBJECTS.length} subjects</h1>
      <div class="article-tools">
        <a href="#/random-subject">Random subject</a>
      </div>
    </header>
    <div class="cat-index">
      ${CATEGORIES.map((c) => `
        <section class="cat-block">
          <h2><a href="#/category/${c.slug}">${esc(c.name)}</a> <span class="count">${c.subjects.length}</span></h2>
          <div class="chips">${c.subjects.map((s) => `<a class="chip" href="#/subject/${s.slug}">${s.html}</a>`).join("")}</div>
        </section>`).join("")}
    </div>`;
  $content.scrollTop = 0;
}

/* ---------- One category ---------- */
function showCategory(slug) {
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return showAllSubjects();
  markActive(null);
  const d = $subjects.querySelector(`details[data-cat="${slug}"]`);
  if (d) d.open = true;
  document.title = `${c.name} — ${SITE_NAME}`;
  $content.innerHTML = `
    <header class="article-head">
      <p class="kicker"><a href="#/subjects">All subjects</a> › Category</p>
      <h1>${esc(c.name)}</h1>
      <div class="article-tools">
        <a href="#/papers/${encodeURIComponent(c.name)}">Research papers</a>
      </div>
    </header>
    <div class="topic-grid">
      ${c.subjects.map((s) => `
        <a class="topic-card" href="#/subject/${s.slug}">
          <strong>${s.html}</strong>
          <span>${esc(trimText(s.topics.slice(0, 5).join(" · "), 120))}</span>
        </a>`).join("")}
    </div>`;
  $content.scrollTop = 0;
}

/* ---------- Your own guides (Markdown in /pages) ---------- */
async function showGuide(slug) {
  const p = MY_PAGES.find((x) => guideSlug(x) === slug);
  if (!p) return showError(new Error("That guide isn't listed in library-config.js."));
  markActive(`guide:${slug}`);
  document.title = `${p.title} — ${SITE_NAME}`;
  setLoading(`Opening “${p.title}”`);
  try {
    let md;
    if (window.INLINE_PAGES && INLINE_PAGES[p.file]) {
      md = INLINE_PAGES[p.file];          // single-file test version
    } else {
      const res = await fetch(`pages/${p.file}`, { cache: "no-cache" });
      if (!res.ok) throw new Error(`Couldn't find pages/${p.file}. Check the file name.`);
      md = await res.text();
    }
    // [[Wikipedia title]] or [[Wikipedia title|link text]] → library link
    md = md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, label) => `[${label || t}](#/wiki/${toSlug(t.trim())})`);
    const html = DOMPurify.sanitize(marked.parse(md));
    $content.innerHTML = `
      <header class="article-head">
        <p class="kicker">★ K.Flym's Guide</p>
        <h1>${esc(p.title)}</h1>
      </header>
      <div class="wiki guide">${html}</div>`;
    $content.querySelectorAll(".guide a[href^='http']").forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
    $content.scrollTop = 0;
  } catch (e) { showError(e); }
}

/* ---------- Random ---------- */
async function showRandom() {
  setLoading("Picking a random book");
  try {
    const data = await wikiApi({ action: "query", list: "random", rnnamespace: 0, rnlimit: 1 });
    location.replace(`#/wiki/${toSlug(data.query.random[0].title)}`);
  } catch (e) { showError(e); }
}

/* ---------- Search: tabs ---------- */
function searchTabs(q, active) {
  return `<div class="tabs">
    <a href="#/search/${encodeURIComponent(q)}" class="${active === "search" ? "on" : ""}">Articles</a>
    <a href="#/papers/${encodeURIComponent(q)}" class="${active === "papers" ? "on" : ""}">Research papers</a>
  </div>`;
}

/* ---------- Search: Wikipedia articles (+ your guides) ---------- */
async function showSearch(q, offset = 0) {
  markActive(null);
  document.title = `"${q}" — ${SITE_NAME}`;
  if (offset === 0) setLoading(`Searching for “${q}”`);
  try {
    const data = await wikiApi({
      action: "query", list: "search", srsearch: q, srlimit: 20, sroffset: offset,
      srprop: "snippet", srinfo: "totalhits|suggestion",
    });
    const hits = data.query.search;
    const info = data.query.searchinfo || {};
    const items = hits.map((r) => `
      <div class="result">
        <a class="r-title" href="#/wiki/${toSlug(r.title)}">${esc(r.title)}</a>
        <p>${cleanSnippet(r.snippet)}…</p>
      </div>`).join("");

    if (offset === 0) {
      const guides = matchGuides(q);
      const subjHits = matchSubjects(q).slice(0, 8);
      const notice = searchNotice; searchNotice = "";
      const sugg = info.suggestion
        ? ` Did you mean <a href="#/search/${encodeURIComponent(info.suggestion)}">${esc(info.suggestion)}</a>?` : "";
      $content.innerHTML = `
        ${notice ? `<p class="notice">${notice}</p>` : ""}
        <h1 class="results-head">Results for “${esc(q)}”</h1>
        ${searchTabs(q, "search")}
        ${subjHits.length ? `<div class="subject-hits"><strong>Subjects</strong>
          ${subjHits.map((s) => `<a class="chip" href="#/subject/${s.slug}">${s.html}</a>`).join("")}</div>` : ""}
        <p class="results-meta">${(info.totalhits || 0).toLocaleString()} articles found.${sugg}</p>
        ${guides.length ? `<div class="guide-hits"><strong>★ From K.Flym's Guides</strong>
          ${guides.map((p) => `<a href="#/guide/${encodeURIComponent(guideSlug(p))}">${esc(p.title)}</a>`).join("")}</div>` : ""}
        <div id="results">${items || "<p>No articles found. Try different words, or check the Research papers tab.</p>"}</div>`;
    } else {
      document.getElementById("results").insertAdjacentHTML("beforeend", items);
    }

    document.querySelector(".more-btn")?.remove();
    if (data.continue) addMoreButton(() => showSearch(q, data.continue.sroffset));
  } catch (e) { showError(e); }
}

function addMoreButton(onClick) {
  const btn = document.createElement("button");
  btn.className = "more-btn";
  btn.textContent = "Load more results";
  btn.onclick = () => { btn.disabled = true; btn.textContent = "Loading…"; onClick(); };
  $content.appendChild(btn);
}

// Wikipedia snippets only contain <span class="searchmatch">; keep those, escape the rest.
function cleanSnippet(html) {
  return esc(html.replace(/<span class="searchmatch">/g, "\u0001").replace(/<\/span>/g, "\u0002").replace(/<[^>]+>/g, ""))
    .replace(/\u0001/g, '<span class="searchmatch">').replace(/\u0002/g, "</span>");
}

/* ---------- Search: research papers (OpenAlex, 250M+ scholarly works) ---------- */
async function showPapers(q, page = 1, sort = "relevance") {
  markActive(null);
  document.title = `Papers: "${q}" — ${SITE_NAME}`;
  if (page === 1) setLoading(`Searching research papers for “${q}”`);
  try {
    const url = new URL(OPENALEX);
    url.searchParams.set("search", q);
    url.searchParams.set("per-page", "20");
    url.searchParams.set("page", page);
    url.searchParams.set("mailto", CONTACT_EMAIL);
    if (sort === "cited") url.searchParams.set("sort", "cited_by_count:desc");
    if (sort === "newest") url.searchParams.set("sort", "publication_date:desc");
    const res = await fetch(url);
    if (!res.ok) throw new Error(`The paper database returned ${res.status}`);
    const data = await res.json();

    const items = data.results.map(paperHtml).join("");
    if (page === 1) {
      $content.innerHTML = `
        <h1 class="results-head">Results for “${esc(q)}”</h1>
        ${searchTabs(q, "papers")}
        <p class="results-meta">${(data.meta.count || 0).toLocaleString()} papers found ·
          Sort: <select id="paper-sort">
            <option value="relevance">Most relevant</option>
            <option value="cited">Most cited</option>
            <option value="newest">Newest</option>
          </select></p>
        <div id="results">${items || "<p>No papers found. Try broader words.</p>"}</div>`;
      const sel = document.getElementById("paper-sort");
      sel.value = sort;
      sel.onchange = () => showPapers(q, 1, sel.value);
    } else {
      document.getElementById("results").insertAdjacentHTML("beforeend", items);
    }
    document.querySelector(".more-btn")?.remove();
    if (page * 20 < data.meta.count && page < 10) addMoreButton(() => showPapers(q, page + 1, sort));
  } catch (e) { showError(e); }
}

function paperHtml(w) {
  const authors = (w.authorships || []).map((a) => a.author?.display_name).filter(Boolean);
  const authorText = authors.length > 3 ? `${authors.slice(0, 3).join(", ")} et al.` : authors.join(", ");
  const venue = w.primary_location?.source?.display_name;
  const link = w.doi || w.primary_location?.landing_page_url || w.id;
  const pdf = w.open_access?.oa_url;
  const abstract = rebuildAbstract(w.abstract_inverted_index);
  return `
    <div class="result paper">
      <a class="r-title" href="${esc(link)}" target="_blank" rel="noopener">${esc(w.display_name || "Untitled")}</a>
      <p class="paper-meta">${esc(authorText || "Unknown authors")}${w.publication_year ? ` · ${w.publication_year}` : ""}${venue ? ` · <em>${esc(venue)}</em>` : ""}</p>
      ${abstract ? `<p>${esc(trimText(abstract, 320))}</p>` : ""}
      <p class="paper-badges">
        <span>Cited ${(w.cited_by_count || 0).toLocaleString()}×</span>
        ${pdf ? `<a href="${esc(pdf)}" target="_blank" rel="noopener">Free full text ↗</a>` : ""}
        ${w.doi ? `<a href="${esc(w.doi)}" target="_blank" rel="noopener">DOI ↗</a>` : ""}
      </p>
    </div>`;
}

// OpenAlex stores abstracts as {word: [positions]}; put the words back in order.
function rebuildAbstract(inv) {
  if (!inv) return "";
  const words = [];
  for (const [word, positions] of Object.entries(inv)) positions.forEach((p) => (words[p] = word));
  return words.join(" ").replace(/\s+/g, " ").trim();
}

/* ---------- Article ---------- */
async function showArticle(title, anchor) {
  setLoading(`Opening “${title}”`);
  try {
    const data = await wikiApi({
      action: "parse", page: title, prop: "text|displaytitle|sections",
      redirects: 1, disableeditsection: 1, disabletoc: 1,
    });
    const p = data.parse;
    const realTitle = p.title;
    if (realTitle !== title) history.replaceState(null, "", `#/wiki/${toSlug(realTitle)}`);

    const subj = SUBJECTS.find((s) => s.page.toLowerCase() === realTitle.toLowerCase());
    markActive(subj ? `subject:${subjectSlug(subj)}` : null);
    document.title = `${realTitle} — ${SITE_NAME}`;

    const body = sanitize(p.text);
    const sections = (p.sections || []).filter((s) => s.toclevel === 1);
    const toc = sections.length > 2 ? `
      <nav class="toc"><strong>Contents</strong><ol>
        ${sections.map((s) => `<li><a href="#${esc(s.anchor)}" data-anchor="${esc(s.anchor)}">${esc(stripTags(s.line))}</a></li>`).join("")}
      </ol></nav>` : "";

    const wikiUrl = `https://en.wikipedia.org/wiki/${toSlug(realTitle)}`;
    $content.innerHTML = `
      <header class="article-head">
        <h1>${esc(stripTags(p.displaytitle || realTitle))}</h1>
        <div class="article-tools">
          <a href="#/papers/${encodeURIComponent(realTitle)}">Research papers on this</a>
          <a href="${wikiUrl}" target="_blank" rel="noopener">View on Wikipedia ↗</a>
          <button type="button" id="cite-btn">Copy citation</button>
          <a href="#/random">Random article</a>
        </div>
      </header>
      ${toc}
      <div class="wiki"></div>
      <p class="attribution">
        Text from the Wikipedia article “<a href="${wikiUrl}" target="_blank" rel="noopener">${esc(realTitle)}</a>”,
        available under the <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> license.
        Wikipedia is a great starting point. For serious academic work, follow the references or check the research papers.
      </p>`;
    $content.querySelector(".wiki").appendChild(body);

    document.getElementById("cite-btn").addEventListener("click", (e) => {
      const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
      const cite = `"${realTitle}." Wikipedia, Wikimedia Foundation. ${wikiUrl}. Accessed ${today}.`;
      navigator.clipboard?.writeText(cite).then(() => {
        e.target.textContent = "Copied!";
        setTimeout(() => (e.target.textContent = "Copy citation"), 1500);
      });
    });

    if (anchor) scrollToAnchor(anchor); else $content.scrollTop = 0;

    // Articles about places get a "Show on map" button
    wikiApi({ action: "query", titles: realTitle, prop: "coordinates", coprimary: "primary" }).then((r) => {
      const c = r.query?.pages?.[0]?.coordinates?.[0];
      const tools = document.querySelector(".article-tools");
      if (!c || (c.globe && c.globe !== "earth") || !tools) return;
      tools.insertAdjacentHTML("afterbegin",
        `<a href="#/map/${encodeURIComponent(`@${c.lat},${c.lon},${realTitle}`)}" class="tool-map">🌍 Show on map</a>`);
    }).catch(() => {});
  } catch (e) {
    const missing = /doesn't exist|missingtitle/i.test(e.message);
    if (missing) {
      searchNotice = `There's no article titled exactly “${esc(title)}”, so here are the closest matches.`;
      return location.replace(`#/search/${encodeURIComponent(title)}`);
    }
    showError(e, ` <br><br><a href="#/search/${encodeURIComponent(title)}">Search for “${esc(title)}” instead →</a>`);
  }
}

function stripTags(html) {
  const d = document.createElement("div");
  d.innerHTML = html;
  return d.textContent;
}

// Turn Wikipedia's HTML into safe, in-app HTML.
function sanitize(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script, iframe, object, embed, form, input, button, style, link, meta").forEach((n) => n.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((a) => {
      if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
    });
  });

  doc.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    let m;
    if ((m = href.match(/^\/wiki\/([^#?]+)(#.*)?$/))) {
      const target = decodeURIComponent(m[1]);
      if (/^[A-Za-z_ ]+:/.test(target) && !/^Category:/.test(target)) {
        a.href = "https://en.wikipedia.org" + href;
        a.target = "_blank"; a.rel = "noopener";
      } else {
        a.setAttribute("href", `#/wiki/${toSlug(target.replace(/_/g, " "))}`);
      }
    } else if (href.startsWith("#")) {
      a.dataset.anchor = href.slice(1);
    } else if (href.startsWith("/w/") || href.startsWith("//")) {
      a.href = (href.startsWith("//") ? "https:" : "https://en.wikipedia.org") + href;
      a.target = "_blank"; a.rel = "noopener";
    } else if (/^https?:/.test(href)) {
      a.target = "_blank"; a.rel = "noopener";
    }
  });

  doc.querySelectorAll("img").forEach((img) => {
    ["src", "srcset"].forEach((attr) => {
      const v = img.getAttribute(attr);
      if (v) img.setAttribute(attr, v.replace(/(^|,\s*)\/\//g, "$1https://"));
    });
    img.loading = "lazy";
  });

  const frag = document.createDocumentFragment();
  [...doc.body.childNodes].forEach((n) => frag.appendChild(n));
  return frag;
}

$content.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-anchor]");
  if (!a) return;
  e.preventDefault();
  scrollToAnchor(a.dataset.anchor);
});

function scrollToAnchor(id) {
  const el = document.getElementById(decodeURIComponent(id));
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
