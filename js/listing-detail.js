/* ==========================================================================
   Settle Wellington — Dynamic Individual Listing Page
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const api = window.SettleWelly;
    const root = document.getElementById("listing-detail-root");
    if (!api || !root) return;

    const listings = api.getListings();
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "snapper-tertiary";
    const item = listings.find((x) => x.id === id) || listings[0];

    if (!item) {
      root.innerHTML = `<div class="facts-box"><h2>Listing not found</h2><p>Return to the <a href="map.html">Interactive Map</a> or <a href="index.html">Home</a>.</p></div>`;
      return;
    }

    document.title = `${item.name} — Settle Wellington`;
    const meta = api.CATEGORY_META[item.category] || { label: item.category, page: "index.html", icon: "📍", color: "#0E7490" };

    const logoBlock = item.logo
      ? `<div class="listing-card__logo" style="width:72px;height:72px;border-radius:16px;"><img src="${api.escapeHtml(item.logo)}" alt="${api.escapeHtml(item.name)} logo"></div>`
      : `<div class="listing-card__logo" style="width:72px;height:72px;border-radius:16px;font-size:2.1rem;">${meta.icon}</div>`;

    const related = listings.filter((x) => x.category === item.category && x.id !== item.id).slice(0, 3);

    root.innerHTML = `
      <div class="breadcrumb" style="color:var(--text-muted);margin-bottom:14px;">
        <a href="index.html" style="color:var(--teal-700);">Home</a> /
        <a href="${api.escapeHtml(meta.page)}" style="color:var(--teal-700);">${api.escapeHtml(meta.label)}</a> /
        <span>${api.escapeHtml(item.name)}</span>
      </div>

      <div class="form-card" style="margin-bottom:24px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:18px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:16px;">
            ${logoBlock}
            <div>
              <div style="font-size:0.86rem;font-weight:700;color:var(--teal-700);">${api.escapeHtml(item.subcategory)} · ${api.escapeHtml(item.suburb)}</div>
              <h1 style="font-family:var(--font-display);margin:4px 0 8px;font-size:clamp(1.5rem,3vw,2.2rem);">${api.escapeHtml(item.name)}</h1>
              <div class="badges-row">${api.renderBadgesHtml(item.tags)}</div>
            </div>
          </div>

          <button type="button" class="btn btn--secondary btn--sm" data-report-id="${api.escapeHtml(item.id)}" data-report-name="${api.escapeHtml(item.name)}">
            ⚠️ Report a problem
          </button>
        </div>

        <p style="font-size:1.05rem;margin:18px 0;max-width:72ch;">${api.escapeHtml(item.notes)}</p>

        <div class="facts-grid" style="background:var(--bg-soft);padding:16px;border-radius:14px;margin-bottom:18px;">
          <div class="fact-item"><strong>Address</strong><span>${api.escapeHtml(item.address)}</span></div>
          <div class="fact-item"><strong>Hours</strong><span>${api.escapeHtml(item.hours || "See official website")}</span></div>
          <div class="fact-item"><strong>Phone</strong><span>${item.phone ? `<a href="tel:${api.escapeHtml(item.phone.replace(/\s+/g, ""))}">${api.escapeHtml(item.phone)}</a>` : "Not listed"}</span></div>
          <div class="fact-item"><strong>Verification</strong><span>Last checked <strong>${api.escapeHtml(item.last_checked)}</strong> by ${api.escapeHtml(item.checked_by)} (Source: ${api.escapeHtml(item.source)})</span></div>
        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;">
          <a class="btn btn--primary" href="${api.escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open Official Website ↗</a>
          <a class="btn btn--teal" href="${api.mapsDirectionsUrl(item)}" target="_blank" rel="noopener noreferrer">Google Maps Directions ↗</a>
          <a class="btn btn--secondary" href="map.html?cat=${encodeURIComponent(item.category)}">View Category on Map 📍</a>
        </div>

        <div id="detail-mini-map" style="height:260px;border-radius:16px;border:1px solid var(--border);overflow:hidden;background:#DCEFF6;"></div>
      </div>

      <section class="section--compact">
        <h2 class="section__title" style="margin-bottom:14px;">More in ${api.escapeHtml(meta.label)}</h2>
        <div class="listings-grid">${related.map(api.createListingCardHTML).join("")}</div>
      </section>
    `;

    const miniMapEl = document.getElementById("detail-mini-map");
    if (typeof window.L !== "undefined" && miniMapEl) {
      const m = window.L.map(miniMapEl, { scrollWheelZoom: false }).setView([item.lat, item.lng], 15);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap",
      }).addTo(m);
      window.L.circleMarker([item.lat, item.lng], {
        radius: 10,
        color: "#FFFFFF",
        weight: 3,
        fillColor: meta.color,
        fillOpacity: 1,
      })
        .addTo(m)
        .bindPopup(`<strong>${api.escapeHtml(item.name)}</strong><br>${api.escapeHtml(item.address)}`)
        .openPopup();
    } else if (miniMapEl) {
      miniMapEl.innerHTML = `<div style="padding:28px;text-align:center;"><strong>Coordinates:</strong> ${item.lat.toFixed(4)}, ${item.lng.toFixed(4)} (${api.escapeHtml(item.suburb)}) · <a href="${api.mapsDirectionsUrl(item)}" target="_blank" rel="noopener noreferrer">Open Google Maps Directions ↗</a></div>`;
    }
  });
})();
