(function () {
  const cfg = window.HAECHI_CONFIG || {};
  const guides = window.HAECHI_GUIDES || [];
  const root = document.getElementById("app-root");
  const toastEl = document.getElementById("toast");

  const CHECKLIST_STORAGE_KEY = "haechi_seoul_kit_checks_v1";
  let currentCategory = "all";
  let currentQuery = "";
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  async function copyText(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("no clipboard API");
      }
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    showToast(label || `Copied: ${text}`);
  }

  function loadChecks() {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveChecks(map) {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore storage failure in private browsing
    }
  }

  function resolveRouteSlug() {
    const hash = (window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (hash) return hash;
    const params = new URLSearchParams(window.location.search);
    const k = (params.get("k") || params.get("keyword") || "").trim().toLowerCase();
    return k;
  }

  function findGuide(slugOrKw) {
    if (!slugOrKw) return null;
    return guides.find(
      (g) => g.slug === slugOrKw || g.keyword.toLowerCase() === slugOrKw || g.epId === slugOrKw
    );
  }

  function naverSearchUrl(query) {
    return "https://map.naver.com/p/search/" + encodeURIComponent(query);
  }

  function initHeaderAndFooter() {
    const brandNameEl = document.getElementById("brand-name");
    const taglineEl = document.getElementById("brand-tagline");
    const discEl = document.getElementById("disclosure-text");
    if (cfg.brandName) brandNameEl.textContent = cfg.brandName;
    if (cfg.tagline) taglineEl.textContent = cfg.tagline;
    if (cfg.disclosure) discEl.textContent = cfg.disclosure;

    const socialContainer = document.getElementById("social-links");
    const socials = cfg.socials || {};
    const links = [
      { label: "YouTube Shorts", url: socials.youtube },
      { label: "TikTok", url: socials.tiktok },
      { label: "Instagram Reels", url: socials.instagram },
    ].filter((s) => s.url);

    socialContainer.innerHTML = links
      .map(
        (s) =>
          `<a class="social-pill" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            s.label
          )}</a>`
      )
      .join("");

    document.getElementById("share-btn").addEventListener("click", () => {
      copyText(window.location.href, "Link copied! Send or bookmark it");
    });
  }

  function renderHub() {
    const essentialsBar = [
      { key: "klook_esim", short: "5G Korea eSIM", sub: "Naver Map Ready" },
      { key: "trip_hotels", short: "4★+ Clean Hotels", sub: "Motel-Free" },
      { key: "klook_arex", short: "AREX & Luggage", sub: "Skip B7 Stairs" },
    ]
      .map((item) => {
        const aff = (cfg.affiliates || {})[item.key];
        if (!aff) return "";
        return `<a class="mini-cta" href="${escapeHtml(aff.url)}" target="_blank" rel="noopener noreferrer">
          <span>${escapeHtml(item.short)}</span>
          <small>${escapeHtml(item.sub)} ↗</small>
        </a>`;
      })
      .join("");

    const counts = {
      all: guides.length,
      essentials: guides.filter((g) => g.category === "essentials").length,
      seasons: guides.filter((g) => g.category === "seasons").length,
      culture: guides.filter((g) => g.category === "culture").length,
    };

    const tabs = [
      { id: "all", label: `All (${counts.all})` },
      { id: "essentials", label: `Survival (${counts.essentials})` },
      { id: "seasons", label: `4 Seasons (${counts.seasons})` },
      { id: "culture", label: `Culture & Hacks (${counts.culture})` },
    ];

    const filtered = guides.filter((g) => {
      const catOk = currentCategory === "all" || g.category === currentCategory;
      if (!catOk) return false;
      if (!currentQuery) return true;
      const q = currentQuery.toLowerCase();
      return (
        g.keyword.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        g.subtitle.toLowerCase().includes(q) ||
        g.koreanCopyChips.some((c) => c.toLowerCase().includes(q))
      );
    });

    const cardsHtml = filtered.length
      ? filtered
          .map(
            (g) => `
          <a class="guide-card" href="#${escapeHtml(g.slug)}" style="border-top: 3px solid ${escapeHtml(g.accent)}">
            <div class="guide-cover-wrap">
              <img class="guide-cover" src="${escapeHtml(g.cover)}" alt="${escapeHtml(g.title)}" loading="lazy" />
              <span class="kw-pill">#${escapeHtml(g.keyword)}</span>
            </div>
            <div class="guide-card-body">
              <div class="guide-badge" style="color: ${escapeHtml(g.accent)}">${escapeHtml(g.badge)}</div>
              <div class="guide-card-title">${escapeHtml(g.title)}</div>
            </div>
          </a>`
          )
          .join("")
      : `<div class="empty-state">No guide matched "${escapeHtml(currentQuery)}". Try SEOUL, WINTER, BOOKBAR, or CVS.</div>`;

    root.innerHTML = `
      <section class="essentials-strip">
        <div class="essentials-title">⚡ Quick 2026 Essentials</div>
        <div class="essentials-links">${essentialsBar}</div>
      </section>

      <div class="search-wrap">
        <input
          id="hub-search"
          type="search"
          class="search-input"
          placeholder="Search keyword (SEOUL, WINTER, BOOKBAR, CVS...)"
          value="${escapeHtml(currentQuery)}"
        />
      </div>

      <div class="filter-tabs">
        ${tabs
          .map(
            (t) =>
              `<button type="button" class="tab-btn ${
                currentCategory === t.id ? "active" : ""
              }" data-cat="${escapeHtml(t.id)}">${escapeHtml(t.label)}</button>`
          )
          .join("")}
      </div>

      <section class="guides-grid">${cardsHtml}</section>
    `;

    const searchInput = document.getElementById("hub-search");
    searchInput.addEventListener("input", (e) => {
      currentQuery = e.target.value;
      renderHub();
      const el = document.getElementById("hub-search");
      if (el) {
        el.focus();
        el.setSelectionRange(currentQuery.length, currentQuery.length);
      }
    });

    root.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCategory = btn.getAttribute("data-cat");
        renderHub();
      });
    });
  }

  function renderDetail(guide) {
    const checks = loadChecks();
    const checkedMap = checks[guide.slug] || {};

    const pinsHtml = guide.naverPins
      .map(
        (pin) => `
      <div class="pin-item">
        <div class="pin-top">
          <div class="pin-name">${escapeHtml(pin.nameEn)}</div>
        </div>
        <div class="pin-area">${escapeHtml(pin.area)} · ${escapeHtml(pin.nameKr)}</div>
        <div class="pin-note">${escapeHtml(pin.note)}</div>
        <div class="pin-actions">
          <a class="btn-naver" href="${escapeHtml(naverSearchUrl(pin.naverQuery))}" target="_blank" rel="noopener noreferrer">
            📍 Open in Naver Map
          </a>
          <button type="button" class="btn-copy-kr" data-copy="${escapeHtml(pin.nameKr)}">
            📋 Copy Korean
          </button>
        </div>
      </div>`
      )
      .join("");

    const chipsHtml = guide.koreanCopyChips
      .map(
        (kr) => `
      <button type="button" class="copy-chip" data-copy="${escapeHtml(kr)}">
        ${escapeHtml(kr)} <span>Copy</span>
      </button>`
      )
      .join("");

    const checklistHtml = guide.checklist
      .map((item, idx) => {
        const isChecked = Boolean(checkedMap[idx]);
        return `
        <label class="check-row ${isChecked ? "checked" : ""}">
          <input type="checkbox" data-check-idx="${idx}" ${isChecked ? "checked" : ""} />
          <span>${escapeHtml(item)}</span>
        </label>`;
      })
      .join("");

    const affHtml = (guide.affiliateKeys || [])
      .map((key) => {
        const aff = (cfg.affiliates || {})[key];
        if (!aff) return "";
        return `
        <a class="aff-card" href="${escapeHtml(aff.url)}" target="_blank" rel="noopener noreferrer">
          <div class="aff-left">
            <span class="aff-provider">${escapeHtml(aff.provider)} · ${escapeHtml(aff.badge)}</span>
            <div class="aff-label">${escapeHtml(aff.label)}</div>
          </div>
          <span class="aff-arrow">Open ↗</span>
        </a>`;
      })
      .join("");

    root.innerHTML = `
      <div class="detail-nav">
        <a class="back-btn" href="#/">← All 13 Seoul Guides</a>
        <span class="detail-kw-badge">Keyword: ${escapeHtml(guide.keyword)}</span>
      </div>

      <section class="detail-hero" style="border-left: 5px solid ${escapeHtml(guide.accent)}">
        <img class="detail-thumb" src="${escapeHtml(guide.cover)}" alt="${escapeHtml(guide.title)}" />
        <div class="detail-meta">
          <div class="guide-badge" style="color: ${escapeHtml(guide.accent)}">${escapeHtml(guide.badge)}</div>
          <h2>${escapeHtml(guide.title)}</h2>
          <p>${escapeHtml(guide.subtitle)}</p>
        </div>
      </section>

      <section class="section-card">
        <div class="section-heading">⚡ Quick Takeaways</div>
        <ul class="summary-list">
          ${guide.quickSummary.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
        </ul>
      </section>

      <section class="section-card">
        <div class="section-heading">📍 Verified Naver Map Pins</div>
        <div class="pins-list">${pinsHtml}</div>
      </section>

      <section class="section-card">
        <div class="section-heading">📋 1-Tap Korean Search & Order Phrases</div>
        <div class="chips-wrap">${chipsHtml}</div>
      </section>

      <section class="section-card">
        <div class="section-heading">✅ Traveler Checklist (Saved on Phone)</div>
        <div class="checklist-items">${checklistHtml}</div>
      </section>

      <section class="section-card">
        <div class="section-heading">🎟️ Helpful Shortcuts & Bookings</div>
        <div class="aff-list">${affHtml}</div>
      </section>
    `;

    root.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const txt = btn.getAttribute("data-copy");
        copyText(txt, `Copied "${txt}" for Naver Map!`);
      });
    });

    root.querySelectorAll("[data-check-idx]").forEach((box) => {
      box.addEventListener("change", () => {
        const idx = box.getAttribute("data-check-idx");
        const nextChecks = loadChecks();
        nextChecks[guide.slug] = nextChecks[guide.slug] || {};
        nextChecks[guide.slug][idx] = box.checked;
        saveChecks(nextChecks);
        box.closest(".check-row").classList.toggle("checked", box.checked);
      });
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function route() {
    const slug = resolveRouteSlug();
    const match = findGuide(slug);
    if (match) {
      renderDetail(match);
    } else {
      renderHub();
    }
  }

  initHeaderAndFooter();
  window.addEventListener("hashchange", route);
  route();
})();
