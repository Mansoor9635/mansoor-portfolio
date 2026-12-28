/* ==========================================================================
   APP ORCHESTRATOR — Smooth Motion, SPA History Router, Real Logos,
   Interactive Contact Mail Modal, Live GitHub UI, Audio & Custom Cursor
   ========================================================================== */

import { PROFILE, LANGUAGE_COLORS, REEL_SLIDES, FAQS } from "./data.js?v=1.5.0";
import { getInitialSnapshot, syncLiveGitHub } from "./github.js?v=1.5.0";
import { initHeroShader } from "./shaders.js?v=1.5.0";
import { initLabScene } from "./scene-lab.js?v=1.5.0";
import { initCollageScene } from "./scene-collage.js?v=1.5.0";

const BASE_TITLE = "Syed Mansoor Akhter — Prompt Engineer, UI/UX Designer & Engineer";
const ARROW_SVG = `<svg viewBox="0 0 18 14" fill="none" aria-hidden="true"><path d="M1 7h15M10.5 1.5L16 7l-5.5 5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

let appState = getInitialSnapshot();
let activeFilter = "all";
let activeLogFilter = "all";
let showAllLogs = false;
let currentCaseId = null;
let wipeToken = 0;
let wipeTimers = [];
let heroController = null;
let labController = null;
let audioCtx = null;
let audioGain = null;
let audioOn = false;

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

/* --------------------------------------------------------------------------
   0. Clipboard helper (works on http://127.0.0.1 and https://)
   -------------------------------------------------------------------------- */
async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback below */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

/* --------------------------------------------------------------------------
   1. Preloader (000 -> 100, fast & respects reduced-motion)
   -------------------------------------------------------------------------- */
function runPreloader() {
  const preloader = $("#preloader");
  const counter = $("#preloaderCounter");
  const bar = $("#preloaderProgress");
  if (!preloader) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    preloader.classList.add("is-done");
    syncBodyLock();
    triggerHeroEntry();
    return;
  }

  document.documentElement.classList.add("is-locked");
  const duration = 1050;
  const start = performance.now();

  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(eased * 100);
    if (counter) counter.textContent = String(val).padStart(3, "0");
    if (bar) bar.style.width = `${val}%`;
    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      setTimeout(() => {
        preloader.classList.add("is-done");
        syncBodyLock();
        triggerHeroEntry();
      }, 120);
    }
  }
  requestAnimationFrame(step);
}

function triggerHeroEntry() {
  $$(".hero .reveal-line, .hero .reveal-fade").forEach((el) => el.classList.add("is-inview"));
}

function syncBodyLock() {
  const menuOpen = $("#menuOverlay")?.classList.contains("is-open");
  const contactOpen = $("#contactModal")?.classList.contains("is-open");
  const locked = Boolean(currentCaseId) || Boolean(menuOpen) || Boolean(contactOpen);
  document.documentElement.classList.toggle("is-locked", locked);
}

/* --------------------------------------------------------------------------
   2. Theme Polarity Toggle (Light Botanical <-> Nocturne Obsidian)
   -------------------------------------------------------------------------- */
function initTheme() {
  const saved = (() => {
    try {
      return localStorage.getItem("mansoor_theme");
    } catch {
      return null;
    }
  })();

  document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";

  function syncUI() {
    const isDark = document.documentElement.dataset.theme === "dark";
    $$("[data-theme-toggle]").forEach((btn) => btn.setAttribute("aria-pressed", String(isDark)));
    $$(".polarity-toggle").forEach((wrap) => {
      wrap.querySelector('[data-polarity="light"]')?.classList.toggle("is-active", !isDark);
      wrap.querySelector('[data-polarity="dark"]')?.classList.toggle("is-active", isDark);
    });
    heroController?.setTheme(isDark);
  }

  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("mansoor_theme", next);
      } catch {}
      syncUI();
    });
  });

  syncUI();
}

/* --------------------------------------------------------------------------
   3. Render Works Grid (with real emerald-matched project logos!),
      Telemetry Stats, Language Bar & Shipped Releases
   -------------------------------------------------------------------------- */
function formatBytesPct(bytes, total) {
  if (!total) return "0.0%";
  return `${((bytes / total) * 100).toFixed(1)}%`;
}

function getRepoLogo(repoName) {
  if (repoName === "ShotSense") return "./assets/logos/shotsense-logo.svg?v=1.5.0";
  if (repoName === "prism-pdf-studio") return "./assets/logos/prism-pdf-logo.svg?v=1.5.0";
  if (repoName === "tubeforge-studio") return "./assets/logos/tubeforge-logo.svg?v=1.5.0";
  return "./assets/logos/mansoor-logo.svg?v=1.5.0";
}

function renderWorks() {
  const grid = $("#worksGrid");
  const countEl = $("#worksCount");
  if (!grid) return;

  const projects = appState.projects;
  const visibleProjects = projects.filter((p) => activeFilter === "all" || (p.filterTags || []).includes(activeFilter));
  if (countEl) countEl.textContent = `( · ${String(visibleProjects.length).padStart(2, "0")} · )`;

  grid.innerHTML = visibleProjects
    .map((p, idx) => {
      const isFeatured = activeFilter === "all" && idx === 0;
      const logoSrc = getRepoLogo(p.repoName);
      const latest = (p.updates || [])[0];
      const tagsHtml = (p.tags || []).slice(0, 3).map((t) => `<span class="work-tag">${t}</span>`).join("");
      const mediaHtml = p.image
        ? `<img src="${p.image}" alt="${p.imageAlt || p.title}" loading="lazy" decoding="async" />`
        : `<div class="work-poster-fallback">
             <span class="mono" style="color:var(--emerald)">${p.index} · LIVE REPO</span>
             <span class="poster-title">${p.title}</span>
             <span class="mono mono-muted">${p.platform || "GitHub"}</span>
           </div>`;

      return `
        <article class="work-card ${isFeatured ? "work-card--featured" : ""}" data-project-id="${p.id}">
          <button type="button" class="work-media-btn" data-open-case="${p.id}" data-cursor="DETAILS →" aria-label="Open details and update logs for ${p.title}">
            <div class="work-media-inner">${mediaHtml}</div>
          </button>
          <div class="work-body">
            <div class="work-card-top">
              <div class="work-card-identity">
                <div class="work-logo-badge"><img src="${logoSrc}" alt="${p.title} logo" loading="lazy" /></div>
                <h3 class="work-card-title">${p.title}</h3>
              </div>
              <span class="work-ver-pill">${p.version}</span>
            </div>
            <p class="work-card-desc">${p.tagline}</p>
            <div class="work-tags">${tagsHtml}</div>
            ${
              latest
                ? `<div class="work-card-latest">Latest (${latest.tag}): ${latest.title} <span>· ${latest.date}</span></div>`
                : ""
            }
            <div class="work-card-actions">
              <span class="work-meta-mini">★ ${p.stars} · ${p.updatedAt || p.year}</span>
              <div class="work-action-group">
                <button type="button" class="work-action-btn" data-open-case="${p.id}">Details →</button>
                <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="work-action-link">GitHub ↗</a>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  observeReveals(grid);
  $$("[data-open-case]", grid).forEach((btn) => {
    btn.addEventListener("click", () => navigateToCase(btn.dataset.openCase));
  });
}

function renderTelemetry() {
  const statusEl = $("#syncStatus");
  const repoEl = $("#statRepos");
  const starEl = $("#statStars");
  const relEl = $("#statReleases");
  const barEl = $("#langBar");
  const legendEl = $("#langLegend");

  if (statusEl) {
    const label =
      appState.source === "live"
        ? "Live GitHub API"
        : appState.source === "live-cache"
        ? "Synced · Cached"
        : "Verified Snapshot";
    statusEl.innerHTML = `<span class="live-dot"></span> ${label}`;
  }

  if (repoEl) repoEl.textContent = String(appState.stats.publicRepos).padStart(2, "0");
  if (starEl) starEl.textContent = String(appState.stats.totalStars).padStart(2, "0");
  if (relEl) relEl.textContent = String(appState.stats.shippedReleases).padStart(2, "0");

  const entries = Object.entries(appState.languageTotals || {}).sort((a, b) => b[1] - a[1]);
  const totalBytes = entries.reduce((sum, [, b]) => sum + b, 0);

  if (barEl && totalBytes > 0) {
    barEl.innerHTML = entries
      .map(([lang, bytes]) => {
        const col = LANGUAGE_COLORS[lang] || LANGUAGE_COLORS.Other;
        const flex = Math.max(bytes / totalBytes, 0.015);
        return `<div class="lang-segment" style="flex-grow:${flex};background:${col}" title="${lang}: ${formatBytesPct(bytes, totalBytes)}"></div>`;
      })
      .join("");
  }

  if (legendEl && totalBytes > 0) {
    legendEl.innerHTML = entries
      .slice(0, 7)
      .map(([lang, bytes]) => {
        const col = LANGUAGE_COLORS[lang] || LANGUAGE_COLORS.Other;
        return `<span class="lang-legend-item"><i class="lang-swatch" style="background:${col}"></i>${lang} ${formatBytesPct(bytes, totalBytes)}</span>`;
      })
      .join("");
  }
}

function renderReleases() {
  const filtersEl = $("#logFilters");
  const list = $("#releasesList");
  const moreWrap = $("#logsMoreWrap");
  if (!list) return;

  const logs = appState.updateLogs || [];
  const repoChoices = [
    { key: "all", label: "All" },
    ...appState.projects.map((p) => ({
      key: p.repoName,
      label: p.title.replace(" Studio", "").replace("Mansoor ", ""),
    })),
  ];

  if (filtersEl) {
    filtersEl.innerHTML = repoChoices
      .map(
        (c) =>
          `<button type="button" class="filter-pill ${activeLogFilter === c.key ? "is-active" : ""}" data-log-filter="${c.key}">${c.label}</button>`
      )
      .join("");
    $$("[data-log-filter]", filtersEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLogFilter = btn.dataset.logFilter;
        showAllLogs = false;
        renderReleases();
      });
    });
  }

  const filtered = activeLogFilter === "all" ? logs : logs.filter((l) => l.repo === activeLogFilter);
  const limit = showAllLogs ? filtered.length : 8;
  const shown = filtered.slice(0, limit);

  list.innerHTML = shown
    .map(
      (r) => `
      <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="proof-row" data-cursor="VIEW ↗">
        <span class="release-row-left">
          <img class="release-logo" src="${getRepoLogo(r.repo)}" alt="" aria-hidden="true" loading="lazy" />
          <span class="release-copy">
            <span class="release-heading">
              <span class="release-repo-tag">${r.projectTitle}</span>
              <span class="proof-row-name">${r.title}</span>
            </span>
            ${r.note ? `<span class="release-note">${r.note}</span>` : ""}
          </span>
        </span>
        <span class="proof-row-meta">
          <span>${r.tag}</span>
          <span>${r.date}</span>
          <span aria-hidden="true">↗</span>
        </span>
      </a>
    `
    )
    .join("");

  if (moreWrap) {
    if (filtered.length > 8) {
      moreWrap.innerHTML = `<button type="button" class="filter-pill" id="toggleLogsBtn">${
        showAllLogs ? "Show fewer updates" : `Show all ${filtered.length} updates`
      }</button>`;
      $("#toggleLogsBtn", moreWrap)?.addEventListener("click", () => {
        showAllLogs = !showAllLogs;
        renderReleases();
      });
    } else {
      moreWrap.innerHTML = "";
    }
  }
}

function renderFaqs() {
  const list = $("#faqList");
  if (!list) return;
  list.innerHTML = FAQS.map(
    (item, i) => `
    <li class="faq-item">
      <button type="button" class="faq-trigger" aria-expanded="false" aria-controls="faq-panel-${i}" id="faq-btn-${i}">
        <span>${item.q}</span>
        <span class="faq-cross" aria-hidden="true"></span>
      </button>
      <div class="faq-panel" id="faq-panel-${i}" role="region" aria-labelledby="faq-btn-${i}">
        <div class="faq-panel-inner">
          <p>${item.a}</p>
        </div>
      </div>
    </li>
  `
  ).join("");

  $$(".faq-trigger", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const li = btn.closest(".faq-item");
      const open = li.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });
}

function initFilters() {
  $$("[data-filter]").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter;
      $$("[data-filter]").forEach((p) => p.classList.toggle("is-active", p === pill));
      renderWorks();
    });
  });
}

/* --------------------------------------------------------------------------
   4. SPA History Router — Fixes Browser Back / Forward cleanly!
      Routes: #case/<id>, #contact, #menu, #ask, #works/#lab/#about/.../""
   -------------------------------------------------------------------------- */
function clearWipeTimers() {
  wipeTimers.forEach((id) => clearTimeout(id));
  wipeTimers = [];
}

function playWipe(midCallback, instant = false) {
  const wipe = $("#routeWipe");
  clearWipeTimers();
  const token = ++wipeToken;

  if (!wipe || instant) {
    wipe?.classList.remove("is-entering", "is-leaving");
    midCallback();
    return;
  }

  wipe.classList.remove("is-leaving");
  wipe.classList.add("is-entering");

  wipeTimers.push(
    setTimeout(() => {
      if (token !== wipeToken) return;
      midCallback();
      wipe.classList.remove("is-entering");
      wipe.classList.add("is-leaving");
      wipeTimers.push(
        setTimeout(() => {
          if (token !== wipeToken) return;
          wipe.classList.remove("is-leaving");
        }, 440)
      );
    }, 340)
  );
}

function setMenuDOM(open) {
  const overlay = $("#menuOverlay");
  const trigger = $("#menuTrigger");
  const label = $("#menuTriggerLabel");
  if (!overlay || !trigger) return;
  overlay.classList.toggle("is-open", open);
  overlay.setAttribute("aria-hidden", String(!open));
  trigger.setAttribute("aria-expanded", String(open));
  if (label) label.textContent = open ? "CLOSE" : "MENU";
  syncBodyLock();
}

function setContactDOM(open) {
  const modal = $("#contactModal");
  if (!modal) return;
  modal.classList.toggle("is-open", open);
  modal.setAttribute("aria-hidden", String(!open));
  if (open) {
    setTimeout(() => $("#contactName")?.focus(), 180);
  }
  syncBodyLock();
}

function setAssistantDOM(open) {
  const wrap = $("#assistantWrap");
  const launcher = $("#assistantLauncher");
  if (!wrap || !launcher) return;
  wrap.classList.toggle("is-open", open);
  launcher.setAttribute("aria-expanded", String(open));
  if (open) setTimeout(() => $("#assistantInput")?.focus(), 180);
}

function showCaseDOM(id, { instant = false } = {}) {
  const idx = appState.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    hideCaseDOM({ instant: true });
    return;
  }
  const p = appState.projects[idx];
  const next = appState.projects[(idx + 1) % appState.projects.length];
  const drawer = $("#caseDrawer");
  const content = $("#caseContent");
  if (!drawer || !content) return;

  const logoSrc = getRepoLogo(p.repoName);
  const langEntries = Object.entries(p.languages || {}).sort((a, b) => b[1] - a[1]);
  const langTotal = langEntries.reduce((s, [, b]) => s + b, 0);
  const langSummary = langEntries.length
    ? langEntries
        .slice(0, 4)
        .map(([l, b]) => `${l} ${formatBytesPct(b, langTotal)}`)
        .join(" / ")
    : p.category;

  const mediaBlock = p.image
    ? `<div class="case-hero-media"><img src="${p.image}" alt="${p.imageAlt || p.title}" /></div>`
    : `<div class="case-hero-media"><div class="work-poster-fallback"><span class="mono" style="color:var(--emerald)">${p.index}</span><span class="poster-title">${p.title}</span></div></div>`;

  playWipe(() => {
    currentCaseId = p.id;
    document.title = `${p.title} — Syed Mansoor Akhter`;
    content.innerHTML = `
      <div class="case-title-row">
        <div class="case-title-left">
          <div class="case-logo-badge"><img src="${logoSrc}" alt="${p.title} logo" /></div>
          <h2 class="case-title">${p.title}</h2>
        </div>
        <span class="case-index">${p.index}</span>
      </div>
      <div class="case-meta-bar">
        <span>${p.year} · ${p.version} · ★ ${p.stars}</span>
        <span>${langSummary}</span>
      </div>
      <p class="case-intro">${p.summary}</p>
      ${mediaBlock}
      <div class="case-detail-grid">
        <div class="case-detail-label">( Concept )</div>
        <div>
          <p class="case-intro" style="margin-bottom:0">${p.concept}</p>
          <div class="case-links-row">
            ${(p.links || [])
              .map(
                (l, i) => `
              <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="pill-btn ${i === 0 ? "pill-btn--solid" : "pill-btn--outline-light"}">
                <span>${l.label}</span>
                <span class="pill-arrow">${ARROW_SVG}</span>
              </a>`
              )
              .join("")}
          </div>
        </div>
      </div>
      <div class="case-detail-grid">
        <div class="case-detail-label">( Engineering Highlights )</div>
        <ul class="case-highlights">
          ${(p.highlights || [])
            .map((h) => `<li><strong>${h.label}</strong>${h.text}</li>`)
            .join("")}
        </ul>
      </div>
      ${
        (p.updates || []).length
          ? `<div class="case-detail-grid">
              <div class="case-detail-label">( Update Log )</div>
              <ul class="case-log-list">
                ${p.updates
                  .map(
                    (u) => `
                  <li class="case-log-item">
                    <div class="case-log-main">
                      <span class="case-log-title">${u.title}</span>
                      ${u.note ? `<span class="case-log-note">${u.note}</span>` : ""}
                    </div>
                    <div class="case-log-meta">
                      <span>${u.tag}</span>
                      <span>${u.date}</span>
                      <a href="${u.url}" target="_blank" rel="noopener noreferrer">↗</a>
                    </div>
                  </li>`
                  )
                  .join("")}
              </ul>
            </div>`
          : ""
      }
      <div class="case-next-band">
        <div>
          <div class="case-detail-label" style="margin-bottom:0.5rem">( Next project )</div>
          <button type="button" class="case-next-btn" id="caseNextBtn">${next.title} <span style="color:var(--emerald-deep)">${next.index}</span></button>
        </div>
        <button type="button" class="case-close-btn" id="caseBackWorks">All Works</button>
      </div>
    `;

    drawer.scrollTop = 0;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    syncBodyLock();

    $("#caseNextBtn", content)?.addEventListener("click", () => navigateToCase(next.id));
    $("#caseBackWorks", content)?.addEventListener("click", () => navigateToHash("#works"));
  }, instant);
}

function hideCaseDOM({ instant = false } = {}) {
  const drawer = $("#caseDrawer");
  if (!drawer || (!currentCaseId && !drawer.classList.contains("is-open"))) return;

  playWipe(() => {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    currentCaseId = null;
    document.title = BASE_TITLE;
    syncBodyLock();
  }, instant);
}

function navigateToHash(hash, { replace = false } = {}) {
  if (replace) {
    history.replaceState({ hash }, "", hash || window.location.pathname);
  } else if (window.location.hash !== hash) {
    history.pushState({ hash }, "", hash || window.location.pathname);
  }
  syncRouteFromLocation({ instant: false });
}

function navigateToCase(id) {
  navigateToHash(`#case/${id}`);
}

function closeCurrentOverlayToWorks() {
  if (history.state && String(window.location.hash).startsWith("#case/")) {
    history.back();
  } else {
    navigateToHash("#works", { replace: true });
  }
}

function closeOverlayViaHistory(targetHash, fallbackHash = "") {
  if (history.state && window.location.hash === targetHash) {
    history.back();
  } else {
    navigateToHash(fallbackHash, { replace: true });
  }
}

function scrollToSection(id, instant = false) {
  if (!id || id === "hero") {
    window.scrollTo({ top: 0, behavior: instant ? "auto" : "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: instant ? "auto" : "smooth", block: "start" });
  }
}

function syncRouteFromLocation({ instant = false } = {}) {
  const raw = window.location.hash || "";

  if (raw.startsWith("#case/")) {
    const id = decodeURIComponent(raw.slice("#case/".length));
    setMenuDOM(false);
    setContactDOM(false);
    setAssistantDOM(false);
    if (currentCaseId !== id) {
      showCaseDOM(id, { instant });
    }
    return;
  }

  if (raw === "#contact") {
    hideCaseDOM({ instant: true });
    setMenuDOM(false);
    setAssistantDOM(false);
    setContactDOM(true);
    return;
  }

  if (raw === "#menu") {
    hideCaseDOM({ instant: true });
    setContactDOM(false);
    setAssistantDOM(false);
    setMenuDOM(true);
    return;
  }

  if (raw === "#ask") {
    hideCaseDOM({ instant: true });
    setMenuDOM(false);
    setContactDOM(false);
    setAssistantDOM(true);
    return;
  }

  // Standard section or root URL — ALWAYS close open overlays & sync scroll!
  setMenuDOM(false);
  setContactDOM(false);
  setAssistantDOM(false);
  hideCaseDOM({ instant });

  const sectionId = raw.replace(/^#/, "");
  if (sectionId) {
    // Allow unlock frame before scrolling to target section
    requestAnimationFrame(() => scrollToSection(sectionId, instant));
  } else if (!instant) {
    requestAnimationFrame(() => scrollToSection("hero", false));
  }
}

function initRouter() {
  // Handle every internal hash link cleanly through history state
  document.addEventListener("click", (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    if (anchor.dataset.openContact !== undefined || anchor.dataset.openAsk !== undefined) return;
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    const fromMenu = Boolean(anchor.closest("#menuOverlay"));
    navigateToHash(href, { replace: fromMenu && window.location.hash === "#menu" });
  });

  window.addEventListener("popstate", () => syncRouteFromLocation({ instant: false }));
  window.addEventListener("hashchange", () => syncRouteFromLocation({ instant: false }));
}

/* --------------------------------------------------------------------------
   5. Fullscreen Menu Drawer & Contact / Mail Modal
   -------------------------------------------------------------------------- */
function initMenu() {
  const trigger = $("#menuTrigger");
  if (!trigger) return;

  trigger.addEventListener("click", () => {
    const isOpen = $("#menuOverlay")?.classList.contains("is-open");
    if (isOpen) {
      closeOverlayViaHistory("#menu", "");
    } else {
      navigateToHash("#menu");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if ($("#contactModal")?.classList.contains("is-open")) {
      closeOverlayViaHistory("#contact", "#footer");
    } else if ($("#menuOverlay")?.classList.contains("is-open")) {
      closeOverlayViaHistory("#menu", "");
    } else if (currentCaseId) {
      closeCurrentOverlayToWorks();
    } else if ($("#assistantWrap")?.classList.contains("is-open")) {
      closeOverlayViaHistory("#ask", "");
    }
  });
}

function initContact() {
  const modal = $("#contactModal");
  const closeBtn = $("#contactCloseBtn");
  const form = $("#contactForm");
  const statusEl = $("#contactStatus");
  const copyDraftBtn = $("#copyDraftBtn");

  $$("[data-open-contact]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      navigateToHash("#contact");
    });
  });

  closeBtn?.addEventListener("click", () => closeOverlayViaHistory("#contact", "#footer"));

  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeOverlayViaHistory("#contact", "#footer");
  });

  // One-click Copy Email buttons everywhere
  $$("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const ok = await copyTextSafe(PROFILE.email);
      const original = btn.dataset.origLabel || btn.textContent.trim();
      btn.dataset.origLabel = original;
      btn.textContent = ok ? "Copied ✓" : PROFILE.email;
      btn.classList.add("is-copied");
      if (statusEl) statusEl.textContent = ok ? `Copied ${PROFILE.email} to clipboard.` : `Copy failed — email: ${PROFILE.email}`;
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("is-copied");
      }, 2000);
    });
  });

  function buildDraft() {
    const name = ($("#contactName")?.value || "").trim();
    const subject = ($("#contactSubject")?.value || "Portfolio Inquiry").trim();
    const msg = ($("#contactMessage")?.value || "").trim();
    const bodyLines = [];
    if (name) bodyLines.push(`Hi Mansoor,\n\nI'm ${name}.`);
    else bodyLines.push("Hi Mansoor,");
    if (msg) bodyLines.push(`\n${msg}`);
    return { subject, body: bodyLines.join("\n") };
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const { subject, body } = buildDraft();
    const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (statusEl) {
      statusEl.textContent = `Opening mail app for ${PROFILE.email}... (Use "Copy" if no mail client is set up.)`;
    }
    window.location.href = mailto;
  });

  copyDraftBtn?.addEventListener("click", async () => {
    const { subject, body } = buildDraft();
    const formatted = `To: ${PROFILE.email}\nSubject: ${subject}\n\n${body}`;
    const ok = await copyTextSafe(formatted);
    if (statusEl) {
      statusEl.textContent = ok
        ? "Message draft copied! Paste it into Gmail, Outlook, or any email app."
        : `Could not access clipboard. Email: ${PROFILE.email}`;
    }
  });
}

/* --------------------------------------------------------------------------
   6. Scroll Reveals, Smooth Parallax, Pinned Stage & Progress Bar
   -------------------------------------------------------------------------- */
let revealObserver = null;

function observeReveals(root = document) {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            if (entry.target.classList.contains("scramble-trigger")) {
              triggerScramble(entry.target);
            }
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -5% 0px" }
    );
  }
  $$(".reveal-fade, .reveal-group, .work-card, .footer-wordmark-mask, .scramble-trigger", root).forEach((el) => {
    revealObserver.observe(el);
  });
}

function initScrollEffects() {
  const progressBar = $("#scrollProgress");
  const hero = $("#hero");
  const stage = $("#stage");
  const stageFrame = $("#stageFrame");
  const glitchBg = $("#glitchBg");
  const floatLetters = $$(".float-letter");

  let smoothScroll = window.scrollY;
  let currentStageScale = 1.2;

  function tick() {
    requestAnimationFrame(tick);
    const targetScroll = window.scrollY;
    smoothScroll += (targetScroll - smoothScroll) * 0.1;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, smoothScroll / maxScroll))})`;
    }

    if (hero && heroController) {
      const h = Math.max(1, hero.offsetHeight);
      heroController.setScrollProgress(Math.min(1, Math.max(0, smoothScroll / h)));
    }

    if (stage && stageFrame) {
      const r = stage.getBoundingClientRect();
      const span = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      const targetScale = 1.2 - p * 0.24;
      currentStageScale += (targetScale - currentStageScale) * 0.12;
      stageFrame.style.transform = `scale(${currentStageScale.toFixed(4)})`;
    }

    $$("[data-parallax-frame]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -120 || r.top > window.innerHeight + 120) return;
      const speed = parseFloat(el.dataset.parallaxFrame || "0.06");
      const offset = (r.top + r.height * 0.5 - window.innerHeight * 0.5) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });

    if (glitchBg) {
      const r = glitchBg.parentElement.getBoundingClientRect();
      if (r.bottom > -100 && r.top < window.innerHeight + 100) {
        const y = (r.top - window.innerHeight * 0.5) * -0.09;
        glitchBg.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
    }

    floatLetters.forEach((ltr, i) => {
      const r = ltr.closest(".collage-zone")?.getBoundingClientRect();
      if (!r || r.bottom < -100 || r.top > window.innerHeight + 100) return;
      const dir = i % 2 === 0 ? 1 : -1;
      const shift = (r.top - window.innerHeight * 0.4) * (0.04 + i * 0.014) * dir;
      ltr.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) rotate(${(dir * 6 + shift * 0.04).toFixed(1)}deg)`;
    });
  }

  requestAnimationFrame(tick);
}

/* --------------------------------------------------------------------------
   7. Character Scrambler (Glitch Identity Band)
   -------------------------------------------------------------------------- */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/=+*";

function triggerScramble(el) {
  if (el.dataset.scrambling === "1") return;
  const finalText = el.dataset.text || el.textContent.trim();
  el.dataset.scrambling = "1";
  let iter = 0;
  const timer = setInterval(() => {
    el.textContent = finalText
      .split("")
      .map((ch, idx) => {
        if (ch === " ") return " ";
        if (idx < iter) return finalText[idx];
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      })
      .join("");
    iter += 0.85;
    if (iter >= finalText.length + 1) {
      el.textContent = finalText;
      el.dataset.scrambling = "0";
      clearInterval(timer);
    }
  }, 24);
}

/* --------------------------------------------------------------------------
   8. Stage Reel Rotation + Synthesized Ambient Emerald Pad
   -------------------------------------------------------------------------- */
function initStageReel() {
  const kicker = $("#reelKicker");
  const word = $("#reelWord");
  const sub = $("#reelSub");
  if (!kicker || !word || !sub) return;

  let idx = 0;
  setInterval(() => {
    idx = (idx + 1) % REEL_SLIDES.length;
    word.style.opacity = "0";
    word.style.transform = "translate3d(0, 14px, 0)";
    setTimeout(() => {
      const s = REEL_SLIDES[idx];
      kicker.textContent = s.kicker;
      word.textContent = s.word;
      sub.textContent = s.sub;
      word.style.opacity = "1";
      word.style.transform = "translate3d(0, 0, 0)";
    }, 320);
  }, 3400);
}

function initAmbientAudio() {
  const btn = $("#ambientBtn");
  const lbl = $("#ambientLabel");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC();
        audioGain = audioCtx.createGain();
        audioGain.gain.value = 0;

        const filter = audioCtx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 420;
        filter.connect(audioGain);
        audioGain.connect(audioCtx.destination);

        [73.42, 110.0, 185.0, 329.63].forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          osc.type = i % 2 === 0 ? "sine" : "triangle";
          osc.frequency.value = freq;
          osc.detune.value = (i - 1.5) * 4;
          const g = audioCtx.createGain();
          g.gain.value = i === 0 ? 0.14 : 0.05;
          osc.connect(g);
          g.connect(filter);
          osc.start();
        });
      }

      if (audioCtx.state === "suspended") await audioCtx.resume();
      audioOn = !audioOn;
      audioGain.gain.cancelScheduledValues(audioCtx.currentTime);
      audioGain.gain.setTargetAtTime(audioOn ? 0.45 : 0, audioCtx.currentTime, 0.35);
      btn.classList.toggle("is-on", audioOn);
      btn.setAttribute("aria-pressed", String(audioOn));
      if (lbl) lbl.textContent = audioOn ? "AMBIENT ON" : "AMBIENT OFF";
    } catch {
      /* ignore blocked autoplay */
    }
  });
}

/* --------------------------------------------------------------------------
   9. Sticky Magnetic Cursor (Desktop Fine Pointers >= 981px ONLY)
      Locks smoothly onto buttons/links/pills with subtle magnetic pull;
      morphs into an action pill over [data-cursor] large media surfaces.
   -------------------------------------------------------------------------- */
function initCursor() {
  const desktopMQ = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 981px)");
  if (!desktopMQ.matches) return;
  const cursor = $("#customCursor");
  const dot = cursor?.querySelector(".cursor-dot");
  const label = $("#cursorLabel");
  if (!cursor || !dot || !label) return;

  const STICKY_SELECTOR = "a, button, .filter-pill, .pill-btn, .polarity-switch, .nav-logo, .menu-trigger, .assistant-launcher";
  let mx = -120;
  let my = -120;
  let tx = -120;
  let ty = -120;
  let cx = -120;
  let cy = -120;
  let activeSticky = null;

  function releaseSticky() {
    if (activeSticky) {
      activeSticky.style.transform = "";
      activeSticky.classList.remove("is-magnetic");
      activeSticky = null;
    }
    dot.style.width = "";
    dot.style.height = "";
    dot.style.borderRadius = "";
    cursor.classList.remove("is-sticky");
  }

  function updateTargetFromPointer(target) {
    if (!desktopMQ.matches) {
      cursor.classList.remove("is-visible");
      releaseSticky();
      return;
    }

    const pillTarget = target?.closest?.("[data-cursor]");
    const stickyCandidate = target?.closest?.(STICKY_SELECTOR);

    if (pillTarget && !stickyCandidate?.classList.contains("lab-mode-btn")) {
      releaseSticky();
      label.textContent = pillTarget.dataset.cursor;
      cursor.classList.add("is-pill");
      tx = mx;
      ty = my;
      return;
    }

    cursor.classList.remove("is-pill");

    // Do not wrap full-width rows or huge cards as sticky outline
    if (stickyCandidate) {
      const rect = stickyCandidate.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.width <= 360 && rect.height <= 104) {
        if (activeSticky !== stickyCandidate) {
          releaseSticky();
          activeSticky = stickyCandidate;
          activeSticky.classList.add("is-magnetic");
        }
        const pad = 18;
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.5;
        const dx = (mx - centerX) * 0.2;
        const dy = (my - centerY) * 0.26;
        const pullX = Math.max(-8, Math.min(8, dx));
        const pullY = Math.max(-7, Math.min(7, dy));
        activeSticky.style.transform = `translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 0)`;

        const br = parseFloat(getComputedStyle(stickyCandidate).borderRadius) || 12;
        tx = centerX + pullX * 0.72;
        ty = centerY + pullY * 0.72;
        dot.style.width = `${Math.ceil(rect.width + pad)}px`;
        dot.style.height = `${Math.ceil(rect.height + pad)}px`;
        dot.style.borderRadius = `${Math.min(br + 7, 999)}px`;
        cursor.classList.add("is-sticky");
        return;
      }
    }

    releaseSticky();
    tx = mx;
    ty = my;
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      cursor.classList.add("is-visible");
      updateTargetFromPointer(e.target);
    },
    { passive: true }
  );

  window.addEventListener("scroll", () => releaseSticky(), { passive: true });
  document.addEventListener("pointerleave", () => {
    releaseSticky();
    cursor.classList.remove("is-visible");
  });

  function loop() {
    const ease = activeSticky ? 0.24 : 0.18;
    cx += (tx - cx) * ease;
    cy += (ty - cy) * ease;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    requestAnimationFrame(loop);
  }
  loop();
}

/* --------------------------------------------------------------------------
   10. "Ask Mansoor" Interactive Local Concierge Drawer
   -------------------------------------------------------------------------- */
function answerQuestion(q) {
  const s = q.toLowerCase();
  if (s.includes("shot") || s.includes("snip") || s.includes("screen") || s.includes("record") || s.includes("dxgi")) {
    return `ShotSense (v1.0.7) is Mansoor's newest flagship project—a Liquid Glass Windows 10/11 screenshot, HDR-to-sRGB LUT, OCR, redaction, and 60 fps screen recording toolkit built in C# / .NET 8, DXGI 1.2 D3D11, and HLSL shaders. It shipped 8 releases on 27 Dec 2026 (v1.0.0 → v1.0.7).`;
  }
  if (s.includes("portfolio") || s.includes("website") || s.includes("this site") || s.includes("shader")) {
    return `This portfolio (github.com/Mansoor9635/mansoor-portfolio) is built with zero-build HTML, CSS, and ES Modules—featuring a custom GLSL emerald fluid hero shader, Three.js 3D Lab & sculptural collage, live GitHub sync, SPA Back/Forward routing, and an optional Web Audio ambient pad.`;
  }
  if (s.includes("prism") || s.includes("pdf") || s.includes("ocr")) {
    return `PrismPDF Studio (v1.2.1 Android / v1.2.0 Windows) is Mansoor's 100% offline 43-tool PDF suite. It pairs PySide6 + PyMuPDF + RapidOCR on Windows with Kotlin, Jetpack Compose, Haze 2.3.0 Liquid Glass, PdfBox-Android, and bundled ML Kit OCR on Android.`;
  }
  if (s.includes("tube") || s.includes("media") || s.includes("ffmpeg") || s.includes("yt")) {
    return `TubeForge Studio (v3.2.1) is a local-first YouTube & Instagram downloader and converter supporting 13 formats. Powered by FastAPI, yt-dlp, FFmpeg 7.1.1, Edge WebView2 on Windows, Jetpack Compose on Android, PWA, and Docker / Railway.`;
  }
  if (s.includes("stack") || s.includes("tech") || s.includes("language") || s.includes("tool")) {
    return `Core stack: Prompt Engineering & AI workflows, Kotlin, Jetpack Compose, Python (FastAPI, PySide6, PyMuPDF), JavaScript, Node.js, Express.js, C, HTML/CSS, Figma for UI/UX, Inno Setup & PowerShell, and Docker for DevOps delivery.`;
  }
  if (s.includes("contact") || s.includes("email") || s.includes("mail") || s.includes("hire") || s.includes("reach")) {
    return `You can reach Syed Mansoor Akhter directly at ${PROFILE.email}, on Instagram (@mansoor_9637), on LinkedIn (linkedin.com/in/syedmansoorakhter), or via @${PROFILE.username} on GitHub. Click "Email Me @" in the footer to copy or compose a message.`;
  }
  if (s.includes("education") || s.includes("college") || s.includes("who") || s.includes("about") || s.includes("prompt") || s.includes("year")) {
    return `Syed Mansoor Akhter is a 4th-year B.Tech CSE student at Academy of Technology, Adisaptagram, Kolkata (based in Burdwan), working as a Prompt Engineer and UI/UX Designer & Engineer associated with Tamizhan Skills.`;
  }
  if (s.includes("glass") || s.includes("haze")) {
    return `The Tiered Liquid Glass engine inside PrismPDF Android uses Haze 2.3.0 and switches dynamically between FULL_GLASS (API 33+, ≥4.5 GB RAM), FROSTED_BLUR (mid-range), and SOLID_FAST (low-RAM / Battery Saver) so motion stays jank-free.`;
  }
  return `Currently syncing ${appState.stats.publicRepos} public repos, ${appState.stats.totalStars} stars, and ${appState.stats.shippedReleases} recent releases from @Mansoor9635. Try asking about PrismPDF Studio, TubeForge Studio, prompt engineering, his tech stack, or contact details.`;
}

function initAssistant() {
  const launcher = $("#assistantLauncher");
  const closeBtn = $("#assistantClose");
  const form = $("#assistantForm");
  const input = $("#assistantInput");
  const msgs = $("#assistantMessages");
  if (!launcher || !form || !input || !msgs) return;

  function addBubble(text, who) {
    const div = document.createElement("div");
    div.className = `chat-bubble chat-bubble--${who}`;
    div.textContent = text;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function submitText(text) {
    const clean = text.trim();
    if (!clean) return;
    addBubble(clean, "user");
    input.value = "";
    setTimeout(() => addBubble(answerQuestion(clean), "bot"), 220);
  }

  launcher.addEventListener("click", () => navigateToHash("#ask"));
  closeBtn?.addEventListener("click", () => closeOverlayViaHistory("#ask", ""));
  $$("[data-open-ask]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigateToHash("#ask");
    });
  });

  $$(".chat-chip").forEach((chip) => {
    chip.addEventListener("click", () => submitText(chip.textContent));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submitText(input.value);
  });
}

/* --------------------------------------------------------------------------
   11. Boot Everything Cleanly
   -------------------------------------------------------------------------- */
function boot() {
  renderWorks();
  renderTelemetry();
  renderReleases();
  renderFaqs();
  initFilters();
  initRouter();
  initMenu();
  initContact();
  initTheme();
  initStageReel();
  initAmbientAudio();
  initCursor();
  initAssistant();
  observeReveals();

  $("#caseCloseBtn")?.addEventListener("click", closeCurrentOverlayToWorks);

  heroController = initHeroShader($("#heroCanvas"), $("#heroFallbackSvg"), $("#hero"));
  initScrollEffects();

  const start3D = () => {
    initLabScene($("#labCanvas"), $("#labViewport")).then((ctrl) => {
      labController = ctrl;
      $$("[data-lab-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          $$("[data-lab-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
          labController?.setMode(btn.dataset.labMode);
        });
      });
    });
    initCollageScene($("#collageCanvas"), $("#collageZone"));
  };

  if ("requestIdleCallback" in window) {
    requestIdleCallback(start3D, { timeout: 600 });
  } else {
    setTimeout(start3D, 150);
  }

  const glitchTrig = $(".scramble-trigger");
  glitchTrig?.addEventListener("pointerenter", () => triggerScramble(glitchTrig));

  // Hydrate initial URL route (supports direct #case/..., #contact, #works, etc.)
  syncRouteFromLocation({ instant: true });

  // Silently sync live GitHub stats/repos/releases
  syncLiveGitHub((fresh) => {
    appState = fresh;
    renderWorks();
    renderTelemetry();
    renderReleases();
    if (currentCaseId) showCaseDOM(currentCaseId, { instant: true });
  });

  runPreloader();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
