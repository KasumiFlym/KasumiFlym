/* ==========================================================
   K.Flym's Library — World Map fun layers
   🦶 Bigfoot · 🛸 UFOs · 👽 Aliens & beings · 💀 Blue Skeleton Man
   🕵️ Alleged conspiracies · ⚔️ War replays · 🐾 Species tracking

   Data: fun/data/*.json (BFRO + NUFORC public datasets),
   GBIF (live wildlife records), Wikipedia (popups).
   Everything lives inside this one function so nothing clashes
   with the rest of the site's code.
   ========================================================== */
(function () {
  const GBIF = "https://api.gbif.org";
  const BACKBONE = "d7dddbf4-2cf0-4f39-9b2a-bb099caae36c";
  const state = { layers: {}, data: {}, replay: null, species: null };

  const fmtNum = (n) => Number(n).toLocaleString();
  const fmtDate8 = (d) => {
    if (!d) return "date unknown";
    const s = String(d);
    return new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8)))
      .toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  };
  const emojiIcon = (e, cls = "") => L.divIcon({ className: `mf-emoji ${cls}`, html: e, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12] });
  const clusterOf = (cls) => L.markerClusterGroup({
    chunkedLoading: true, showCoverageOnHover: false, maxClusterRadius: 50,
    iconCreateFunction: (c) => L.divIcon({ html: `<div><span>${fmtNum(c.getChildCount())}</span></div>`, className: `marker-cluster mf-cluster ${cls}`, iconSize: [40, 40] }),
  });

  async function loadData(name) {
    if (state.data[name]) return state.data[name];
    const inline = window.INLINE_DATA && INLINE_DATA[`fun/data/${name}.json`];
    if (inline) return (state.data[name] = inline);
    const res = await fetch(`fun/data/${name}.json`);
    if (!res.ok) throw new Error(`Couldn't load the ${name} data.`);
    return (state.data[name] = await res.json());
  }

  /* ---------------- Layer definitions ---------------- */
  const LAYERS = {
    bigfoot: {
      label: "🦶 Bigfoot", note: "Reported Bigfoot sightings (BFRO reports, 1869–2021)",
      async build() {
        const d = await loadData("bigfoot");
        const g = clusterOf("mf-c-bigfoot");
        g.addLayers(d.rows.map(([lat, lon, date, num, cls, place]) =>
          L.marker([lat, lon], { icon: emojiIcon("🦶") }).bindPopup(() => `
            <div class="pop"><h3>🦶 Bigfoot report${num ? ` #${num}` : ""}</h3>
            <p class="pop-desc">${esc(place || "Location withheld")} · ${date ? esc(new Date(date + "T00:00:00Z").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })) : "date unknown"}</p>
            <p class="pop-extract">${cls === "A" ? "<b>Class A:</b> a clear sighting reported by the witness." : cls === "B" ? "<b>Class B:</b> something heard or seen unclearly." : "<b>Class C:</b> second-hand report."}</p>
            <div class="pop-actions">
              ${num ? `<a class="map-btn-small" href="https://www.bfro.net/GDB/show_report.asp?id=${num}" target="_blank" rel="noopener">Read report ↗</a>` : ""}
              <a class="map-btn-small" href="#/wiki/Bigfoot">About Bigfoot</a>
            </div></div>`)));
        return { layer: g, count: d.rows.length };
      },
    },
    ufo: {
      label: "🛸 UFOs", note: "UFO reports to the National UFO Reporting Center (1906–2014)",
      async build() {
        const d = await loadData("ufo");
        const g = clusterOf("mf-c-ufo");
        g.addLayers(d.rows.map(([lat, lon, date, si, place, dur]) =>
          L.marker([lat, lon], { icon: emojiIcon("🛸") }).bindPopup(() => `
            <div class="pop"><h3>🛸 ${esc(cap(d.shapes[si]))}-shaped object</h3>
            <p class="pop-desc">${esc(place)} · ${fmtDate8(date)}</p>
            ${dur ? `<p class="pop-extract">Seen for: ${esc(dur)}</p>` : ""}
            <div class="pop-actions"><a class="map-btn-small" href="#/wiki/Unidentified_flying_object">About UFOs</a>
            <a class="map-btn-small" href="#/wiki/National_UFO_Reporting_Center">About NUFORC</a></div></div>`)));
        return { layer: g, count: d.rows.length };
      },
    },
    aliens: {
      label: "👽 Aliens & greys", note: "UFO reports that describe aliens, beings or “greys” (👽 = grey)",
      async build() {
        const d = await loadData("aliens");
        const g = clusterOf("mf-c-aliens");
        g.addLayers(d.rows.map(([lat, lon, date, si, place, ex, grey]) =>
          L.marker([lat, lon], { icon: emojiIcon(grey ? "👽" : "🫥", grey ? "mf-grey" : "") }).bindPopup(() => `
            <div class="pop"><h3>${grey ? "👽 “Grey” encounter" : "🫥 Being encounter"}</h3>
            <p class="pop-desc">${esc(place)} · ${fmtDate8(date)}</p>
            <p class="pop-extract">“${esc(ex)}”</p>
            <div class="pop-actions"><a class="map-btn-small" href="#/wiki/Grey_alien">About greys</a>
            <a class="map-btn-small" href="#/wiki/Close_encounter">Close encounters</a></div></div>`)));
        return { layer: g, count: d.rows.length };
      },
    },
    skeleton: {
      label: "💀 Blue Skeleton Man", note: "Every confirmed Blue Skeleton Man sighting on record",
      async build() {
        const m = L.marker([-48.8767, -123.3933], { icon: emojiIcon("💀", "mf-skel") }).bindPopup(`
          <div class="pop"><h3>💀 Blue Skeleton Man</h3>
          <p class="pop-desc">Confirmed sightings worldwide: <b>0</b></p>
          <p class="pop-extract">Either he doesn't exist, or he's very, very good. This pin marks
            <a href="#/wiki/Pole_of_inaccessibility">Point Nemo</a>, the place on Earth farthest from any land,
            which is exactly where we'd hide if we were him.</p>
          <div class="pop-actions"><a class="map-btn-small" href="#/wiki/Cryptozoology">Cryptozoology</a>
          <a class="map-btn-small" href="#/wiki/Urban_legend">Urban legends</a></div></div>`);
        setTimeout(() => { __map.setView([-48.88, -123.39], 4); m.openPopup(); }, 50);
        return { layer: L.layerGroup([m]), count: 0 };
      },
    },
    plots: {
      label: "🕵️ Conspiracy deaths", note: "Famous deaths with conspiracy theories: the claim, the official story, and why the argument never ends",
      async build() {
        const list = typeof CONSPIRACY_DEATHS !== "undefined" ? CONSPIRACY_DEATHS : [];
        const g = L.layerGroup();
        const KIND = {
          proven: { icon: "🗡️", color: "#2f6b3a", tag: "Plot twist: a real conspiracy", why: "Why there's nothing to argue about" },
          unsettled: { icon: "🕵️", color: "#b8860b", tag: "Forever unsettled", why: "Why nobody can ever win this argument" },
          fiction: { icon: "🎮", color: "#5b3a8a", tag: "Fiction (it's a story)", why: "Why nobody can ever win this argument" },
        };
        list.forEach((c) => {
          const k = KIND[c.kind] || KIND.unsettled;
          L.marker([c.lat, c.lon], { icon: emojiIcon(k.icon, `mf-plot mf-${c.kind}`) }).addTo(g).bindPopup(() => `
            <div class="pop mf-plot-pop"><h3>${esc(c.name)}</h3>
            <p class="pop-desc">${esc(c.place)} · ${esc(c.year)}</p>
            <p><span class="mf-status" style="background:${k.color}">${k.tag}</span></p>
            <p class="pop-extract"><b>The theory:</b> ${esc(c.theory)}</p>
            <p class="pop-extract"><b>The official story:</b> ${esc(c.official)}</p>
            <p class="pop-extract mf-why"><b>${k.why}:</b> ${esc(c.why)}</p>
            <p class="pop-extract mf-fallacy">${c.fallacy
              ? `🚨 <b>Fallacy alert:</b> <a href="#/wiki/${toSlug(c.fallacy[1])}">${esc(c.fallacy[0])}</a>`
              : `✅ <b>No fallacy needed:</b> this one really happened.`}</p>
            <div class="pop-actions">${(c.wiki || []).map((w) => `<a class="map-btn-small" href="#/wiki/${toSlug(w[1])}">${esc(w[0])}</a>`).join("")}</div></div>`,
            { maxWidth: 320, minWidth: 260 });
        });
        return { layer: g, count: list.length };
      },
    },
  };
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "Unknown");


  /* ---------------- War replays ---------------- */
  // Time: "day" replays use ISO dates; "year" replays use bc(year, fraction-of-year).
  const bc = (y, f) => -y + f;
  const REPLAYS = {
    poland: {
      title: "Invasion of Poland (1939)", unit: "day", key: [["Germany", "#3a3a3a"], ["Poland", "#d4213d"], ["Soviet Union", "#b8860b"]],
      intro: "Germany invades from the west, north and south on 1 September; the Soviet Union invades from the east on 17 September.",
      sides: [
        { name: "German 4th Army", color: "#3a3a3a", path: [["1939-09-01", 53.75, 17.2, 230000], ["1939-09-05", 53.12, 18.0, 230000], ["1939-09-16", 52.45, 20.6, 220000], ["1939-09-29", 52.42, 20.71, 210000]] },
        { name: "German 3rd Army", color: "#3a3a3a", path: [["1939-09-01", 53.45, 20.5, 320000], ["1939-09-10", 52.95, 21.3, 310000], ["1939-09-15", 52.29, 21.1, 300000], ["1939-09-22", 52.08, 23.6, 290000]] },
        { name: "German 10th Army", color: "#3a3a3a", path: [["1939-09-01", 50.8, 18.3, 400000], ["1939-09-03", 50.81, 19.12, 400000], ["1939-09-08", 52.15, 20.9, 380000], ["1939-09-28", 52.2, 20.95, 370000]] },
        { name: "German 14th Army", color: "#3a3a3a", path: [["1939-09-01", 49.6, 19.3, 300000], ["1939-09-06", 50.06, 19.94, 300000], ["1939-09-12", 49.82, 23.9, 280000], ["1939-09-21", 50.2, 23.0, 270000]] },
        { name: "Polish Army Pomorze & Poznań", color: "#d4213d", path: [["1939-09-01", 52.9, 17.6, 250000], ["1939-09-09", 52.2, 19.9, 220000], ["1939-09-19", 52.3, 20.4, 60000], ["1939-09-21", 52.3, 20.5, 0]] },
        { name: "Polish Army Kraków & Łódź", color: "#d4213d", path: [["1939-09-01", 50.6, 19.0, 300000], ["1939-09-08", 51.3, 21.0, 220000], ["1939-09-20", 50.45, 23.42, 100000], ["1939-09-27", 50.45, 23.42, 0]] },
        { name: "Warsaw defenders", color: "#d4213d", path: [["1939-09-01", 52.23, 21.01, 120000], ["1939-09-28", 52.23, 21.01, 100000], ["1939-09-29", 52.23, 21.01, 0]] },
        { name: "Polish Group Polesie", color: "#d4213d", path: [["1939-09-01", 52.0, 25.0, 60000], ["1939-09-25", 51.9, 23.6, 25000], ["1939-10-02", 51.64, 22.45, 18000], ["1939-10-06", 51.64, 22.45, 0]] },
        { name: "Soviet Belarusian Front", color: "#b8860b", path: [["1939-09-17", 53.9, 27.0, 300000], ["1939-09-22", 52.1, 23.7, 300000], ["1939-10-06", 52.1, 23.7, 300000]] },
        { name: "Soviet Ukrainian Front", color: "#b8860b", path: [["1939-09-17", 49.5, 26.5, 300000], ["1939-09-22", 49.84, 24.03, 300000], ["1939-10-06", 49.84, 24.03, 300000]] },
      ],
      events: [
        ["1939-09-01", 54.41, 18.67, "Germany attacks: the Battle of Westerplatte begins at dawn.", "Battle of Westerplatte"],
        ["1939-09-09", 52.2, 19.95, "Poland counterattacks at the Bzura, its biggest battle of the campaign.", "Battle of the Bzura"],
        ["1939-09-17", 52.0, 26.0, "The Soviet Union invades from the east under the Molotov–Ribbentrop Pact.", "Soviet invasion of Poland"],
        ["1939-09-22", 52.08, 23.65, "German and Soviet troops meet at Brest-Litovsk and hold a joint parade.", "German–Soviet military parade in Brest-Litovsk"],
        ["1939-09-28", 52.23, 21.01, "Warsaw surrenders after a three-week siege.", "Siege of Warsaw (1939)"],
        ["1939-10-06", 51.64, 22.45, "The last Polish field forces surrender after the Battle of Kock.", "Battle of Kock (1939)"],
      ],
    },
    napoleon: {
      title: "Napoleon's march on Moscow (1812)", unit: "day", key: [["French Grande Armée", "#1f4e79"], ["Russia", "#2f6b3a"]],
      intro: "The Grande Armée crosses into Russia with over 400,000 men. Watch the blob shrink: this follows Charles Minard's famous 1869 chart.",
      sides: [
        { name: "Grande Armée (main body)", color: "#1f4e79", path: [
          ["1812-06-24", 54.9, 23.9, 422000], ["1812-06-28", 54.69, 25.28, 400000], ["1812-07-28", 55.19, 30.2, 175000],
          ["1812-08-17", 54.78, 32.04, 145000], ["1812-09-07", 55.52, 35.82, 127000], ["1812-09-14", 55.75, 37.62, 100000],
          ["1812-10-19", 55.75, 37.62, 100000], ["1812-10-24", 55.01, 36.46, 96000], ["1812-11-03", 55.21, 34.29, 87000],
          ["1812-11-09", 54.78, 32.04, 55000], ["1812-11-17", 54.56, 31.43, 37000], ["1812-11-28", 54.3, 28.35, 28000],
          ["1812-12-08", 54.69, 25.28, 12000], ["1812-12-14", 54.9, 23.9, 10000]] },
        { name: "Russian army", color: "#2f6b3a", path: [
          ["1812-06-24", 54.69, 25.6, 130000], ["1812-07-25", 55.3, 30.6, 110000], ["1812-08-17", 54.8, 32.3, 120000],
          ["1812-09-07", 55.53, 35.9, 120000], ["1812-09-14", 55.6, 37.75, 90000], ["1812-10-06", 55.13, 36.99, 110000],
          ["1812-10-24", 54.95, 36.5, 110000], ["1812-11-03", 55.15, 34.5, 90000], ["1812-11-17", 54.5, 31.6, 60000],
          ["1812-11-28", 54.23, 28.5, 50000], ["1812-12-14", 54.69, 25.4, 27000]] },
      ],
      events: [
        ["1812-06-24", 54.9, 23.9, "The Grande Armée crosses the Niemen into Russia.", "French invasion of Russia"],
        ["1812-08-17", 54.78, 32.04, "Battle of Smolensk: the city burns, the Russians retreat again.", "Battle of Smolensk (1812)"],
        ["1812-09-07", 55.52, 35.82, "Battle of Borodino, the bloodiest single day of the Napoleonic Wars.", "Battle of Borodino"],
        ["1812-09-14", 55.75, 37.62, "Napoleon enters an abandoned Moscow; fires destroy most of the city.", "Fire of Moscow (1812)"],
        ["1812-10-19", 55.75, 37.62, "No surrender comes. Napoleon leaves Moscow as winter approaches.", "French invasion of Russia"],
        ["1812-11-28", 54.3, 28.35, "Crossing the Berezina river under attack, with terrible losses.", "Battle of Berezina"],
        ["1812-12-14", 54.9, 23.9, "Only about 10,000 men of the main body make it back across the Niemen.", "Charles Joseph Minard"],
      ],
    },
    hannibal: {
      title: "Hannibal crosses the Alps (218–216 BC)", unit: "year", key: [["Carthage (Hannibal)", "#8a2d1c"], ["Rome", "#5b3a8a"]],
      intro: "Hannibal marches from Spain over the Pyrenees and the Alps (with elephants) to attack Rome in Italy. Numbers are ancient estimates.",
      sides: [
        { name: "Hannibal's army", color: "#8a2d1c", path: [
          [bc(218, 0.3), 37.6, -0.98, 102000], [bc(218, 0.45), 40.72, 0.86, 90000], [bc(218, 0.55), 42.45, 2.95, 59000],
          [bc(218, 0.7), 43.95, 4.75, 46000], [bc(218, 0.8), 45.2, 6.9, 30000], [bc(218, 0.86), 45.07, 7.69, 26000],
          [bc(218, 0.97), 45.05, 9.6, 40000], [bc(217, 0.45), 43.18, 12.1, 50000], [bc(216, 0.6), 41.31, 16.13, 50000], [bc(216, 0.8), 41.31, 16.13, 45000]] },
        { name: "Roman army (Trebia)", color: "#5b3a8a", path: [[bc(218, 0.9), 45.25, 9.85, 40000], [bc(218, 0.97), 45.08, 9.65, 40000], [bc(218, 0.99), 45.08, 9.65, 0]] },
        { name: "Roman army (Trasimene)", color: "#5b3a8a", path: [[bc(217, 0.38), 43.46, 11.88, 25000], [bc(217, 0.45), 43.2, 12.05, 25000], [bc(217, 0.46), 43.2, 12.05, 0]] },
        { name: "Roman army (Cannae)", color: "#5b3a8a", path: [[bc(216, 0.5), 41.22, 16.07, 86000], [bc(216, 0.6), 41.3, 16.15, 86000], [bc(216, 0.61), 41.3, 16.15, 0]] },
      ],
      events: [
        [bc(218, 0.3), 37.6, -0.98, "Hannibal sets out from New Carthage (Cartagena) in Spain.", "Hannibal's crossing of the Alps"],
        [bc(218, 0.7), 43.95, 4.75, "Crossing the Rhône, elephants and all, on rafts.", "Battle of the Rhône Crossing"],
        [bc(218, 0.8), 45.2, 6.9, "Crossing the Alps in autumn snow; he loses a huge share of his army.", "Hannibal's crossing of the Alps"],
        [bc(218, 0.97), 45.05, 9.6, "First big victory in Italy at the Trebia river.", "Battle of the Trebia"],
        [bc(217, 0.45), 43.18, 12.1, "Ambush at Lake Trasimene: a Roman army is trapped in the fog.", "Battle of Lake Trasimene"],
        [bc(216, 0.6), 41.31, 16.13, "Cannae: Hannibal encircles a much larger Roman army, a battle still studied today.", "Battle of Cannae"],
      ],
    },
    alexander: {
      title: "Alexander the Great (334–323 BC)", unit: "year", key: [["Macedon (Alexander)", "#1f4e79"], ["Persia", "#b8860b"], ["King Porus", "#2f6b3a"]],
      intro: "In eleven years Alexander's army marches from Macedonia to India, defeating the Persian Empire. Numbers are ancient estimates.",
      sides: [
        { name: "Alexander's army", color: "#1f4e79", path: [
          [bc(334, 0.25), 40.76, 22.52, 40000], [bc(334, 0.3), 40.15, 26.4, 40000], [bc(334, 0.4), 40.23, 27.24, 40000],
          [bc(333, 0.85), 36.84, 36.2, 40000], [bc(332, 0.55), 33.27, 35.2, 40000], [bc(331, 0.15), 31.2, 29.92, 40000],
          [bc(331, 0.8), 36.36, 43.25, 47000], [bc(331, 0.88), 32.54, 44.42, 47000], [bc(330, 0.1), 29.93, 52.89, 47000],
          [bc(329, 0.5), 36.76, 66.9, 45000], [bc(329, 0.7), 39.65, 66.96, 45000], [bc(327, 0.6), 34.5, 69.2, 45000],
          [bc(326, 0.4), 32.93, 73.73, 45000], [bc(326, 0.7), 31.5, 75.0, 45000], [bc(325, 0.5), 25.4, 68.4, 40000],
          [bc(325, 0.85), 26.0, 62.0, 25000], [bc(324, 0.2), 32.19, 48.25, 30000], [bc(323, 0.45), 32.54, 44.42, 30000]] },
        { name: "Persian army (Granicus)", color: "#b8860b", path: [[bc(334, 0.35), 40.3, 27.4, 35000], [bc(334, 0.4), 40.25, 27.3, 35000], [bc(334, 0.41), 40.25, 27.3, 0]] },
        { name: "Darius III (Issus)", color: "#b8860b", path: [[bc(333, 0.78), 36.6, 36.6, 100000], [bc(333, 0.85), 36.86, 36.25, 100000], [bc(333, 0.86), 36.86, 36.25, 0]] },
        { name: "Darius III (Gaugamela)", color: "#b8860b", path: [[bc(331, 0.72), 36.5, 43.6, 100000], [bc(331, 0.8), 36.38, 43.32, 100000], [bc(331, 0.81), 36.38, 43.32, 0]] },
        { name: "King Porus", color: "#2f6b3a", path: [[bc(326, 0.33), 32.95, 73.85, 35000], [bc(326, 0.4), 32.95, 73.78, 35000], [bc(326, 0.41), 32.95, 73.78, 0]] },
      ],
      events: [
        [bc(334, 0.3), 40.15, 26.4, "Alexander crosses the Hellespont into Asia.", "Wars of Alexander the Great"],
        [bc(334, 0.4), 40.23, 27.24, "First victory over the Persians at the Granicus river.", "Battle of the Granicus"],
        [bc(333, 0.85), 36.84, 36.2, "Battle of Issus: Darius III flees the field.", "Battle of Issus"],
        [bc(332, 0.55), 33.27, 35.2, "Seven-month siege of the island city of Tyre.", "Siege of Tyre (332 BC)"],
        [bc(331, 0.15), 31.2, 29.92, "In Egypt, Alexander founds Alexandria.", "Alexandria"],
        [bc(331, 0.8), 36.36, 43.25, "Battle of Gaugamela decides the fate of the Persian Empire.", "Battle of Gaugamela"],
        [bc(326, 0.4), 32.93, 73.73, "Battle of the Hydaspes against King Porus and his war elephants.", "Battle of the Hydaspes"],
        [bc(326, 0.7), 31.5, 75.0, "At the Hyphasis river his exhausted army refuses to go further.", "Hyphasis mutiny"],
        [bc(325, 0.85), 26.0, 62.0, "A brutal march back through the Gedrosian Desert.", "Gedrosian Desert"],
        [bc(323, 0.45), 32.54, 44.42, "Alexander dies in Babylon, aged 32.", "Death of Alexander the Great"],
      ],
    },
  };

  /* ---------------- UI ---------------- */
  window.mapFunBarHtml = () => `
    <div class="mf-bar" id="mf-bar">
      <span class="mf-bar-label">Layers:</span>
      ${Object.entries(LAYERS).map(([k, l]) => `<button type="button" class="mf-chip" data-layer="${k}" aria-pressed="false">${l.label}</button>`).join("")}
      <button type="button" class="mf-chip mf-panel-btn" data-panel="war">⚔️ War replays</button>
      <button type="button" class="mf-chip mf-panel-btn" data-panel="species">🐾 Track a species</button>
    </div>`;

  window.initMapFun = () => {
    const bar = document.getElementById("mf-bar");
    if (!bar) return;
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.layer) toggleLayer(b.dataset.layer, b);
      if (b.dataset.panel === "war") showWarPanel();
      if (b.dataset.panel === "species") showSpeciesPanel();
    });
    __map.getContainer().insertAdjacentHTML("beforeend", `<div class="mf-legend" id="mf-legend" hidden></div>`);
  };

  window.teardownMapFun = () => {
    stopReplay(true);
    state.layers = {};
    state.species = null;
  };

  async function toggleLayer(key, btn) {
    const on = state.layers[key];
    if (on) {
      __map.removeLayer(on.layer);
      delete state.layers[key];
      btn.setAttribute("aria-pressed", "false");
      return updateLegend();
    }
    btn.classList.add("mf-loading");
    const label = btn.textContent;
    btn.textContent = key === "ufo" ? "⏳ Loading 80,000 reports…" : "⏳ Loading…";
    try {
      const built = await LAYERS[key].build();
      if (!__map) return;
      built.layer.addTo(__map);
      state.layers[key] = built;
      btn.setAttribute("aria-pressed", "true");
      if (key !== "skeleton") __map.setView(key === "bigfoot" ? [42, -100] : key === "plots" ? [30, -20] : [38, -95], key === "plots" ? 2 : 4);
    } catch (e) {
      setResultsHtml(`<div class="error-box">${esc(e.message)}</div>`);
    } finally {
      btn.classList.remove("mf-loading");
      btn.textContent = label;
      updateLegend();
    }
  }

  function updateLegend() {
    const el = document.getElementById("mf-legend");
    if (!el) return;
    const keys = Object.keys(state.layers);
    el.hidden = !keys.length && !state.species;
    el.innerHTML = keys.map((k) => `<div><b>${LAYERS[k].label}</b> ${state.layers[k].count ? fmtNum(state.layers[k].count) : "0 (!)"}<br><span>${esc(LAYERS[k].note)}</span></div>`).join("")
      + (state.species ? `<div><b>🐾 ${esc(state.species.name)}</b> ${fmtNum(state.species.total)} records<br><span>Purple hexagons = every recorded sighting (GBIF)</span></div>` : "")
      + (keys.includes("plots") ? `<div class="mf-key">🗡️ proven · 🕵️ forever unsettled · 🎮 fiction</div>` : "");
  }

  /* ---------------- War replay engine ---------------- */
  function showWarPanel() {
    stopReplay(true);
    setResultsHtml(`
      <p class="map-count"><strong>⚔️ War replays</strong></p>
      <p class="map-from">Watch armies move as blobs. Bigger blob = more soldiers. Simplified from historical accounts.</p>
      <ol class="map-list mf-war-list">
        ${Object.entries(REPLAYS).map(([k, r]) => `<li data-war="${k}"><strong>${esc(r.title)}</strong><span>${esc(r.intro)}</span></li>`).join("")}
      </ol>`);
    document.querySelector(".mf-war-list").onclick = (e) => {
      const li = e.target.closest("li");
      if (li) startReplay(li.dataset.war);
    };
  }

  const toT = (unit, x) => (unit === "day" ? Date.parse(x + "T00:00:00Z") / 864e5 : x);
  function fmtT(unit, t) {
    if (unit === "day") return new Date(t * 864e5).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
    const year = Math.floor(-t) + 1, f = t - Math.floor(t);
    const season = f < 0.22 ? "Winter" : f < 0.47 ? "Spring" : f < 0.72 ? "Summer" : f < 0.93 ? "Autumn" : "Winter";
    return `${season}, ${year} BC`;
  }

  function startReplay(key) {
    stopReplay(true);
    const r = REPLAYS[key];
    const sides = r.sides.map((s) => ({
      ...s,
      kf: s.path.map(([t, lat, lon, n]) => ({ t: toT(r.unit, t), lat, lon, n })),
      circle: L.circle([0, 0], { radius: 1, color: s.color, weight: 2, fillColor: s.color, fillOpacity: 0.45 }),
      trail: L.polyline([], { color: s.color, weight: 2, opacity: 0.6, dashArray: "4 6" }),
    }));
    const events = r.events.map(([t, lat, lon, text, wiki]) => ({ t: toT(r.unit, t), lat, lon, text, wiki, shown: false }));
    const all = sides.flatMap((s) => s.kf);
    const start = Math.min(...all.map((k) => k.t)), end = Math.max(...all.map((k) => k.t), ...events.map((e) => e.t));
    const group = L.layerGroup().addTo(__map);
    sides.forEach((s) => { s.trail.addTo(group); s.circle.bindTooltip("", { permanent: true, direction: "top", className: "mf-army-label" }); });
    const bounds = L.latLngBounds(all.map((k) => [k.lat, k.lon]));
    __map.fitBounds(bounds.pad(0.15));
    // Size blobs to what's on screen: the biggest army gets a radius of ~7% of the visible map width
    const vb = __map.getBounds(), midLat = vb.getCenter().lat;
    const widthM = L.latLng(midLat, vb.getWest()).distanceTo(L.latLng(midLat, vb.getEast()));
    const scale = (0.09 * widthM) / Math.sqrt(Math.max(...all.map((k) => k.n)));

    state.replay = { r, sides, events, group, start, end, scale, t: start, playing: true, speed: 1, last: 0, raf: 0 };
    setResultsHtml(`
      <p class="map-count"><strong>${esc(r.title)}</strong></p>
      <p class="map-from">${esc(r.intro)}</p>
      <div class="mf-clock" id="mf-clock"></div>
      <input type="range" class="mf-scrub" id="mf-scrub" min="0" max="1000" value="0" aria-label="Timeline">
      <div class="mf-controls">
        <button type="button" class="map-btn-small" id="mf-play">⏸ Pause</button>
        <button type="button" class="map-btn-small" id="mf-speed">Speed 1×</button>
        <button type="button" class="map-btn-small" id="mf-restart">↺ Restart</button>
        <button type="button" class="map-btn-small" id="mf-stop">✕ Close</button>
      </div>
      <p class="mf-caption" id="mf-caption"></p>
      <div class="mf-sides">${r.key.map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>
      <ol class="map-list mf-events" id="mf-events"></ol>`);
    const R = state.replay;
    document.getElementById("mf-play").onclick = (e) => { R.playing = !R.playing; e.target.textContent = R.playing ? "⏸ Pause" : "▶ Play"; if (R.playing && R.t >= R.end) R.t = R.start; };
    document.getElementById("mf-speed").onclick = (e) => { R.speed = R.speed >= 4 ? 0.5 : R.speed * 2; e.target.textContent = `Speed ${R.speed}×`; };
    document.getElementById("mf-restart").onclick = () => { R.t = R.start; resetEvents(); R.playing = true; document.getElementById("mf-play").textContent = "⏸ Pause"; };
    document.getElementById("mf-stop").onclick = () => { stopReplay(true); showWarPanel(); };
    document.getElementById("mf-scrub").oninput = (e) => { R.t = R.start + (R.end - R.start) * (e.target.value / 1000); resetEvents(); R.playing = false; document.getElementById("mf-play").textContent = "▶ Play"; drawReplay(); };
    document.getElementById("mf-events").onclick = (e) => {
      const li = e.target.closest("li[data-i]");
      if (li) { const ev = R.events[+li.dataset.i]; __map.setView([ev.lat, ev.lon], Math.max(__map.getZoom(), 6)); }
    };
    R.last = performance.now();
    const loop = (now) => {
      if (!state.replay || state.replay !== R || !document.getElementById("mf-clock")) return;
      const dt = Math.min(0.1, (now - R.last) / 1000);
      R.last = now;
      if (R.playing) {
        R.t += ((R.end - R.start) / 45) * dt * R.speed;      // whole campaign ≈ 45 s at 1×
        if (R.t >= R.end) { R.t = R.end; R.playing = false; document.getElementById("mf-play").textContent = "▶ Replay"; }
      }
      drawReplay();
      R.raf = requestAnimationFrame(loop);
    };
    R.raf = requestAnimationFrame(loop);
  }

  function resetEvents() {
    const R = state.replay;
    R.events.forEach((e) => { e.shown = false; if (e.marker) { R.group.removeLayer(e.marker); e.marker = null; } });
    const list = document.getElementById("mf-events");
    if (list) list.innerHTML = "";
  }

  function sideAt(s, t) {
    const k = s.kf;
    if (t < k[0].t) return null;
    if (t >= k[k.length - 1].t) { const z = k[k.length - 1]; return z.n > 0 ? z : null; }
    let i = 0;
    while (i < k.length - 2 && t >= k[i + 1].t) i++;
    const a = k[i], b = k[i + 1], f = (t - a.t) / (b.t - a.t || 1);
    const n = a.n + (b.n - a.n) * f;
    return n > 0 ? { lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f, n } : null;
  }

  function drawReplay() {
    const R = state.replay;
    if (!R) return;
    document.getElementById("mf-clock").textContent = fmtT(R.r.unit, R.t);
    const scrub = document.getElementById("mf-scrub");
    if (document.activeElement !== scrub) scrub.value = Math.round(((R.t - R.start) / (R.end - R.start)) * 1000);

    R.sides.forEach((s) => {
      const p = sideAt(s, R.t);
      if (!p) { R.group.removeLayer(s.circle); s.trail.setLatLngs(trailUpTo(s, R.t)); return; }
      s.circle.setLatLng([p.lat, p.lon]).setRadius(Math.sqrt(p.n) * R.scale);
      if (!R.group.hasLayer(s.circle)) s.circle.addTo(R.group);
      s.circle.setTooltipContent(`${esc(s.name)}<br><b>${fmtNum(Math.round(p.n / 1000) * 1000)}</b>`);
      s.trail.setLatLngs([...trailUpTo(s, R.t), [p.lat, p.lon]]);
    });

    R.events.forEach((ev, i) => {
      if (ev.shown || R.t < ev.t) return;
      ev.shown = true;
      ev.marker = L.marker([ev.lat, ev.lon], { icon: emojiIcon("⚔️", "mf-battle") }).addTo(R.group)
        .bindPopup(`<div class="pop"><h3>${esc(ev.wiki)}</h3><p class="pop-desc">${esc(fmtT(R.r.unit, ev.t))}</p><p class="pop-extract">${esc(ev.text)}</p>
          <div class="pop-actions"><a class="map-btn-small" href="#/wiki/${toSlug(ev.wiki)}">Read in library</a></div></div>`);
      document.getElementById("mf-caption").textContent = ev.text;
      document.getElementById("mf-events").insertAdjacentHTML("beforeend",
        `<li data-i="${i}"><strong>${esc(fmtT(R.r.unit, ev.t))}</strong><span>${esc(ev.text)}</span></li>`);
    });
  }
  const trailUpTo = (s, t) => s.kf.filter((k) => k.t <= t && k.n > 0).map((k) => [k.lat, k.lon]);

  function stopReplay(remove) {
    const R = state.replay;
    if (!R) return;
    cancelAnimationFrame(R.raf);
    if (remove && __map) __map.removeLayer(R.group);
    state.replay = null;
  }

  /* ---------------- Species tracking (GBIF) ---------------- */
  const QUICK_SPECIES = [
    ["Monarch butterfly", "Danaus plexippus"], ["Great white shark", "Carcharodon carcharias"], ["Snow leopard", "Panthera uncia"],
    ["Humpback whale", "Megaptera novaeangliae"], ["Polar bear", "Ursus maritimus"], ["Bald eagle", "Haliaeetus leucocephalus"],
    ["Hispaniolan solenodon", "Solenodon paradoxus"], ["Red panda", "Ailurus fulgens"], ["Axolotl", "Ambystoma mexicanum"],
    ["Hawksbill sea turtle", "Eretmochelys imbricata"], ["Giant panda", "Ailuropoda melanoleuca"], ["Komodo dragon", "Varanus komodoensis"],
  ];

  function showSpeciesPanel() {
    stopReplay(true);
    setResultsHtml(`
      <p class="map-count"><strong>🐾 Track a species</strong></p>
      <p class="map-from">See everywhere a plant or animal has been recorded, from museum specimens to last week's phone photos.
        Data from <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a>.</p>
      <form class="mf-sp-form" id="mf-sp-form">
        <input type="search" id="mf-sp-q" placeholder="e.g. tiger, oak, hummingbird…" aria-label="Species name">
        <button type="submit" class="map-btn-small">Find</button>
      </form>
      <ol class="map-list" id="mf-sp-results"></ol>
      <p class="map-from" style="margin-top:12px">Or try one:</p>
      <div class="mf-quick">${QUICK_SPECIES.map(([n, s]) => `<button type="button" class="chip" data-sci="${esc(s)}" data-name="${esc(n)}">${esc(n)}</button>`).join("")}</div>
      ${state.species ? `<p style="margin-top:12px"><button type="button" class="map-btn-small" id="mf-sp-clear">✕ Clear ${esc(state.species.name)}</button></p>` : ""}`);

    document.getElementById("mf-sp-form").onsubmit = async (e) => {
      e.preventDefault();
      const q = document.getElementById("mf-sp-q").value.trim();
      if (!q) return;
      const out = document.getElementById("mf-sp-results");
      out.innerHTML = `<li class="loading">Searching species</li>`;
      try {
        const [vern, sci] = await Promise.all([
          fetch(`${GBIF}/v1/species/search?q=${encodeURIComponent(q)}&qField=VERNACULAR&datasetKey=${BACKBONE}&status=ACCEPTED&limit=8`).then((r) => r.json()),
          fetch(`${GBIF}/v1/species/suggest?q=${encodeURIComponent(q)}&datasetKey=${BACKBONE}&limit=5`).then((r) => r.json()),
        ]);
        const seen = new Set(), list = [];
        [...(vern.results || []), ...(sci || [])].forEach((s) => {
          const key = s.nubKey || s.key;
          if (!key || seen.has(key) || !["SPECIES", "SUBSPECIES", "GENUS"].includes(s.rank)) return;
          seen.add(key);
          const common = (s.vernacularNames || []).find((v) => v.language === "eng")?.vernacularName || s.vernacularName || "";
          list.push({ key, sci: s.canonicalName || s.scientificName, common, rank: s.rank.toLowerCase() });
        });
        out.innerHTML = list.length ? list.slice(0, 10).map((s, i) =>
          `<li data-i="${i}"><strong>${esc(s.common || s.sci)}</strong><span><em>${esc(s.sci)}</em> · ${esc(s.rank)}</span></li>`).join("")
          : `<li>No species found. Try the scientific name, or a simpler word.</li>`;
        out.onclick = (ev) => { const li = ev.target.closest("li[data-i]"); if (li) { const s = list[+li.dataset.i]; trackSpecies(s.key, s.common || s.sci, s.sci); } };
      } catch { out.innerHTML = `<li>Couldn't reach the species database. Check your internet.</li>`; }
    };
    document.querySelector(".mf-quick").onclick = async (e) => {
      const b = e.target.closest("button[data-sci]");
      if (!b) return;
      try {
        const m = await (await fetch(`${GBIF}/v1/species/match?name=${encodeURIComponent(b.dataset.sci)}`)).json();
        if (m.usageKey) trackSpecies(m.usageKey, b.dataset.name, b.dataset.sci);
      } catch { setResultsHtml(`<div class="error-box">Couldn't reach the species database.</div>`); }
    };
    document.getElementById("mf-sp-clear")?.addEventListener("click", () => { clearSpecies(); showSpeciesPanel(); });
  }

  function clearSpecies() {
    if (!state.species) return;
    __map.removeLayer(state.species.tiles);
    __map.removeLayer(state.species.points);
    state.species = null;
    updateLegend();
  }

  async function trackSpecies(key, name, sci) {
    clearSpecies();
    const tiles = L.tileLayer(`${GBIF}/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?srs=EPSG:3857&taxonKey=${key}&bin=hex&hexPerTile=48&style=purpleYellow.poly`,
      { opacity: 0.75, attribution: "Species data © GBIF and contributors" }).addTo(__map);
    const points = L.layerGroup().addTo(__map);
    state.species = { key, name, sci, tiles, points, total: 0, offset: 0 };
    __map.setView([20, 0], 2);
    setResultsHtml(`<p class="loading">Loading sightings of ${esc(name)}</p>`);
    await loadMoreSightings(true);
  }

  async function loadMoreSightings(first) {
    const S = state.species;
    if (!S) return;
    try {
      const r = await (await fetch(`${GBIF}/v1/occurrence/search?taxonKey=${S.key}&hasCoordinate=true&hasGeospatialIssue=false&mediaType=StillImage&limit=150&offset=${S.offset}`)).json();
      if (state.species !== S) return;
      if (first) {
        const all = await (await fetch(`${GBIF}/v1/occurrence/search?taxonKey=${S.key}&hasCoordinate=true&limit=0`)).json();
        S.total = all.count || r.count;
      }
      S.offset += r.results.length;
      r.results.forEach((o) => {
        const img = (o.media || []).find((m) => m.type === "StillImage" && m.identifier)?.identifier;
        L.circleMarker([o.decimalLatitude, o.decimalLongitude], { radius: 6, color: "#fff", weight: 1.5, fillColor: "#5b3a8a", fillOpacity: 0.9 })
          .addTo(S.points)
          .bindPopup(() => `<div class="pop">
            ${img ? `<div class="pop-img"><img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer"></div>` : ""}
            <h3>${esc(S.name)}</h3>
            <p class="pop-desc"><em>${esc(o.scientificName || S.sci)}</em></p>
            <p class="pop-extract">${esc([o.locality, o.stateProvince, o.country].filter(Boolean).join(", ") || "Location recorded")}<br>
              ${o.eventDate ? esc(String(o.eventDate).slice(0, 10)) : "Date unknown"} · ${esc((o.basisOfRecord || "").replace(/_/g, " ").toLowerCase())}</p>
            <div class="pop-actions">
              <a class="map-btn-small" href="https://www.gbif.org/occurrence/${o.key}" target="_blank" rel="noopener">Full record ↗</a>
              <a class="map-btn-small" href="#/wiki/${toSlug(S.sci)}">Read about it</a>
            </div></div>`, { maxWidth: 280, minWidth: 220 });
      });
      setResultsHtml(`
        <p class="map-count"><strong>🐾 ${esc(S.name)}</strong> <em>${esc(S.sci)}</em></p>
        <p class="map-from"><b>${fmtNum(S.total)}</b> recorded sightings worldwide (purple hexagons; brighter = more).
          Dots: ${fmtNum(S.offset)} recent sightings with photos. Click one to see it.</p>
        <p>${r.endOfRecords ? "" : `<button type="button" class="map-btn-small" id="mf-sp-more">+ Load more photo sightings</button>`}
          <button type="button" class="map-btn-small" id="mf-sp-back">← Another species</button>
          <a class="map-btn-small" href="#/wiki/${toSlug(S.sci)}">Read about it</a></p>`);
      document.getElementById("mf-sp-more")?.addEventListener("click", (e) => { e.target.disabled = true; e.target.textContent = "Loading…"; loadMoreSightings(false); });
      document.getElementById("mf-sp-back").onclick = showSpeciesPanel;
      updateLegend();
    } catch {
      setResultsHtml(`<div class="error-box">Couldn't load sightings from GBIF. Check your internet and try again.</div>`);
    }
  }
})();
