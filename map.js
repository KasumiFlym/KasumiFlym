/* ==========================================================
   K.Flym's Library — World Map
   Search the map with ANY words ("biggest houses in the world",
   "volcanoes", "castles in Scotland"). How it works:
     1. Search Wikipedia for the words.
     2. Pin every matching article that has map coordinates.
     3. If a "List of …" article comes up (e.g. "List of largest
        houses"), pin everything that list links to.
     4. If nothing has coordinates, look the words up as a place
        name with OpenStreetMap.
   Click anywhere on the map to find articles about places nearby.
   ========================================================== */

const MAP_EXAMPLES = [
  "biggest houses in the world", "tallest buildings", "active volcanoes", "largest stadiums",
  "castles in Scotland", "World Heritage Sites in Haiti", "battles of World War II",
  "ancient wonders", "largest libraries", "famous shipwrecks", "deepest caves", "best universities",
];

const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const CLUSTER = "https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/";

let __map = null, __cluster = null, __results = [], __leafletReady = null, __mapSearchId = 0;

function loadCss(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet"; l.href = href;
  document.head.appendChild(l);
}
function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error("Couldn't load the map library. Check your connection."));
    document.head.appendChild(s);
  });
}
function loadLeaflet() {
  if (!__leafletReady) {
    loadCss(LEAFLET + "leaflet.min.css");
    loadCss(CLUSTER + "MarkerCluster.css");
    loadCss(CLUSTER + "MarkerCluster.Default.css");
    __leafletReady = loadScript(LEAFLET + "leaflet.min.js").then(() => loadScript(CLUSTER + "leaflet.markercluster.js"));
    __leafletReady.catch(() => { __leafletReady = null; });
  }
  return __leafletReady;
}

function teardownMap() {
  if (window.teardownMapFun) teardownMapFun();
  if (__map) { __map.remove(); __map = null; __cluster = null; }
  $content.classList.remove("map-mode");
}

const earthUrl = (lat, lon) => `https://earth.google.com/web/@${lat},${lon},0a,1500d,35y,0h,45t,0r`;

/* ---------- Page ---------- */
async function showMap(q) {
  markActive("map");
  document.title = `World Map — ${SITE_NAME}`;

  if (!__map || !document.getElementById("world-map")) {
    teardownMap();
    $content.classList.add("map-mode");
    $content.innerHTML = `
      <div class="map-page">
        <div class="map-top">
          <form class="map-search" id="map-search">
            <input type="search" id="map-q" placeholder="Search the world: “biggest houses in the world”, “volcanoes”, “Jacmel”…" aria-label="Search the map">
            <button type="submit">Search map</button>
          </form>
          <div class="map-chips">
            ${MAP_EXAMPLES.map((t) => `<a class="chip" href="#/map/${encodeURIComponent(t)}">${esc(t)}</a>`).join("")}
          </div>
          ${window.mapFunBarHtml ? mapFunBarHtml() : ""}
        </div>
        <div class="map-body">
          <aside class="map-results" id="map-results">
            <p class="map-hint"><strong>How to use</strong><br>
              Search for anything: places, kinds of buildings, events, nature.<br><br>
              Or <strong>click anywhere</strong> on the map to see what's there.<br><br>
              <button type="button" class="map-btn-small" id="near-me">📍 What's near me?</button></p>
          </aside>
          <div class="map-wrap">
            <div id="world-map" role="application" aria-label="World map"><p class="loading" style="padding:20px">Loading the map</p></div>
          </div>
        </div>
      </div>`;

    document.getElementById("map-search").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = document.getElementById("map-q").value.trim();
      if (v) location.hash = `#/map/${encodeURIComponent(v)}`;
    });
    document.getElementById("near-me").addEventListener("click", nearMe);

    try { await loadLeaflet(); } catch (e) { return showError(e); }
    if (!document.getElementById("world-map")) return;   // user navigated away meanwhile
    buildMap();
  }

  if (q) {
    document.getElementById("map-q").value = q.startsWith("@") ? "" : q;
    if (q.startsWith("@")) {
      // "@lat,lon,Title" comes from an article's "Show on map" button
      const [lat, lon, ...rest] = q.slice(1).split(",");
      const title = rest.join(",");
      __map.setView([+lat, +lon], 15);
      exploreNearby(+lat, +lon, title);
    } else {
      mapSearch(q);
    }
  }
}

function buildMap() {
  document.getElementById("world-map").innerHTML = "";
  const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
  });
  const labels = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19, attribution: "Labels © Esri",
  });
  const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "© OpenStreetMap contributors",
  });
  const terrain = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
    maxZoom: 17, attribution: "© OpenTopoMap (CC-BY-SA), © OpenStreetMap contributors",
  });
  const satWithLabels = L.layerGroup([satellite, labels]);

  __map = L.map("world-map", { worldCopyJump: true, zoomControl: true, minZoom: 2 }).setView([20, 0], 2);
  satWithLabels.addTo(__map);
  L.control.layers({ "Satellite": satWithLabels, "Street map": street, "Terrain": terrain }, null, { position: "topright" }).addTo(__map);
  L.control.scale().addTo(__map);

  __cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45 });
  __map.addLayer(__cluster);

  // Click on empty map → "What's here?"
  __map.on("click", (e) => {
    const { lat, lng } = e.latlng.wrap();
    L.popup().setLatLng(e.latlng).setContent(`
      <div class="pop">
        <p class="pop-coords">${lat.toFixed(4)}, ${lng.toFixed(4)}</p>
        <button type="button" class="map-btn-small" data-near="${lat},${lng}">🔎 What's here?</button>
        <a class="map-btn-small" href="${earthUrl(lat, lng)}" target="_blank" rel="noopener">Google Earth ↗</a>
      </div>`).openOn(__map);
  });
  __map.getContainer().addEventListener("click", (e) => {
    const b = e.target.closest("[data-near]");
    if (!b) return;
    const [lat, lon] = b.dataset.near.split(",").map(Number);
    __map.closePopup();
    exploreNearby(lat, lon);
  });
  setTimeout(() => __map && __map.invalidateSize(), 50);
  if (window.initMapFun) initMapFun();
}

/* ---------- Concept search ---------- */
async function mapSearch(q) {
  const id = ++__mapSearchId;
  setResultsHtml(`<p class="loading">Searching the world for “${esc(q)}”</p>`);
  __cluster.clearLayers();
  try {
    const found = new Map();
    const add = (p, source) => {
      const c = (p.coordinates || []).find((x) => !x.globe || x.globe === "earth");
      if (!c || found.has(p.title)) return;
      found.set(p.title, { title: p.title, lat: c.lat, lon: c.lon, desc: p.description || "", source, rank: p.index ?? 9999 });
    };

    // 1. Articles that match the words
    const s = await wikiApi({
      action: "query", generator: "search", gsrsearch: q, gsrlimit: 50, gsrnamespace: 0,
      prop: "coordinates|description", colimit: "max", coprimary: "primary",
    });
    if (id !== __mapSearchId) return;
    const hits = (s.query?.pages || []).sort((a, b) => a.index - b.index);
    hits.forEach((p) => add(p, "search"));

    // 2. "List of …" / ranking articles near the top → pin everything they link to
    const lists = hits.filter((p) => /^(list|lists|index) of\b/i.test(p.title) || /\b(largest|tallest|biggest|longest|oldest|deepest|highest|most)\b/i.test(p.title))
      .filter((p) => !p.coordinates).slice(0, 2);
    for (const list of lists) {
      setResultsHtml(`<p class="loading">Reading “${esc(list.title)}”</p>`);
      let cont = {};
      for (let round = 0; round < 3; round++) {
        const r = await wikiApi({
          action: "query", generator: "links", titles: list.title, gpllimit: "max", gplnamespace: 0,
          prop: "coordinates|description", colimit: "max", coprimary: "primary", ...cont,
        });
        if (id !== __mapSearchId) return;
        (r.query?.pages || []).forEach((p) => add(p, list.title));
        if (!r.continue?.gplcontinue) break;
        cont = { gplcontinue: r.continue.gplcontinue };
      }
    }

    // 3. Nothing pinnable? Treat it as a place name.
    if (!found.size) {
      const place = await geocode(q);
      if (id !== __mapSearchId) return;
      if (place) {
        __map.fitBounds(place.bounds, { maxZoom: 14 });
        exploreNearby(place.lat, place.lon, null, `Showing <strong>${esc(place.name)}</strong>. Here's what's around it:`);
        return;
      }
      setResultsHtml(`<p>No places found for “${esc(q)}”. Try different words, like a type of place (“lighthouses”) or a region (“volcanoes in Japan”).</p>`);
      return;
    }

    __results = [...found.values()].sort((a, b) => (a.source === "search" ? 0 : 1) - (b.source === "search" ? 0 : 1) || a.rank - b.rank);
    drawResults(q, lists.map((l) => l.title));

    // A single exact place (e.g. "Eiffel Tower") → zoom right in
    const top = __results[0];
    if (top && top.source === "search" && top.title.toLowerCase() === q.toLowerCase()) {
      __map.setView([top.lat, top.lon], 15);
      openPin(top);
    } else {
      __map.fitBounds(L.latLngBounds(__results.map((r) => [r.lat, r.lon])).pad(0.1), { maxZoom: 12 });
    }
  } catch (e) {
    setResultsHtml(`<div class="error-box">Map search failed: ${esc(e.message)}</div>`);
  }
}

async function geocode(q) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
    const [r] = await (await fetch(url, { headers: { Accept: "application/json" } })).json();
    if (!r) return null;
    const [s, n, w, e] = r.boundingbox.map(Number);
    return { name: r.display_name, lat: +r.lat, lon: +r.lon, bounds: [[s, w], [n, e]] };
  } catch { return null; }
}

/* ---------- What's nearby ---------- */
async function exploreNearby(lat, lon, focusTitle, intro) {
  const id = ++__mapSearchId;
  setResultsHtml(`<p class="loading">Looking around ${lat.toFixed(3)}, ${lon.toFixed(3)}</p>`);
  try {
    const r = await wikiApi({
      action: "query", list: "geosearch", gscoord: `${lat}|${lon}`, gsradius: 10000, gslimit: 100,
    });
    if (id !== __mapSearchId) return;
    __cluster.clearLayers();
    __results = (r.query?.geosearch || []).map((g, i) => ({ title: g.title, lat: g.lat, lon: g.lon, desc: `${(g.dist / 1000).toFixed(1)} km away`, source: "nearby", rank: i }));
    if (focusTitle && !__results.some((x) => x.title === focusTitle)) {
      __results.unshift({ title: focusTitle, lat, lon, desc: "", source: "nearby", rank: -1 });
    }
    if (!__results.length) {
      setResultsHtml(`<p>${intro || ""} No encyclopedia articles about places within 10 km of here. Try clicking closer to a town.</p>`);
      return;
    }
    drawResults(null, [], intro || `<strong>${__results.length}</strong> places within 10 km`);
    const focus = __results.find((x) => x.title === focusTitle);
    if (focus) openPin(focus);
  } catch (e) {
    setResultsHtml(`<div class="error-box">Couldn't look around here: ${esc(e.message)}</div>`);
  }
}

function nearMe() {
  if (!navigator.geolocation) return alertResults("Your browser can't share its location.");
  setResultsHtml(`<p class="loading">Finding you</p>`);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      __map.setView([lat, lon], 13);
      L.circleMarker([lat, lon], { radius: 8, color: "#1f4e79", fillOpacity: 0.8 }).addTo(__map).bindTooltip("You are here");
      exploreNearby(lat, lon, null, "Places near you:");
    },
    () => alertResults("Location permission was denied, so I can't show what's near you. You can click anywhere on the map instead."),
    { timeout: 10000 },
  );
}
function alertResults(msg) { setResultsHtml(`<p>${esc(msg)}</p>`); }

/* ---------- Results list + pins ---------- */
function setResultsHtml(html) {
  const el = document.getElementById("map-results");
  if (el) el.innerHTML = html;
}

function drawResults(q, lists, introHtml) {
  __cluster.clearLayers();
  __results.forEach((r) => {
    r.marker = L.marker([r.lat, r.lon], {
      title: r.title,
      icon: L.divIcon({ className: "pin", html: "<span></span>", iconSize: [20, 20], iconAnchor: [10, 10], popupAnchor: [0, -10] }),
    });
    r.marker.bindPopup(popupHtml(r), { maxWidth: 280, minWidth: 220 });
    r.marker.on("popupopen", () => { r.marker.setPopupContent(popupHtml(r)); fillPopup(r); });
    __cluster.addLayer(r.marker);
  });

  const head = q
    ? `<p class="map-count"><strong>${__results.length}</strong> places for “${esc(q)}”</p>
       ${lists.length ? `<p class="map-from">Including everything in: ${lists.map((l) => `<a href="#/wiki/${toSlug(l)}">${esc(l)}</a>`).join(", ")}</p>` : ""}`
    : `<p class="map-count">${introHtml}</p>`;

  setResultsHtml(`${head}
    <input type="search" class="map-filter" id="map-filter" placeholder="Filter these results…">
    <ol class="map-list" id="map-list">
      ${__results.map((r, i) => `<li data-i="${i}"><strong>${esc(r.title)}</strong>${r.desc ? `<span>${esc(r.desc)}</span>` : ""}</li>`).join("")}
    </ol>`);

  document.getElementById("map-list").addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (li) openPin(__results[+li.dataset.i]);
  });
  document.getElementById("map-filter").addEventListener("input", (e) => {
    const v = e.target.value.toLowerCase();
    document.querySelectorAll("#map-list li").forEach((li) => {
      const r = __results[+li.dataset.i];
      li.hidden = v && !(`${r.title} ${r.desc}`.toLowerCase().includes(v));
    });
  });
}

function openPin(r) {
  if (!r.marker) return;
  __cluster.zoomToShowLayer(r.marker, () => r.marker.openPopup());
  document.querySelectorAll("#map-list li").forEach((li) => li.classList.toggle("on", __results[+li.dataset.i] === r));
}

function popupHtml(r) {
  const s = r.summary;
  return `<div class="pop">
    ${s && s.thumbnail ? `<div class="pop-img"><img src="${esc(s.thumbnail.source)}" alt=""></div>` : ""}
    <h3>${esc(r.title)}</h3>
    ${r.desc ? `<p class="pop-desc">${esc(r.desc)}</p>` : ""}
    ${s === undefined ? `<p class="pop-extract loading">Loading</p>` : s ? `<p class="pop-extract">${esc(trimText(s.extract || "", 220))}</p>` : ""}
    <div class="pop-actions">
      <a class="map-btn-small" href="#/wiki/${toSlug(r.title)}">Read in library</a>
      <a class="map-btn-small" href="${earthUrl(r.lat, r.lon)}" target="_blank" rel="noopener">Google Earth ↗</a>
      <button type="button" class="map-btn-small" data-near="${r.lat},${r.lon}">Nearby</button>
    </div>
  </div>`;
}

async function fillPopup(r) {
  if (r.summary !== undefined) return;
  try { r.summary = await wikiSummary(r.title); } catch { r.summary = null; }
  if (r.marker.isPopupOpen()) r.marker.setPopupContent(popupHtml(r));
}
