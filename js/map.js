/* ==========================================================================
   Settle Wellington — Interactive Map Controller
   Uses Leaflet + OpenStreetMap online, with seamless interactive SVG fallback
   when offline or if external map tiles fail to load.
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const api = window.SettleWelly;
    if (!api) return;

    const listings = api.getListings();
    const searchInput = document.getElementById("map-search");
    const suburbSelect = document.getElementById("map-suburb");
    const countLabel = document.getElementById("map-count");
    const sidebarList = document.getElementById("map-sidebar-list");
    const fullListEl = document.getElementById("map-full-list");
    const workspaceEl = document.getElementById("map-workspace");
    const toggleBtn = document.getElementById("toggle-map-list");
    const mapDiv = document.getElementById("wellington-map");

    // Populate unique suburbs
    const suburbs = Array.from(new Set(listings.map((i) => i.suburb).filter(Boolean))).sort();
    suburbs.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s;
      opt.textContent = s;
      suburbSelect.appendChild(opt);
    });

    const state = {
      cat: "all",
      tags: new Set(),
      suburb: "all",
      query: "",
      listOnly: false,
    };

    // Read query params (?cat=food or ?suburb=Newtown)
    const params = new URLSearchParams(window.location.search);
    if (params.get("cat")) {
      state.cat = params.get("cat");
      document.querySelectorAll("[data-map-cat]").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-map-cat") === state.cat);
      });
    }
    if (params.get("suburb") && suburbs.includes(params.get("suburb"))) {
      state.suburb = params.get("suburb");
      suburbSelect.value = state.suburb;
    }

    let leafletMap = null;
    let markerLayer = null;
    const markersById = new Map();
    const hasLeaflet = typeof window.L !== "undefined";

    if (hasLeaflet) {
      leafletMap = window.L.map("wellington-map", { scrollWheelZoom: true }).setView([-41.2885, 174.7782], 13);
      const tileLayer = window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      });
      tileLayer.on("tileerror", () => {
        // If offline or tiles blocked, keep interactive vector overlay crisp
        mapDiv.style.background = "linear-gradient(150deg, #D5EEF5 0%, #BDDCE8 100%)";
      });
      tileLayer.addTo(leafletMap);
      markerLayer = window.L.layerGroup().addTo(leafletMap);
    }

    function filterListings() {
      const todayShort = api.getWellingtonWeekdayShort();
      return listings.filter((item) => {
        if (state.cat !== "all" && item.category !== state.cat) return false;
        if (state.suburb !== "all" && item.suburb !== state.suburb) return false;
        if (state.query) {
          const hay = `${item.name} ${item.suburb} ${item.address} ${item.notes} ${item.subcategory}`.toLowerCase();
          if (!hay.includes(state.query)) return false;
        }
        if (state.tags.has("free") && !(item.tags || []).includes("free") && !(item.tags || []).includes("pay_what_you_can")) {
          return false;
        }
        if (state.tags.has("student") && !(item.tags || []).includes("student")) return false;
        if (state.tags.has("near_transit") && !(item.tags || []).includes("near_transit")) return false;
        if (state.tags.has("halal") && !item.subcategory.toLowerCase().includes("halal")) return false;
        if (state.tags.has("free_today") && !(item.free_food_days || []).includes(todayShort)) return false;
        return true;
      });
    }

    function renderFallbackVectorMap(items) {
      // Bounds covering Porirua (-41.13) -> Island Bay (-41.34), Karori (174.72) -> Naenae/Taita (174.97)
      const minLat = -41.345, maxLat = -41.135;
      const minLng = 174.725, maxLng = 174.975;
      const toX = (lng) => ((lng - minLng) / (maxLng - minLng)) * 760 + 20;
      const toY = (lat) => ((maxLat - lat) / (maxLat - minLat)) * 490 + 20;

      const pinsSvg = items
        .map((item) => {
          const meta = api.CATEGORY_META[item.category] || { color: "#0E7490" };
          const cx = Math.max(18, Math.min(782, toX(item.lng))).toFixed(1);
          const cy = Math.max(18, Math.min(512, toY(item.lat))).toFixed(1);
          return `<g class="vec-pin" data-vec-id="${api.escapeHtml(item.id)}" style="cursor:pointer;">
            <circle cx="${cx}" cy="${cy}" r="8.5" fill="${meta.color}" stroke="#FFFFFF" stroke-width="2.2"/>
            <title>${api.escapeHtml(item.name)} (${api.escapeHtml(item.suburb)})</title>
          </g>`;
        })
        .join("");

      mapDiv.innerHTML = `
        <div style="position:relative;width:100%;height:100%;min-height:540px;background:#DCEFF6;display:flex;flex-direction:column;">
          <div style="padding:8px 14px;background:rgba(11,37,58,0.9);color:#fff;font-size:0.84rem;display:flex;justify-content:space-between;align-items:center;">
            <span>Wellington Region Vector Map (Offline-ready fallback) — Click any pin</span>
            <span id="vec-selected" style="color:#D4DF38;font-weight:700;"></span>
          </div>
          <svg viewBox="0 0 800 530" style="width:100%;flex:1;display:block;">
            <path d="M210 260 Q285 205 335 280 Q290 365 245 345 Z" fill="#9ED1E0"/>
            <path d="M310 185 Q430 130 510 215 Q420 275 330 230 Z" fill="#9ED1E0"/>
            <text x="155" y="340" font-size="13" fill="#0B253A" font-weight="700">Wellington CBD / Te Aro</text>
            <text x="210" y="425" font-size="12" fill="#0B253A" font-weight="600">Newtown / Kilbirnie</text>
            <text x="455" y="160" font-size="12" fill="#0B253A" font-weight="600">Lower Hutt / Naenae / Taitā</text>
            <text x="330" y="65" font-size="12" fill="#0B253A" font-weight="600">Porirua / Tawa</text>
            ${pinsSvg}
          </svg>
        </div>
      `;

      mapDiv.querySelectorAll("[data-vec-id]").forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.getAttribute("data-vec-id");
          const found = items.find((i) => i.id === id);
          if (found) {
            window.location.href = `listing.html?id=${encodeURIComponent(found.id)}`;
          }
        });
      });
    }

    function render() {
      const items = filterListings();
      countLabel.textContent = `${items.length} ${items.length === 1 ? "place" : "places"}`;

      // Sidebar cards
      if (!items.length) {
        sidebarList.innerHTML = `<div class="facts-box" style="margin:0;"><strong>No places match all active filters.</strong><p style="margin:6px 0 0;font-size:0.9rem;">Try clearing one filter chip or suburb.</p></div>`;
      } else {
        sidebarList.innerHTML = items
          .map((item) => {
            const meta = api.CATEGORY_META[item.category] || { icon: "📍", color: "#0E7490", label: item.category };
            return `
              <div class="listing-card" style="padding:13px;gap:7px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="font-size:0.95rem;"><a href="listing.html?id=${encodeURIComponent(item.id)}" style="text-decoration:none;color:inherit;">${meta.icon} ${api.escapeHtml(item.name)}</a></strong>
                </div>
                <div style="font-size:0.82rem;color:var(--text-muted);">${api.escapeHtml(item.address)} · ${api.escapeHtml(item.suburb)}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;">
                  <button type="button" class="quick-chip" style="min-height:30px;font-size:0.78rem;" data-focus-pin="${api.escapeHtml(item.id)}">Focus Pin</button>
                  <a class="quick-chip" style="min-height:30px;font-size:0.78rem;" href="listing.html?id=${encodeURIComponent(item.id)}">Details →</a>
                </div>
              </div>`;
          })
          .join("");
      }

      // Full List mode
      fullListEl.innerHTML = items.map(api.createListingCardHTML).join("");

      // Map pins
      if (hasLeaflet && leafletMap && markerLayer) {
        markerLayer.clearLayers();
        markersById.clear();
        const coords = [];
        items.forEach((item) => {
          const meta = api.CATEGORY_META[item.category] || { color: "#0E7490", icon: "📍", label: item.category };
          const marker = window.L.circleMarker([item.lat, item.lng], {
            radius: 9,
            color: "#FFFFFF",
            weight: 2.5,
            fillColor: meta.color,
            fillOpacity: 0.95,
          });
          const popupHtml = `
            <div style="min-width:210px;font-family:inherit;">
              <div style="font-size:0.78rem;font-weight:700;color:${meta.color};">${api.escapeHtml(meta.label)} · ${api.escapeHtml(item.suburb)}</div>
              <strong style="font-size:1rem;display:block;margin:3px 0;">${api.escapeHtml(item.name)}</strong>
              <div style="font-size:0.85rem;color:#475569;margin-bottom:6px;">${api.escapeHtml(item.address)}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <a href="listing.html?id=${encodeURIComponent(item.id)}" style="font-weight:700;">Open Details →</a>
                <a href="${api.mapsDirectionsUrl(item)}" target="_blank" rel="noopener noreferrer">Directions ↗</a>
              </div>
            </div>
          `;
          marker.bindPopup(popupHtml);
          marker.addTo(markerLayer);
          markersById.set(item.id, marker);
          coords.push([item.lat, item.lng]);
        });
        if (coords.length > 1) {
          leafletMap.fitBounds(coords, { padding: [36, 36], maxZoom: 14 });
        } else if (coords.length === 1) {
          leafletMap.setView(coords[0], 15);
        }
      } else {
        renderFallbackVectorMap(items);
      }
    }

    // Event wiring
    document.getElementById("map-cat-chips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-map-cat]");
      if (!btn) return;
      document.querySelectorAll("[data-map-cat]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      state.cat = btn.getAttribute("data-map-cat");
      render();
    });

    document.getElementById("map-tag-chips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-map-tag]");
      if (!btn) return;
      const tag = btn.getAttribute("data-map-tag");
      if (state.tags.has(tag)) state.tags.delete(tag);
      else state.tags.add(tag);
      btn.classList.toggle("is-active", state.tags.has(tag));
      render();
    });

    searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim().toLowerCase();
      render();
    });

    suburbSelect.addEventListener("change", () => {
      state.suburb = suburbSelect.value;
      render();
    });

    toggleBtn.addEventListener("click", () => {
      state.listOnly = !state.listOnly;
      workspaceEl.style.display = state.listOnly ? "none" : "grid";
      fullListEl.style.display = state.listOnly ? "grid" : "none";
      toggleBtn.textContent = state.listOnly ? "📍 Back to Map View" : "📋 List View Only";
      if (!state.listOnly && leafletMap) {
        setTimeout(() => leafletMap.invalidateSize(), 120);
      }
    });

    sidebarList.addEventListener("click", (e) => {
      const focusBtn = e.target.closest("[data-focus-pin]");
      if (!focusBtn) return;
      const id = focusBtn.getAttribute("data-focus-pin");
      const m = markersById.get(id);
      if (m && leafletMap) {
        leafletMap.setView(m.getLatLng(), 15, { animate: true });
        m.openPopup();
      }
    });

    render();
  });
})();
