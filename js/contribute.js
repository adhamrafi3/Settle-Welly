/* ==========================================================================
   Settle Wellington — Suggest a Place & Moderation Queue JS
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const api = window.SettleWelly;
    if (!api) return;

    const KEY = api.STORAGE_KEYS.SUBMISSIONS;
    const suggestForm = document.getElementById("suggest-place-form");
    const suggestRes = document.getElementById("suggest-result");
    const reportForm = document.getElementById("page-report-form");
    const reportRes = document.getElementById("page-report-result");
    const queueList = document.getElementById("moderation-queue-list");
    const exportBtn = document.getElementById("export-queue-btn");

    function loadQueue() {
      try {
        const val = JSON.parse(localStorage.getItem(KEY) || "[]");
        return Array.isArray(val) ? val : [];
      } catch {
        return [];
      }
    }

    function saveQueue(arr) {
      localStorage.setItem(KEY, JSON.stringify(arr));
      renderQueue();
    }

    function renderQueue() {
      const q = loadQueue();
      if (!q.length) {
        queueList.innerHTML = `<div class="facts-box" style="margin:0;">No pending local submissions yet. Submit a place or report above to test the moderation workflow!</div>`;
        return;
      }
      queueList.innerHTML = `<div class="listings-grid">${q
        .map(
          (item, idx) => `
          <div class="listing-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span class="badge ${item.type === "suggestion" ? "badge--free" : "badge--koha"}">${api.escapeHtml(item.type)}</span>
              <button type="button" class="quick-chip" style="min-height:28px;font-size:0.75rem;" data-remove-idx="${idx}">Remove</button>
            </div>
            <strong>${api.escapeHtml(item.name || item.place)}</strong>
            <div style="font-size:0.88rem;color:var(--text-muted);">${api.escapeHtml(item.notes || item.details || item.issue || "")}</div>
            <div style="font-size:0.78rem;color:var(--text-subtle);">Queued: ${api.escapeHtml((item.created_at || "").slice(0, 10))}</div>
          </div>`
        )
        .join("")}</div>`;
    }

    if (suggestForm) {
      suggestForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const entry = {
          type: "suggestion",
          name: document.getElementById("s-name").value.trim(),
          category: document.getElementById("s-category").value,
          suburb: document.getElementById("s-suburb").value.trim(),
          address: document.getElementById("s-address").value.trim(),
          url: document.getElementById("s-url").value.trim(),
          notes: document.getElementById("s-notes").value.trim(),
          created_at: new Date().toISOString(),
        };
        const q = loadQueue();
        q.push(entry);
        saveQueue(q);
        suggestForm.reset();
        suggestRes.style.display = "block";
        suggestRes.innerHTML = `<strong>Suggestion saved to moderation review queue!</strong> Once verified against the official site or visit, add it to <code>data/listings.csv</code>.`;
      });
    }

    if (reportForm) {
      reportForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const entry = {
          type: "report",
          place: document.getElementById("r-place").value.trim(),
          issue: document.getElementById("r-reason").value,
          details: document.getElementById("r-notes").value.trim(),
          created_at: new Date().toISOString(),
        };
        const q = loadQueue();
        q.push(entry);
        saveQueue(q);
        reportForm.reset();
        reportRes.style.display = "block";
        reportRes.innerHTML = `<strong>Thank you! Report added to moderation queue.</strong>`;
      });
    }

    queueList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-remove-idx]");
      if (!btn) return;
      const idx = Number(btn.getAttribute("data-remove-idx"));
      const q = loadQueue();
      q.splice(idx, 1);
      saveQueue(q);
    });

    if (exportBtn) {
      exportBtn.addEventListener("click", async () => {
        const txt = JSON.stringify(loadQueue(), null, 2);
        try {
          await navigator.clipboard.writeText(txt);
          exportBtn.textContent = "✓ Copied JSON";
          setTimeout(() => (exportBtn.textContent = "Copy JSON Queue"), 2000);
        } catch {
          alert(txt);
        }
      });
    }

    renderQueue();
  });
})();
