/* ==========================================================
   K.Flym's Library — Pixel Swap (Fun zone)
   Upload any picture. Its pixels get rearranged (none added,
   none removed, none recolored) to form a target picture.

   PRESET TARGETS live in the "fun" folder. To add one, put a
   square-ish picture there and add a line below.
   Visitors can also upload their own target.
   ========================================================== */

const SWAP_TARGETS = [
  { name: "Barack Obama", file: "fun/obama.jpg" },
  { name: "Donald Trump", file: "fun/trump.jpg" },
  { name: "Joe Biden",    file: "fun/biden.jpg" },
];

const ps = { src: null, tgt: null, tgtName: "", n: 140, assign: null, srcPx: null, delays: null, anim: 0 };

// The single-file test version carries the pictures inside it
const targetSrc = (t) => (window.INLINE_IMAGES && INLINE_IMAGES[t.file]) || t.file;

/* ---------- Page ---------- */
function showPixelSwap() {
  markActive("fun:pixel-swap");
  document.title = `Pixel Swap — ${SITE_NAME}`;
  $content.innerHTML = `
    <header class="article-head">
      <p class="kicker">🎉 Fun zone</p>
      <h1>Pixel Swap</h1>
      <p class="rk-sub">Upload any picture (your cat, your lunch, your homework) and watch its <em>own pixels</em>
        rearrange themselves into a president, or anything else you like. Nothing is added, removed or recolored.
        Every dot you see came from your picture.</p>
    </header>

    <div class="rk-grid">
      <div class="rk-panel">
        <div class="rk-slot">
          <div class="rk-slot-label">1 · Your picture</div>
          <div class="rk-drop" id="ps-src-drop" tabindex="0" role="button" aria-label="Choose your picture">
            <img id="ps-src-img" alt="" hidden>
            <span id="ps-src-text">Drop a picture here<br>or <u>click to choose</u></span>
          </div>
          <input type="file" id="ps-src-file" accept="image/*" hidden>
        </div>

        <div class="rk-slot">
          <div class="rk-slot-label">2 · Turn it into…</div>
          <div class="rk-targets" role="radiogroup" aria-label="Target picture">
            ${SWAP_TARGETS.map((t, i) => `
              <button type="button" class="rk-target" data-i="${i}" role="radio" aria-checked="false" title="${esc(t.name)}">
                <img src="${esc(targetSrc(t))}" alt=""><span>${esc(t.name)}</span>
              </button>`).join("")}
            <button type="button" class="rk-target rk-own" id="ps-tgt-drop" role="radio" aria-checked="false" title="Upload your own target">
              <img id="ps-tgt-img" alt="" hidden><b id="ps-tgt-text">＋</b><span>Your own</span>
            </button>
          </div>
          <input type="file" id="ps-tgt-file" accept="image/*" hidden>
        </div>

        <label class="rk-option">Detail
          <select id="ps-n">
            <option value="96">Chunky (fast)</option>
            <option value="140" selected>Normal</option>
            <option value="200">Detailed (slower)</option>
          </select>
        </label>

        <button type="button" class="rk-go" id="ps-go" disabled>Swap the pixels!</button>
        <p class="rk-status" id="ps-status" role="status"></p>
      </div>

      <div class="rk-stage">
        <canvas id="ps-canvas" width="560" height="560"></canvas>
        <div class="rk-actions" id="ps-actions" hidden>
          <button type="button" class="map-btn-small" id="ps-replay">↻ Replay</button>
          <button type="button" class="map-btn-small" id="ps-reverse">⇄ Back to original</button>
          <button type="button" class="map-btn-small" id="ps-download">⬇ Download</button>
        </div>
        <p class="rk-proof" id="ps-proof"></p>
      </div>
    </div>

    <h2 class="shelf-head">How does it work?</h2>
    <p class="rk-how">Both pictures are shrunk to the same grid of pixels. Your pixels are lined up from darkest to lightest,
      and so are the target's, then the darkest goes where the target is darkest, and so on. Finally, millions of
      quick swaps nudge each pixel toward a spot with a closer colour. In maths this is called an
      <a href="#/wiki/Assignment_problem">assignment problem</a>.</p>
    <div class="chips">
      ${["Pixel", "Assignment problem", "Optimal transport", "Image histogram", "Photomosaic", "President of the United States"]
        .map((t) => `<a class="chip" href="#/wiki/${toSlug(t)}">${esc(t)}</a>`).join("")}
    </div>`;
  $content.scrollTop = 0;

  drawPlaceholder();

  hookUpload("ps-src-drop", "ps-src-file", (img) => { ps.src = img; showThumb("src", img); readyCheck(); }, true);
  hookUpload("ps-tgt-drop", "ps-tgt-file", (img) => {
    ps.tgt = img; ps.tgtName = "custom"; showThumb("tgt", img); pickTarget(-1); readyCheck();
  }, false);

  document.querySelectorAll(".rk-target[data-i]").forEach((b) => {
    b.onclick = () => {
      const t = SWAP_TARGETS[+b.dataset.i];
      loadImage(targetSrc(t))
        .then((img) => { ps.tgt = img; ps.tgtName = t.name; pickTarget(+b.dataset.i); readyCheck(); })
        .catch(() => psStatus(`Couldn't load ${t.file}. Is it in the fun folder?`));
    };
  });

  document.getElementById("ps-go").onclick = runSwap;
  document.getElementById("ps-replay").onclick = () => animate(0, 1);
  document.getElementById("ps-reverse").onclick = (e) => {
    const toOriginal = e.target.dataset.state !== "orig";
    animate(toOriginal ? 1 : 0, toOriginal ? 0 : 1);
    e.target.dataset.state = toOriginal ? "orig" : "";
    e.target.textContent = toOriginal ? "⇄ Swap again" : "⇄ Back to original";
  };
  document.getElementById("ps-download").onclick = downloadResult;

  // Restore previous picks, or start with the first preset
  if (ps.src) showThumb("src", ps.src);
  if (ps.tgtName === "custom" && ps.tgt) { showThumb("tgt", ps.tgt); pickTarget(-1); readyCheck(); }
  else {
    const i = Math.max(0, SWAP_TARGETS.findIndex((t) => t.name === ps.tgtName));
    document.querySelector(`.rk-target[data-i="${i}"]`)?.click();
  }
  readyCheck();
}

/* ---------- Uploads ---------- */
function hookUpload(dropId, inputId, onImage, allowDrop) {
  const drop = document.getElementById(dropId);
  const input = document.getElementById(inputId);
  const take = (file) => {
    if (!file || !file.type.startsWith("image/")) return psStatus("That file isn't a picture.");
    loadImage(URL.createObjectURL(file)).then(onImage).catch(() => psStatus("Couldn't read that picture. Try a JPG or PNG."));
  };
  drop.onclick = () => input.click();
  drop.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } };
  input.onchange = () => { take(input.files[0]); input.value = ""; };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); take(e.dataTransfer.files[0]); };
}

function loadImage(src) {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = src;
  });
}

function showThumb(which, img) {
  const el = document.getElementById(`ps-${which}-img`);
  if (!el) return;
  el.src = img.src;
  el.hidden = false;
  const txt = document.getElementById(`ps-${which}-text`);
  if (txt) txt.hidden = true;
}

function pickTarget(i) {
  document.querySelectorAll(".rk-target").forEach((b) => {
    const on = i === -1 ? b.id === "ps-tgt-drop" : b.dataset.i === String(i);
    b.classList.toggle("on", on);
    b.setAttribute("aria-checked", String(on));
  });
}

function readyCheck() {
  const go = document.getElementById("ps-go");
  if (!go) return;
  go.disabled = !(ps.src && ps.tgt);
  psStatus(ps.src && ps.tgt ? `Ready to turn your picture into ${ps.tgtName === "custom" ? "your target" : ps.tgtName}.`
    : !ps.src ? "Add your picture to start." : "Pick a target picture.");
}
function psStatus(t) { const s = document.getElementById("ps-status"); if (s) s.textContent = t; }

/* ---------- Core: pixels in, rearranged pixels out ---------- */
function toPixels(img, n) {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const side = Math.min(img.naturalWidth, img.naturalHeight);           // centre square crop
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, n, n);
  return ctx.getImageData(0, 0, n, n).data;
}

// assign[targetPosition] = index of the source pixel that ends up there
function computeAssignment(src, tgt, n) {
  const N = n * n;
  const byLum = (px) => {
    const lum = new Float32Array(N);
    for (let i = 0; i < N; i++) lum[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    return Array.from({ length: N }, (_, i) => i).sort((a, b) => lum[a] - lum[b]);
  };
  const srcOrder = byLum(src), tgtOrder = byLum(tgt);
  const assign = new Int32Array(N);
  for (let k = 0; k < N; k++) assign[tgtOrder[k]] = srcOrder[k];

  // Polish: swap pairs of pixels whenever that brings both closer to the colour they should be
  const err = (t, s) => {
    const dr = tgt[t * 4] - src[s * 4], dg = tgt[t * 4 + 1] - src[s * 4 + 1], db = tgt[t * 4 + 2] - src[s * 4 + 2];
    return dr * dr * 2 + dg * dg * 4 + db * db * 3;
  };
  const W = Math.max(50, Math.round(N / 150));
  const iters = N * 80;
  for (let it = 0; it < iters; it++) {
    const k = (Math.random() * N) | 0;
    const m = it % 10 === 0 ? (Math.random() * N) | 0
      : Math.min(N - 1, Math.max(0, k + (((Math.random() * 2 - 1) * W) | 0)));
    const a = tgtOrder[k], b = tgtOrder[m];
    const sa = assign[a], sb = assign[b];
    if (err(a, sb) + err(b, sa) < err(a, sa) + err(b, sb)) { assign[a] = sb; assign[b] = sa; }
  }
  return assign;
}

async function runSwap() {
  const go = document.getElementById("ps-go");
  go.disabled = true;
  ps.n = +document.getElementById("ps-n").value;
  psStatus("Shuffling pixels…");
  await new Promise((r) => setTimeout(r, 30));      // let the message show
  try {
    const n = ps.n;
    ps.srcPx = toPixels(ps.src, n);
    const tgtPx = toPixels(ps.tgt, n);
    const t0 = performance.now();
    ps.assign = computeAssignment(ps.srcPx, tgtPx, n);
    ps.delays = new Float32Array(n * n).map(() => Math.random() * 0.45);
    psStatus(`Done in ${((performance.now() - t0) / 1000).toFixed(1)} s.`);
    document.getElementById("ps-actions").hidden = false;
    const rev = document.getElementById("ps-reverse");
    rev.dataset.state = "";
    rev.textContent = "⇄ Back to original";
    document.getElementById("ps-proof").textContent =
      `${(n * n).toLocaleString()} pixels, every one of them from your picture, just moved around.`;
    animate(0, 1);
  } catch (e) {
    psStatus(e.name === "SecurityError"
      ? "Your browser blocked reading that picture (this can happen when the site is opened as a file). Try “Your own” to upload a target, or use the live website."
      : `Something went wrong: ${e.message}`);
  } finally {
    go.disabled = false;
  }
}

/* ---------- Animation: every pixel flies to its new home ---------- */
function animate(from, to) {
  cancelAnimationFrame(ps.anim);
  const canvas = document.getElementById("ps-canvas");
  if (!canvas || !ps.assign) return;
  const n = ps.n, N = n * n, ctx = canvas.getContext("2d");
  const small = document.createElement("canvas");
  small.width = small.height = n;
  const sctx = small.getContext("2d");
  const frame = sctx.createImageData(n, n);
  const out = frame.data;
  const duration = 3200, start = performance.now();
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  const step = (now) => {
    if (!document.getElementById("ps-canvas")) return;            // user left the page
    const raw = Math.min(1, (now - start) / duration);
    const p = from + (to - from) * raw;
    out.fill(0);
    for (let t = 0; t < N; t++) {
      const s = ps.assign[t];
      const q = ease(Math.min(1, Math.max(0, (p - ps.delays[t]) / 0.55)));
      const sx = s % n, sy = (s / n) | 0;
      const x = Math.round(sx + ((t % n) - sx) * q);
      const y = Math.round(sy + (((t / n) | 0) - sy) * q);
      const o = (y * n + x) * 4, i = s * 4;
      out[o] = ps.srcPx[i]; out[o + 1] = ps.srcPx[i + 1]; out[o + 2] = ps.srcPx[i + 2]; out[o + 3] = 255;
    }
    sctx.putImageData(frame, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#1d1b17";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
    if (raw < 1) ps.anim = requestAnimationFrame(step);
  };
  ps.anim = requestAnimationFrame(step);
}

function drawPlaceholder() {
  const c = document.getElementById("ps-canvas");
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1d1b17";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f7f3ea";
  ctx.font = "600 22px Inter, sans-serif";
  ctx.fillText("Your swapped picture", c.width / 2, c.height / 2 - 6);
  ctx.fillStyle = "#cfc6b4";
  ctx.font = "15px Inter, sans-serif";
  ctx.fillText("will appear here", c.width / 2, c.height / 2 + 22);
}

function downloadResult() {
  const n = ps.n, scale = Math.max(1, Math.floor(800 / n));
  const small = document.createElement("canvas");
  small.width = small.height = n;
  const sctx = small.getContext("2d");
  const img = sctx.createImageData(n, n);
  for (let t = 0; t < n * n; t++) {
    const s = ps.assign[t] * 4;
    img.data.set([ps.srcPx[s], ps.srcPx[s + 1], ps.srcPx[s + 2], 255], t * 4);
  }
  sctx.putImageData(img, 0, 0);
  const c = document.createElement("canvas");
  c.width = c.height = n * scale;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, c.width, c.height);
  const a = document.createElement("a");
  a.download = `pixel-swap-${slugify(ps.tgtName || "picture")}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}
