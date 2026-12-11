(function () {
  const cfg = window.HAECHI_CONFIG;
  const guides = window.HAECHI_GUIDES;
  const root = document.getElementById("app-root");
  const toast = document.getElementById("toast");
  const share = document.getElementById("share-btn");
  const updateWelcome = window.createHaechiWelcome?.(root);
  const pageTitle = document.title;
  const storageKey = "haechi_seoul_kit_checks_v1";
  const categories = [
    ["all", "Everything"],
    ["essentials", "First day"],
    ["seasons", "Through the seasons"],
    ["culture", "Around town"]
  ];
  const firstDay = [
    ["seoul", "I just landed", "Pick a ride from the airport and find your way with your bags."],
    ["hotel", "I need somewhere to stay", "Compare Hongdae and Myeongdong before you book."],
    ["card", "I’m taking the subway", "Work out which card to use for today’s ride."]
  ];
  let activeGuide;
  let currentCategory = "all";
  let currentQuery = "";
  let toastTimer;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const lastFocus = document.activeElement;
      const field = document.createElement("textarea");
      field.value = text;
      field.readOnly = true;
      field.className = "clipboard-fallback";
      document.body.appendChild(field);
      let copied = false;
      try {
        field.select();
        copied = document.execCommand("copy");
      } catch {
        // Some embedded browsers block both clipboard methods.
      } finally {
        field.remove();
        lastFocus?.focus({ preventScroll: true });
      }
      if (!copied) {
        showToast("Copy is unavailable in this browser.");
        return;
      }
    }
    showToast(message);
  }

  function loadChecks() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey));
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  }

  function renderResults() {
    const query = currentQuery.toLowerCase().replace(/^#/, "").trim();
    const results = guides.filter((guide) => {
      const fields = [guide.keyword, guide.title, guide.subtitle, guide.note, ...guide.quickSummary, ...guide.places.flat(), ...guide.phrases.flat()];
      return (currentCategory === "all" || guide.category === currentCategory)
        && (!query || fields.some((field) => typeof field === "string" && field.toLowerCase().includes(query)));
    });
    const list = document.getElementById("guide-results");
    list.innerHTML = results.map((guide) => `
      <li>
        <a class="guide-entry" href="#${guide.slug}">
          <div><h3>${escapeHtml(guide.title)}</h3><p>${escapeHtml(guide.subtitle)}</p></div>
          <span class="entry-keyword">#${guide.keyword}</span>
          <span class="arrow" aria-hidden="true">↗</span>
        </a>
      </li>`).join("");
    list.hidden = results.length === 0;
    document.getElementById("empty-results").hidden = results.length > 0;
    document.getElementById("results-count").textContent = `${results.length} ${results.length === 1 ? "guide" : "guides"}`;
  }

  function renderHome() {
    root.innerHTML = `
      <section class="postcard" aria-labelledby="welcome-title">
        <div class="postcard-copy">
          <p class="greeting" lang="ko">서울에 온 걸 환영해요</p>
          <h1 id="welcome-title">Seoul, one<br class="hero-break" /> alley at a time.</h1>
          <p>Get to your door, leave your bags, and find something good to eat. We can figure out the rest after that.</p>
          <a class="button button-leaf" href="#first-day">Start with your first day <span aria-hidden="true">↓</span></a>
        </div>
        <figure class="postcard-art">
          <img src="assets/seoul-alley.webp"
               srcset="assets/seoul-alley-small.webp 768w, assets/seoul-alley.webp 1536w"
               sizes="(max-width: 740px) 94vw, 660px" width="1536" height="1024"
               fetchpriority="high"
               alt="Sunlight on a quiet hanok alley, with Namsan Seoul Tower in the distance." />
        </figure>
      </section>

      <section class="first-day" id="first-day" aria-labelledby="first-day-title">
        <div class="section-intro">
          <h2 id="first-day-title" tabindex="-1">First day in Seoul</h2>
          <p>Start wherever you are.</p>
        </div>
        <ul class="first-day-links">
          ${firstDay.map(([slug, title, description]) => `
            <li><a href="#${slug}" class="arrival-link">
              <h3>${title}</h3>
              <p>${description}</p>
              <span class="arrow" aria-hidden="true">↗</span>
            </a></li>`).join("")}
        </ul>
      </section>

      <section class="walk-note" aria-labelledby="walk-title">
        <div class="walk-copy">
          <p class="greeting" lang="ko">한 바퀴 걸을까요?</p>
          <h2 id="walk-title">Meet me by the palace wall</h2>
          <p>Start at the gate of Deoksugung and follow the stone wall toward Jeongdong. If you see a café you like, stop. The rest of the walk will be there when you come out.</p>
          <a class="text-link" href="#autumn">Take the walk <span aria-hidden="true">↗</span></a>
        </div>
        <img class="walk-fan" src="assets/hapjukseon.webp" width="650" height="325" alt="Hapjukseon, a Korean folding fan with bamboo ribs and painted hanji paper." loading="lazy" />
      </section>

      <section class="guide-index" id="guides" aria-labelledby="index-title">
        <div class="section-intro">
          <h2 id="index-title" tabindex="-1">Find a guide</h2>
          <p>Search by place, plan, or the keyword from a video.</p>
        </div>
        <label class="visually-hidden" for="hub-search">Search guides</label>
        <input class="search-input" id="hub-search" type="search" placeholder="Try Seongsu, winter, or #CVS" value="${escapeHtml(currentQuery)}" />
        <div class="filters" role="group" aria-label="Guide category">
          ${categories.map(([id, label]) => `
            <button type="button" class="button filter" data-category="${id}" aria-pressed="${currentCategory === id}">${label}</button>`).join("")}
        </div>
        <p class="visually-hidden" id="results-count" role="status"></p>
        <ul class="guide-results" id="guide-results"></ul>
        <p class="empty-state" id="empty-results" hidden>No guides here yet. Try a different search or choose Everything.</p>
      </section>`;

    const searchInput = document.getElementById("hub-search");
    searchInput.addEventListener("input", () => {
      currentQuery = searchInput.value;
      renderResults();
    });
    root.querySelector(".filters").addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;
      currentCategory = button.dataset.category;
      root.querySelectorAll("[data-category]").forEach((tab) => {
        tab.setAttribute("aria-pressed", String(tab === button));
      });
      renderResults();
    });
    renderResults();
  }

  function externalLink(url, label, className = "text-link") {
    return `<a class="${className}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} <span aria-hidden="true">↗</span></a>`;
  }

  function renderDetail(guide) {
    const checks = loadChecks()[guide.slug] || {};
    const affiliateLinks = guide.affiliateKeys.map((key) => cfg.affiliates[key]).filter(Boolean);
    const category = categories.find(([id]) => id === guide.category)[1];
    const next = guides.filter((item) => item.category === guide.category && item !== guide).slice(0, 2);
    root.innerHTML = `
      <article class="detail">
        <a href="#guides" class="back-link text-link"><span aria-hidden="true">←</span> All guides</a>
        <header class="detail-hero">
          <p class="detail-context">${category} <span aria-hidden="true">·</span> #${guide.keyword}</p>
          <h1 tabindex="-1">${escapeHtml(guide.title)}</h1>
          <p class="detail-subtitle">${escapeHtml(guide.subtitle)}</p>
          <p class="friend-note">${escapeHtml(guide.note)}</p>
        </header>

        <section class="detail-section" aria-labelledby="plan-title">
          <h2 id="plan-title">Here’s what I’d do</h2>
          <ul class="plan-list">${guide.quickSummary.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
        </section>

        <section class="detail-section phrase-section" aria-labelledby="phrase-title">
          <h2 id="phrase-title">Show this on your phone</h2>
          <ul class="phrases">
            ${guide.phrases.map(([ko, en]) => `
              <li class="phrase-row">
                <div><p class="phrase-ko" lang="ko">${escapeHtml(ko)}</p><p>${escapeHtml(en)}</p></div>
                <button class="button button-quiet" type="button" data-copy="${escapeHtml(ko)}" aria-label="Copy Korean for ${escapeHtml(en)}">Copy</button>
              </li>`).join("")}
          </ul>
        </section>

        <section class="detail-section" aria-labelledby="places-title">
          <h2 id="places-title">Put it on your map</h2>
          <ul class="places">
            ${guide.places.map(([name, ko, note, search]) => `
              <li class="place">
                <h3>${escapeHtml(name)}</h3>
                <p class="place-ko" lang="ko">${escapeHtml(ko)}</p>
                <p>${escapeHtml(note)}</p>
                <div class="place-actions">
                  ${externalLink("https://map.naver.com/p/search/" + encodeURIComponent(ko), search ? "Search Naver Map" : "Open in Naver Map", "button button-leaf")}
                  <button class="button button-quiet" type="button" data-copy="${escapeHtml(ko)}" aria-label="Copy Korean for ${escapeHtml(name)}">Copy Korean</button>
                </div>
              </li>`).join("")}
          </ul>
        </section>

        <section class="detail-section" aria-labelledby="check-title">
          <h2 id="check-title">Before you go</h2>
          <ul class="checklist">
            ${guide.checklist.map((item, index) => `
              <li><label class="check-row">
                <input type="checkbox" data-check-index="${index}" ${checks[index] ? "checked" : ""} />
                <span>${escapeHtml(item)}</span>
              </label></li>`).join("")}
          </ul>
        </section>

        ${guide.refs?.length ? `<section class="detail-section source-section" aria-labelledby="source-title">
          <h2 id="source-title">Check before setting out</h2>
          <ul>${guide.refs.map(([label, url]) => `<li>${externalLink(url, label)}</li>`).join("")}</ul>
        </section>` : ""}

        ${affiliateLinks.length ? `<details class="booking">
          <summary>Optional booking links</summary>
          <p>${escapeHtml(cfg.disclosure)}</p>
          <ul>${affiliateLinks.map((link) => `<li>${externalLink(link.url, `${link.label} · ${link.provider}`)}</li>`).join("")}</ul>
        </details>` : ""}

        <nav class="related" aria-label="More guides">
          ${next.map((item) => `<a href="#${item.slug}" class="text-link">${escapeHtml(item.title)} <span aria-hidden="true">↗</span></a>`).join("")}
        </nav>
      </article>`;

    root.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", () => copyText(button.dataset.copy, "Korean text copied."));
    });
    root.querySelector(".checklist").addEventListener("change", (event) => {
      const box = event.target.closest("[data-check-index]");
      if (!box) return;
      const saved = loadChecks();
      saved[guide.slug] = { ...saved[guide.slug], [box.dataset.checkIndex]: box.checked };
      try {
        localStorage.setItem(storageKey, JSON.stringify(saved));
      } catch {
        showToast("This browser couldn’t save your checklist.");
      }
    });
  }

  function route(event) {
    const hash = location.hash.replace(/^#\/?/, "").toLowerCase();
    const params = new URLSearchParams(location.search);
    const direct = (location.hash ? hash : params.get("k") || params.get("keyword") || "").trim().toLowerCase();
    const guide = guides.find((item) => [item.slug, item.epId, item.keyword.toLowerCase()].includes(direct));
    updateWelcome?.(!guide, !direct, params.get("intro") === "1");
    if (activeGuide !== guide || !root.querySelector("h1")) {
      activeGuide = guide;
      if (guide) renderDetail(guide);
      else renderHome();
      document.title = guide ? `${guide.title} · Haechi Seoul Kit` : pageTitle;
    }

    if (hash === "first-day" || hash === "guides") {
      const section = document.getElementById(hash);
      section.scrollIntoView();
      section.querySelector("h2").focus({ preventScroll: true });
    } else if (event) {
      window.scrollTo(0, 0);
      if (guide) root.querySelector("h1").focus({ preventScroll: true });
      else root.focus({ preventScroll: true });
    }
  }

  const brand = document.getElementById("brand-name");
  brand.textContent = cfg.brandName || brand.textContent;
  const socialLinks = document.getElementById("social-links");
  const socials = [["YouTube", cfg.socials.youtube], ["TikTok", cfg.socials.tiktok], ["Instagram", cfg.socials.instagram]];
  socialLinks.innerHTML = socials.filter(([, url]) => url).map(([label, url]) => externalLink(url, label)).join("");
  socialLinks.hidden = !socialLinks.hasChildNodes();
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    root.focus();
  });
  document.querySelector(".shell").addEventListener("click", (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor && anchor.hash === location.hash && ["#/", "#first-day", "#guides"].includes(anchor.hash)) {
      event.preventDefault();
      route(event);
    }
  });
  share.addEventListener("click", () => copyText(location.href, "Link copied."));
  window.addEventListener("hashchange", route);
  route();
})();
