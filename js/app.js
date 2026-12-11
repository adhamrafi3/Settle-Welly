/* ==========================================================================
   Settle Wellington (Haere Mai Pōneke) — Core Interactive Application JS
   Powers search, checklist persistence, filters, RTL/theme toggles, reveals,
   listing cards, Wellington-timezone "Free food today", and report modals.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "settle_welly_theme_v1",
    DIR: "settle_welly_dir_v1",
    ALERT_DISMISSED: "settle_welly_alert_dismissed_v1",
    CHECKLIST: "settle_welly_checklist_v1",
    FLAT_CHECKLIST: "settle_welly_flat_checklist_v1",
    SUBMISSIONS: "settle_welly_submissions_v1",
  };

  const CATEGORY_META = {
    "start-here": { label: "Start Here", page: "start-here.html", color: "#0E7490", icon: "🧭" },
    transport: { label: "Getting Around", page: "transport.html", color: "#155E75", icon: "🚌" },
    housing: { label: "Housing & Flatting", page: "housing.html", color: "#B45309", icon: "🏠" },
    food: { label: "Food & Shopping", page: "food.html", color: "#0F766E", icon: "🛒" },
    faith: { label: "Faith & Worship", page: "faith.html", color: "#6D28D9", icon: "🕌" },
    markets: { label: "Markets & Events", page: "markets.html", color: "#C2410C", icon: "🧺" },
    explore: { label: "Explore Wellington", page: "explore.html", color: "#0369A1", icon: "🚠" },
    outdoors: { label: "Run, Walk, Play", page: "outdoors.html", color: "#15803D", icon: "🥾" },
    "kiwi-maori": { label: "Te Ao Māori & Kiwi Life", page: "kiwi-maori.html", color: "#0D9488", icon: "🌿" },
    universities: { label: "Universities & Student Hacks", page: "student-hacks.html", color: "#3F6B45", icon: "🎓" },
    volunteer: { label: "Volunteer & Give Back", page: "volunteer.html", color: "#A4532B", icon: "🤝" },
  };

  const QUICK_PAGES = [
    { title: "First-30-Days Checklist, IRD, Banking & GP", url: "start-here.html", keywords: "ird bank anz asb bnz kiwibank westpac gp healthpoint visa job minimum wage" },
    { title: "Getting Around: Snapper Card, Metlink & Contactless", url: "transport.html", keywords: "snapper metlink bus train ferry student concession tertiary motu move contactless off-peak petone lower hutt queensgate tawa upper hutt parking paymypark car cost wof rego gaspy" },
    { title: "Housing, Flatting Groups, Bond Rules & Scam Checklist", url: "housing.html", keywords: "flat flatting bond tenancy trademe facebook rent room" },
    { title: "Halal Butchers, Supermarkets, Asian Grocers & Free Food", url: "food.html", keywords: "halal butcher meat paknsave woolworths new world indian asian grocery free food soup kitchen pataka kai" },
    { title: "Places of Worship: Churches, Mosques, Mandirs, Gurudwara & Multi-Faith", url: "faith.html", keywords: "mosque masjid prayer jumuah temple mandir gurudwara church churches catholic anglican presbyterian baptist methodist cathedral buddhist synagogue" },
    { title: "Te Ao Māori & Kiwi Life: Te Reo Phrases, Marae, Slang & Local Etiquette", url: "kiwi-maori.html", keywords: "maori te reo kia ora haere mai marae powhiri wharewaka matariki kiwi slang jandals togs flat white coffee fish chips tipping weather" },
    { title: "Student Life, Universities & Quick Hacks (McDonald's, KFC, Pizza Tuesdays, Clubcard)", url: "student-hacks.html", keywords: "student hacks deals discount mcdonalds maccas kfc pizza tuesday dominos pizza hut hell clubcard everyday rewards marketclub warehouse first table foodprint gaspy vuw massey weltec whitireia university" },
    { title: "Volunteer & Give Back: Red Cross, Volunteer Wellington, Kaibosh, SPCA & Kindness", url: "volunteer.html", keywords: "volunteer volunteering red cross charity help community kaibosh everybody eats spca ambulance conservation friendly kindness" },
    { title: "Weekend Markets & Cultural Festivals", url: "markets.html", keywords: "harbourside market city market hill street riverbank diwali festival" },
    { title: "Explore Wellington: Te Papa, Cable Car, Lookouts & Beaches", url: "explore.html", keywords: "te papa mount victoria botanic garden cable car zealandia weta oriental bay red rocks" },
    { title: "Run, Walk, Play: parkrun, Walkways & English Classes", url: "outdoors.html", keywords: "parkrun walk trail kaukau southern northern skyline english language" },
    { title: "Interactive Wellington Newcomers Map", url: "map.html", keywords: "map pins directions near bus train suburb" },
    { title: "Suggest a Place, Report a Problem & Privacy", url: "contribute.html", keywords: "suggest report broken link adham privacy" },
  ];

  function getListings() {
    return Array.isArray(window.SETTLE_WELLINGTON_LISTINGS) ? window.SETTLE_WELLINGTON_LISTINGS : [];
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getWellingtonWeekdayShort() {
    try {
      return new Intl.DateTimeFormat("en-NZ", {
        timeZone: "Pacific/Auckland",
        weekday: "short",
      }).format(new Date());
    } catch {
      return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
    }
  }

  function mapsDirectionsUrl(item) {
    if (item && Number.isFinite(item.lat) && Number.isFinite(item.lng) && item.suburb !== "National") {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.name}, ${item.address}, Wellington NZ`)}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.name} Wellington NZ`)}`;
  }

  function renderBadgesHtml(tags) {
    const map = {
      free: { label: "Free", cls: "badge--free" },
      student: { label: "Student discount", cls: "badge--student" },
      pay_what_you_can: { label: "Pay what you can / Koha", cls: "badge--koha" },
      halal_certificate: { label: "Halal: Certificate / List", cls: "badge--halal-cert" },
      halal_assurance: { label: "Halal: Owner's assurance", cls: "badge--halal-assure" },
      halal_lead: { label: "Halal: Unverified lead", cls: "badge--halal-lead" },
      womens_space: { label: "Women's prayer space", cls: "badge--womens" },
      near_transit: { label: "Near bus/train", cls: "badge--transit" },
      official: { label: "Official source", cls: "badge--official" },
    };
    return (tags || [])
      .map((t) => {
        const b = map[t];
        return b ? `<span class="badge ${b.cls}">${escapeHtml(b.label)}</span>` : "";
      })
      .join("");
  }

  function createListingCardHTML(item) {
    const meta = CATEGORY_META[item.category] || { label: item.category, icon: "📍", color: "#0E7490" };
    const logoHtml = item.logo
      ? `<div class="listing-card__logo"><img src="${escapeHtml(item.logo)}" alt="${escapeHtml(item.name)} logo" loading="lazy"></div>`
      : `<div class="listing-card__logo" aria-hidden="true" style="font-size:1.4rem;">${meta.icon}</div>`;

    const phoneRow = item.phone
      ? `<div><strong>Phone:</strong> <a href="tel:${escapeHtml(item.phone.replace(/\s+/g, ""))}">${escapeHtml(item.phone)}</a></div>`
      : "";

    const isFreeFood = (item.free_food_days || []).length > 0;
    const todayShort = getWellingtonWeekdayShort();
    const openTodayBadge =
      isFreeFood && item.free_food_days.includes(todayShort)
        ? `<span class="badge badge--free">Open today (${escapeHtml(todayShort)})</span>`
        : "";

    const volunteerActions =
      item.subcategory === "Free & Pay-What-You-Can Meals" || item.subcategory === "Food Parcels & Pantries"
        ? `<a class="btn btn--secondary btn--sm" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Volunteer / Donate</a>`
        : "";

    return `
      <article class="listing-card reveal is-visible" data-id="${escapeHtml(item.id)}" data-category="${escapeHtml(item.category)}" data-sub="${escapeHtml(item.subcategory)}">
        <div class="listing-card__head">
          ${logoHtml}
          <div>
            <h3 class="listing-card__title">
              <a href="listing.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.name)}</a>
            </h3>
            <div class="listing-card__sub">${escapeHtml(item.subcategory)} · ${escapeHtml(item.suburb)}</div>
          </div>
        </div>

        <div class="badges-row">
          ${openTodayBadge}
          ${renderBadgesHtml(item.tags)}
        </div>

        <p class="listing-card__notes">${escapeHtml(item.notes)}</p>

        <div class="listing-card__meta">
          <div><strong>Where:</strong> ${escapeHtml(item.address)}</div>
          <div><strong>Hours:</strong> ${escapeHtml(item.hours || "Check official link")}</div>
          ${phoneRow}
        </div>

        <div class="listing-card__actions">
          <a class="btn btn--teal btn--sm" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Official Link ↗</a>
          <a class="btn btn--secondary btn--sm" href="${mapsDirectionsUrl(item)}" target="_blank" rel="noopener noreferrer">Directions</a>
          <a class="btn btn--secondary btn--sm" href="listing.html?id=${encodeURIComponent(item.id)}">Details</a>
          ${volunteerActions}
        </div>

        <div class="listing-card__checked">
          <span>Last checked: <strong>${escapeHtml(item.last_checked)}</strong></span>
          <button type="button" class="quick-chip" style="min-height:30px;font-size:0.75rem;" data-report-id="${escapeHtml(item.id)}" data-report-name="${escapeHtml(item.name)}">Report a problem</button>
        </div>
      </article>
    `;
  }

  /* ---------- Theme & RTL Controls ---------- */
  function initPreferences() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);

    const savedDir = localStorage.getItem(STORAGE_KEYS.DIR) || "ltr";
    document.documentElement.setAttribute("dir", savedDir);
    updatePrefButtons();

    document.addEventListener("click", (e) => {
      const themeBtn = e.target.closest("[data-toggle-theme]");
      if (themeBtn) {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(STORAGE_KEYS.THEME, next);
        updatePrefButtons();
      }
      const dirBtn = e.target.closest("[data-toggle-dir]");
      if (dirBtn) {
        const next = document.documentElement.getAttribute("dir") === "rtl" ? "ltr" : "rtl";
        document.documentElement.setAttribute("dir", next);
        localStorage.setItem(STORAGE_KEYS.DIR, next);
        updatePrefButtons();
      }
    });
  }

  function updatePrefButtons() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const isRtl = document.documentElement.getAttribute("dir") === "rtl";
    document.querySelectorAll("[data-toggle-theme]").forEach((btn) => {
      btn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
      btn.setAttribute("aria-pressed", String(isDark));
    });
    document.querySelectorAll("[data-toggle-dir]").forEach((btn) => {
      btn.textContent = isRtl ? "LTR" : "RTL";
      btn.setAttribute("aria-pressed", String(isRtl));
    });
  }

  /* ---------- Header, Alert & Mobile Drawer ---------- */
  function initChrome() {
    const header = document.querySelector(".site-header");
    if (header) {
      const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    const alertEl = document.querySelector(".city-alert");
    if (alertEl) {
      if (sessionStorage.getItem(STORAGE_KEYS.ALERT_DISMISSED) === "1") {
        alertEl.classList.add("is-hidden");
      }
      const closeBtn = alertEl.querySelector(".city-alert__close");
      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          alertEl.classList.add("is-hidden");
          sessionStorage.setItem(STORAGE_KEYS.ALERT_DISMISSED, "1");
        });
      }
    }

    const drawer = document.getElementById("mobile-drawer");
    const openBtn = document.querySelector("[data-drawer-open]");
    const closeBtns = document.querySelectorAll("[data-drawer-close]");
    if (drawer && openBtn) {
      openBtn.addEventListener("click", () => {
        drawer.classList.add("is-open");
        document.body.style.overflow = "hidden";
      });
      closeBtns.forEach((btn) =>
        btn.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          document.body.style.overflow = "";
        })
      );
      drawer.addEventListener("click", (e) => {
        if (e.target === drawer) {
          drawer.classList.remove("is-open");
          document.body.style.overflow = "";
        }
      });
    }
  }

  /* ---------- Scroll Reveals ---------- */
  function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- Global Smart Search ---------- */
  function initGlobalSearch() {
    const inputs = document.querySelectorAll("[data-global-search]");
    inputs.forEach((input) => {
      const shell = input.closest(".search-shell");
      const resultsBox = shell ? shell.querySelector(".search-results") : null;
      if (!resultsBox) return;

      const runSearch = (raw) => {
        const q = raw.trim().toLowerCase();
        if (!q) {
          resultsBox.classList.remove("is-open");
          resultsBox.innerHTML = "";
          return;
        }
        const listings = getListings();
        const pageHits = QUICK_PAGES.filter(
          (p) => p.title.toLowerCase().includes(q) || p.keywords.toLowerCase().includes(q)
        ).slice(0, 3);

        const listingHits = listings
          .filter((item) => {
            const hay = `${item.name} ${item.category} ${item.subcategory} ${item.suburb} ${item.address} ${item.notes} ${(item.tags || []).join(" ")}`.toLowerCase();
            return hay.includes(q);
          })
          .slice(0, 8);

        if (!pageHits.length && !listingHits.length) {
          resultsBox.innerHTML = `<div style="padding:14px;color:var(--text-muted);">No exact match for "<strong>${escapeHtml(raw)}</strong>". Try <em>Snapper</em>, <em>IRD</em>, <em>halal</em>, <em>flat</em>, <em>parkrun</em>, or open the <a href="map.html">Interactive Map</a>.</div>`;
          resultsBox.classList.add("is-open");
          return;
        }

        const pageHtml = pageHits
          .map(
            (p) => `
            <a class="search-result-item" href="${escapeHtml(p.url)}">
              <div class="search-result-item__logo" style="display:grid;place-items:center;font-size:1.1rem;">📄</div>
              <div>
                <div style="font-weight:700;">${escapeHtml(p.title)}</div>
                <div class="search-result-item__meta">Guide Page</div>
              </div>
            </a>`
          )
          .join("");

        const itemHtml = listingHits
          .map((item) => {
            const meta = CATEGORY_META[item.category] || { icon: "📍", label: item.category };
            const logo = item.logo
              ? `<img class="search-result-item__logo" src="${escapeHtml(item.logo)}" alt="">`
              : `<div class="search-result-item__logo" style="display:grid;place-items:center;font-size:1.1rem;">${meta.icon}</div>`;
            return `
              <a class="search-result-item" href="listing.html?id=${encodeURIComponent(item.id)}">
                ${logo}
                <div>
                  <div style="font-weight:700;">${escapeHtml(item.name)}</div>
                  <div class="search-result-item__meta">${escapeHtml(meta.label)} · ${escapeHtml(item.suburb)}</div>
                </div>
              </a>`;
          })
          .join("");

        resultsBox.innerHTML = pageHtml + itemHtml;
        resultsBox.classList.add("is-open");
      };

      input.addEventListener("input", () => runSearch(input.value));
      input.addEventListener("focus", () => {
        if (input.value.trim()) runSearch(input.value);
      });

      const form = input.closest("form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          runSearch(input.value);
          const first = resultsBox.querySelector("a.search-result-item");
          if (first) first.focus();
        });
      }

      document.addEventListener("click", (e) => {
        if (!shell.contains(e.target)) resultsBox.classList.remove("is-open");
      });
    });

    // Quick search chip buttons
    document.querySelectorAll("[data-search-fill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.querySelector("[data-global-search]");
        if (!input) return;
        input.value = btn.getAttribute("data-search-fill");
        input.dispatchEvent(new Event("input"));
        input.focus();
      });
    });
  }

  /* ---------- First-30-Days Checklist Persistence ---------- */
  function readChecklistState(storageKey) {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  }

  function triggerConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let canvas = document.getElementById("confetti-burst");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "confetti-burst";
      document.body.appendChild(canvas);
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");
    const colours = ["#0D9488", "#D4DF38", "#EA580C", "#38BDF8", "#F59E0B"];
    const pieces = Array.from({ length: 48 }, () => ({
      x: Math.random() * canvas.width,
      y: -10,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 3,
      size: Math.random() * 7 + 4,
      color: colours[Math.floor(Math.random() * colours.length)],
      life: 1,
    }));
    let frame = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life -= 0.015;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.7);
        }
      });
      frame++;
      if (alive && frame < 110) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(step);
  }

  function initChecklists() {
    const syncAll = () => {
      const state = readChecklistState(STORAGE_KEYS.CHECKLIST);
      const boxes = document.querySelectorAll("[data-checklist-id]");
      boxes.forEach((cb) => {
        const id = cb.getAttribute("data-checklist-id");
        cb.checked = Boolean(state[id]);
        const card = cb.closest(".check-card, .mini-check");
        if (card) card.classList.toggle("is-done", cb.checked) || card.classList.toggle("is-checked", cb.checked);
        if (card && card.classList.contains("check-card")) {
          card.classList.toggle("is-checked", cb.checked);
        }
        if (card && card.classList.contains("mini-check")) {
          card.classList.toggle("is-done", cb.checked);
        }
      });

      const coreKeys = ["ird", "bank", "snapper", "gp", "tenancy"];
      const doneCount = coreKeys.filter((k) => Boolean(state[k])).length;
      const pct = Math.round((doneCount / coreKeys.length) * 100);
      document.querySelectorAll("[data-checklist-count]").forEach((el) => {
        el.textContent = `${doneCount} of ${coreKeys.length} essentials completed`;
      });
      document.querySelectorAll("[data-checklist-bar]").forEach((el) => {
        el.style.width = `${pct}%`;
      });
    };

    document.addEventListener("change", (e) => {
      const cb = e.target.closest("[data-checklist-id]");
      if (cb) {
        const state = readChecklistState(STORAGE_KEYS.CHECKLIST);
        const id = cb.getAttribute("data-checklist-id");
        state[id] = cb.checked;
        localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(state));
        syncAll();

        const coreKeys = ["ird", "bank", "snapper", "gp", "tenancy"];
        if (cb.checked && coreKeys.every((k) => Boolean(state[k]))) {
          triggerConfetti();
        }
      }

      const flatCb = e.target.closest("[data-flat-check]");
      if (flatCb) {
        const fState = readChecklistState(STORAGE_KEYS.FLAT_CHECKLIST);
        fState[flatCb.getAttribute("data-flat-check")] = flatCb.checked;
        localStorage.setItem(STORAGE_KEYS.FLAT_CHECKLIST, JSON.stringify(fState));
        const card = flatCb.closest(".check-card");
        if (card) card.classList.toggle("is-checked", flatCb.checked);
      }
    });

    // Hydrate flat checklist
    const fState = readChecklistState(STORAGE_KEYS.FLAT_CHECKLIST);
    document.querySelectorAll("[data-flat-check]").forEach((cb) => {
      cb.checked = Boolean(fState[cb.getAttribute("data-flat-check")]);
      const card = cb.closest(".check-card");
      if (card) card.classList.toggle("is-checked", cb.checked);
    });

    syncAll();
  }

  /* ---------- Category Listing Rendering & Filters ---------- */
  function initListingContainers() {
    const containers = document.querySelectorAll("[data-listings-container]");
    if (!containers.length) return;

    const listings = getListings();

    containers.forEach((container) => {
      const category = container.getAttribute("data-category") || "all";
      const subFilter = container.getAttribute("data-subcategory") || "";
      const filterGroupName = container.getAttribute("data-filter-group");

      let activeChip = "all";

      const render = () => {
        let filtered = listings.filter((item) => {
          if (category !== "all" && item.category !== category) return false;
          if (subFilter && item.subcategory !== subFilter) return false;
          return true;
        });

        if (activeChip === "free-food-today") {
          const todayShort = getWellingtonWeekdayShort();
          filtered = filtered.filter((item) => (item.free_food_days || []).includes(todayShort));
        } else if (activeChip === "halal-all") {
          filtered = filtered.filter((item) => item.subcategory.toLowerCase().includes("halal"));
        } else if (activeChip !== "all") {
          filtered = filtered.filter(
            (item) =>
              item.subcategory.toLowerCase() === activeChip.toLowerCase() ||
              (item.tags || []).includes(activeChip)
          );
        }

        // Faith cards sorted alphabetically by name for equal representation
        if (category === "faith") {
          filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        }

        if (!filtered.length) {
          container.innerHTML = `<div class="facts-box" style="grid-column:1/-1;"><strong>No matching places for this filter right now.</strong> Try selecting <em>All</em> or check the <a href="map.html">Interactive Map</a>.</div>`;
          return;
        }
        container.innerHTML = filtered.map(createListingCardHTML).join("");
      };

      if (filterGroupName) {
        const bar = document.querySelector(`[data-filter-bar="${filterGroupName}"]`);
        if (bar) {
          bar.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-filter-value]");
            if (!btn) return;
            bar.querySelectorAll("[data-filter-value]").forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
            activeChip = btn.getAttribute("data-filter-value");
            render();
          });
        }
      }

      render();
    });
  }

  /* ---------- Report a Problem Modal ---------- */
  function initReportModal() {
    let modal = document.getElementById("report-modal");
    if (!modal) {
      const wrap = document.createElement("div");
      wrap.id = "report-modal";
      wrap.className = "modal-backdrop";
      wrap.setAttribute("role", "dialog");
      wrap.setAttribute("aria-modal", "true");
      wrap.setAttribute("aria-labelledby", "report-modal-title");
      wrap.innerHTML = `
        <div class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;">
            <h2 id="report-modal-title" style="margin:0;font-size:1.3rem;">Report a problem or outdated info</h2>
            <button type="button" class="icon-btn" data-close-report aria-label="Close">✕</button>
          </div>
          <p style="margin:0 0 14px;color:var(--text-muted);font-size:0.94rem;">
            Help keep Settle Wellington accurate! Submissions go into review before anything changes live.
          </p>
          <form id="quick-report-form" class="form-grid">
            <div class="field field--full">
              <label for="report-place">Place / Listing</label>
              <input id="report-place" type="text" required readonly>
            </div>
            <div class="field field--full">
              <label for="report-issue">What needs fixing?</label>
              <select id="report-issue" required>
                <option value="Broken link">Broken link</option>
                <option value="Changed hours or closed">Changed hours or closed</option>
                <option value="Wrong address or map pin">Wrong address or map pin</option>
                <option value="Halal or faith detail update">Halal or faith detail update</option>
                <option value="Other update">Other update</option>
              </select>
            </div>
            <div class="field field--full">
              <label for="report-details">Details (optional)</label>
              <textarea id="report-details" rows="3" placeholder="Tell us what changed or paste the updated link..."></textarea>
            </div>
            <div class="field field--full" style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="submit" class="btn btn--primary">Submit for Review</button>
              <button type="button" class="btn btn--secondary" data-close-report>Cancel</button>
            </div>
          </form>
          <div id="report-success" style="display:none;margin-top:12px;" class="facts-box"></div>
        </div>
      `;
      document.body.appendChild(wrap);
      modal = wrap;
    }

    const placeInput = modal.querySelector("#report-place");
    const form = modal.querySelector("#quick-report-form");
    const successBox = modal.querySelector("#report-success");

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-report-id]");
      if (trigger) {
        placeInput.value = `${trigger.getAttribute("data-report-name")} (${trigger.getAttribute("data-report-id")})`;
        successBox.style.display = "none";
        form.style.display = "grid";
        modal.classList.add("is-open");
      }
      if (e.target.closest("[data-close-report]") || e.target === modal) {
        modal.classList.remove("is-open");
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const entry = {
        type: "report",
        place: placeInput.value,
        issue: modal.querySelector("#report-issue").value,
        details: modal.querySelector("#report-details").value,
        created_at: new Date().toISOString(),
      };
      const existing = readChecklistState(STORAGE_KEYS.SUBMISSIONS);
      const list = Array.isArray(existing) ? existing : [];
      list.push(entry);
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(list));

      form.style.display = "none";
      successBox.style.display = "block";
      successBox.innerHTML = `
        <strong>Thank you! Report queued for review.</strong>
        <p style="margin:6px 0 0;font-size:0.9rem;">Saved locally in your moderation queue and ready to share via <a href="contribute.html">Suggest / Review Queue</a>.</p>
      `;
    });
  }

  /* ---------- Expose Shared Helpers for Map / Listing / Forms Pages ---------- */
  window.SettleWelly = {
    CATEGORY_META,
    STORAGE_KEYS,
    getListings,
    escapeHtml,
    mapsDirectionsUrl,
    renderBadgesHtml,
    createListingCardHTML,
    getWellingtonWeekdayShort,
  };

  function initVisualEnhancements() {
    // Nav Dropdown ("More")
    document.querySelectorAll(".nav-dropdown").forEach((dd) => {
      const btn = dd.querySelector(".nav-dropdown__btn");
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        dd.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(dd.classList.contains("is-open")));
      });
      document.addEventListener("click", (e) => {
        if (!dd.contains(e.target)) {
          dd.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });

    // 3D Flip Cards (tap or Enter/Space)
    document.querySelectorAll(".flip-card").forEach((card) => {
      card.addEventListener("click", () => card.classList.toggle("is-flipped"));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.classList.toggle("is-flipped");
        }
      });
    });

    // Onboarding Persona Picker on Landing Page
    const personaContainer = document.getElementById("persona-steps");
    const personaTabs = document.querySelectorAll("[data-persona]");
    const PERSONA_DATA = {
      student: [
        { icon: "🚌", title: "25% Snapper Student Discount", desc: "Register your red adult Snapper card via VUW/Snapper.", url: "transport.html" },
        { icon: "🪪", title: "IRD Number + IR330 Code", desc: "Apply free online before starting part-time work.", url: "start-here.html#ird-banking" },
        { icon: "🏠", title: "Vic Deals & Flatting Groups", desc: "Check rooms, 4-week bond rules & Healthy Homes tips.", url: "housing.html" },
        { icon: "🥘", title: "Affordable Food & Campus Kai", desc: "Pak'nSave Kilbirnie, halal grocers & VUWSA pantry.", url: "food.html" },
      ],
      migrant: [
        { icon: "🏦", title: "Open NZ Bank + IRD First", desc: "Compare ANZ, ASB, BNZ, Kiwibank & Westpac setup.", url: "start-here.html#ird-banking" },
        { icon: "💼", title: "Jobs & $23.95/hr Minimum Wage", desc: "Seek, NZ Govt Jobs, Trade Me & official visa checks.", url: "start-here.html#jobs-pay" },
        { icon: "⛪", title: "Churches, Mosques & Temples", desc: "Connect with welcoming local faith & cultural centres.", url: "faith.html" },
        { icon: "🌿", title: "Te Ao Māori & Kiwi Culture", desc: "Learn everyday Te Reo phrases and workplace norms.", url: "kiwi-maori.html" },
      ],
      family: [
        { icon: "🩺", title: "Enrol Family with a Local GP", desc: "Find clinics accepting new patients on Healthpoint.", url: "start-here.html#health-gp" },
        { icon: "🧺", title: "Weekend Markets & Parkruns", desc: "Harbourside Sunday market, Riverbank & free parks.", url: "markets.html" },
        { icon: "🏡", title: "Tenancy Rights & Suburb Map", desc: "Explore Newtown, Kilbirnie, Lower Hutt & Porirua.", url: "map.html" },
        { icon: "💬", title: "English & Settlement Support", desc: "Free English Language Partners & community groups.", url: "outdoors.html" },
      ],
      landed: [
        { icon: "💳", title: "Tap Bank Card on Bus Today", desc: "Visa/Mastercard work on readers while you grab Snapper.", url: "transport.html" },
        { icon: "🛒", title: "Nearest Groceries & Halal Food", desc: "FreshChoice Cuba, New World, Sun2moon & Newtown.", url: "food.html" },
        { icon: "🌬️", title: "Wellington Wind & Tipping Tips", desc: "Bring a windproof jacket—no tipping needed in NZ!", url: "kiwi-maori.html#kiwi-life" },
        { icon: "📍", title: "Open Full Wellington Map", desc: "See everything around your hotel or hostel right now.", url: "map.html" },
      ],
    };

    if (personaContainer && personaTabs.length) {
      const renderPersona = (key) => {
        const list = PERSONA_DATA[key] || PERSONA_DATA.student;
        personaContainer.innerHTML = list
          .map(
            (s) => `
            <a class="persona-step" href="${escapeHtml(s.url)}">
              <span style="font-size:1.3rem;" aria-hidden="true">${s.icon}</span>
              <strong>${escapeHtml(s.title)}</strong>
              <span style="font-size:0.86rem;color:var(--text-muted);">${escapeHtml(s.desc)}</span>
            </a>`
          )
          .join("");
      };
      personaTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          personaTabs.forEach((t) => t.classList.remove("is-active"));
          tab.classList.add("is-active");
          renderPersona(tab.getAttribute("data-persona"));
        });
      });
      renderPersona("student");
    }

    // Animated Stat Counter
    document.querySelectorAll("[data-count-to]").forEach((el) => {
      const target = Number(el.getAttribute("data-count-to")) || 0;
      const suffix = el.getAttribute("data-count-suffix") || "";
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      let cur = 0;
      const step = Math.max(1, Math.ceil(target / 24));
      const timer = setInterval(() => {
        cur = Math.min(target, cur + step);
        el.textContent = `${cur}${suffix}`;
        if (cur >= target) clearInterval(timer);
      }, 28);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreferences();
    initChrome();
    initReveals();
    initGlobalSearch();
    initChecklists();
    initListingContainers();
    initReportModal();
    initVisualEnhancements();
  });
})();
