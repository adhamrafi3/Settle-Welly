/* ==========================================================================
   Settle Wellington — Natural Animations & Interactive Effects
   Scroll progress bar, drifting native leaves, harbour birds, subtle parallax,
   tactile button ripples, card tilt, and staggered scroll reveals.
   ========================================================================== */
(function () {
  "use strict";

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function leafSvg(color) {
    return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="${color}"/><path d="M4 20L15 9" stroke="rgba(255,255,255,0.55)" stroke-width="1.2" fill="none"/></svg>`;
  }

  function addLeaves() {
    if (reduceMotion) return;
    const palette = ["#7FA36B", "#4F7F52", "#D9A521", "#A4532B", "#9FC27E"];
    document.querySelectorAll(".hero, .page-hero").forEach((host) => {
      const layer = document.createElement("div");
      layer.className = "fx-leaf-layer";
      layer.setAttribute("aria-hidden", "true");
      const count = host.classList.contains("hero") ? 9 : 6;
      const fall = Math.max(320, host.offsetHeight + 80);
      for (let i = 0; i < count; i++) {
        const leaf = document.createElement("span");
        leaf.className = "fx-leaf";
        const size = 0.6 + Math.random() * 0.8;
        leaf.style.left = `${Math.random() * 96}%`;
        leaf.style.setProperty("--dur", `${14 + Math.random() * 14}s`);
        leaf.style.setProperty("--delay", `${-Math.random() * 20}s`);
        leaf.style.setProperty("--fall", `${fall}px`);
        leaf.style.setProperty(
          "--spin",
          `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 260)}deg`
        );
        leaf.innerHTML = leafSvg(palette[i % palette.length]);
        leaf.firstElementChild.style.transform = `scale(${size})`;
        layer.appendChild(leaf);
      }
      if (host.classList.contains("hero")) {
        for (let b = 0; b < 3; b++) {
          const bird = document.createElement("span");
          bird.className = "fx-bird";
          bird.style.setProperty("--top", `${6 + b * 7}%`);
          bird.style.setProperty("--dur", `${26 + b * 8}s`);
          bird.style.setProperty("--delay", `${-b * 9}s`);
          bird.innerHTML =
            '<svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><path d="M1 6 Q7 0 13 6 Q19 0 25 6" stroke="#2C3B2A" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
          layer.appendChild(bird);
        }
      }
      host.insertBefore(layer, host.firstChild);
    });
  }

  function addProgressBar() {
    const bar = document.createElement("div");
    bar.className = "fx-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const parallaxEls = document.querySelectorAll(".hero-visual, .hero-banner-visual img");
    let ticking = false;
    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${h > 0 ? (window.scrollY / h) * 100 : 0}%`;
      if (!reduceMotion) {
        const y = Math.min(window.scrollY, 700);
        parallaxEls.forEach((el) => {
          el.style.translate = `0 ${y * 0.06}px`;
        });
      }
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  function addRipples() {
    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest(
        ".btn, .chip, .quick-chip, .btn-map-nav, .icon-btn, .search-box__btn"
      );
      if (!target || reduceMotion) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const r = document.createElement("span");
      r.className = "fx-ripple";
      r.style.width = r.style.height = `${size}px`;
      r.style.left = `${e.clientX - rect.left - size / 2}px`;
      r.style.top = `${e.clientY - rect.top - size / 2}px`;
      target.appendChild(r);
      setTimeout(() => r.remove(), 700);
    });
  }

  function addTilt() {
    if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.querySelectorAll(".cat-tile, .visual-card, .persona-step, .weekend-card").forEach(
      (card) => {
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(
            2
          )}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      }
    );
  }

  function addStaggerReveal() {
    const groups = document.querySelectorAll(
      ".logos-grid, .glossary-grid, .facts-grid, .flip-grid, .checklist-group, .quick-chips, .filter-bar"
    );
    const items = [];
    groups.forEach((g) => {
      Array.from(g.children).forEach((child, i) => {
        if (child.classList.contains("reveal")) return;
        child.classList.add("fx-rise");
        child.style.setProperty("--stagger", Math.min(i, 12));
        items.push(child);
      });
    });
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    items.forEach((el) => io.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    addLeaves();
    addProgressBar();
    addRipples();
    addTilt();
    addStaggerReveal();
  });
})();
