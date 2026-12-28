/* ==========================================================================
   LIVE GITHUB SYNC — Instant snapshot boot + silent 30-min cached refresh
   Merges repos, stars, languages, releases & commit logs across ALL repos.
   ========================================================================== */

import { PROFILE, FEATURED_PROJECTS } from "./data.js?v=1.2.0";

const CACHE_KEY = "mansoor9635_gh_cache_v3";
const CACHE_TTL_MS = 30 * 60 * 1000;
const API_BASE = "https://api.github.com";

function formatShortDate(iso) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function summarizeMarkdownLine(body) {
  if (!body) return "";
  const lines = String(body).replace(/\r/g, "").split("\n");
  for (const raw of lines) {
    const line = raw.replace(/^[#*>\-\s`]+/, "").replace(/\*+/g, "").replace(/`/g, "").trim();
    if (!line || line.length < 18) continue;
    if (/^download/i.test(line) || /^sha-256/i.test(line) || /^what'?s/i.test(line) || /^highlights/i.test(line)) continue;
    return line.length > 130 ? `${line.slice(0, 127).trim()}...` : line;
  }
  return "";
}

function buildAllLogs(projects) {
  const logs = [];
  for (const p of projects) {
    for (const u of p.updates || []) {
      logs.push({
        repo: p.repoName,
        projectTitle: p.title,
        logo: p.logo,
        tag: u.tag,
        title: u.title,
        note: u.note || "",
        date: u.date || "",
        ts: u.ts || Date.parse(u.date || 0) || 0,
        type: u.type || "release",
        url: u.url || p.url,
      });
    }
  }
  logs.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return logs;
}

export function getInitialSnapshot() {
  const projects = FEATURED_PROJECTS.map((p) => ({
    ...p,
    languages: { ...p.languages },
    updates: (p.updates || []).map((u) => ({ ...u, ts: Date.parse(u.date || 0) || 0 })),
  }));
  const allLogs = buildAllLogs(projects);
  const totalStars = projects.reduce((sum, p) => sum + (p.stars || 0), 0);
  const releaseCount = allLogs.filter((l) => l.type === "release").length;

  return {
    source: "snapshot",
    profile: { ...PROFILE },
    projects,
    updateLogs: allLogs,
    stats: {
      publicRepos: PROFILE.publicRepos,
      totalStars,
      shippedReleases: releaseCount,
    },
    languageTotals: aggregateLanguages(projects),
  };
}

export function aggregateLanguages(projects) {
  const seenRepos = new Set();
  const totals = {};
  for (const proj of projects) {
    if (seenRepos.has(proj.repoName)) continue;
    seenRepos.add(proj.repoName);
    for (const [lang, bytes] of Object.entries(proj.languages || {})) {
      if (!bytes) continue;
      totals[lang] = (totals[lang] || 0) + Number(bytes);
    }
  }
  return totals;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    /* ignore storage quota issues */
  }
}

async function fetchJson(url, signal) {
  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function syncLiveGitHub(onUpdate) {
  const cached = readCache();
  if (cached) {
    onUpdate({ ...cached, source: "live-cache" });
    return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const [user, repos] = await Promise.all([
      fetchJson(`${API_BASE}/users/${PROFILE.username}`, controller.signal),
      fetchJson(`${API_BASE}/users/${PROFILE.username}/repos?per_page=100&sort=updated`, controller.signal),
    ]);

    if (!Array.isArray(repos)) throw new Error("Invalid repos payload");

    const repoMap = new Map(repos.map((r) => [r.name, r]));
    const activeRepos = repos.filter((r) => !r.fork).slice(0, 10);

    const metaResults = await Promise.allSettled(
      activeRepos.map(async (r) => {
        const [langs, rels, commits] = await Promise.all([
          fetchJson(`${API_BASE}/repos/${r.full_name}/languages`, controller.signal).catch(() => ({})),
          fetchJson(`${API_BASE}/repos/${r.full_name}/releases?per_page=8`, controller.signal).catch(() => []),
          fetchJson(`${API_BASE}/repos/${r.full_name}/commits?per_page=4`, controller.signal).catch(() => []),
        ]);
        return { name: r.name, langs, rels, commits };
      })
    );

    const langMap = new Map();
    const relMap = new Map();
    const commitMap = new Map();

    for (const res of metaResults) {
      if (res.status !== "fulfilled") continue;
      const { name, langs, rels, commits } = res.value;
      if (langs && typeof langs === "object") langMap.set(name, langs);
      if (Array.isArray(rels)) {
        relMap.set(
          name,
          rels.map((rel) => {
            const iso = rel.published_at || rel.created_at || "";
            return {
              tag: rel.tag_name,
              title: (rel.name || `${name} ${rel.tag_name}`).replace(/^[^—]+—\s*/, "").trim() || rel.tag_name,
              note: summarizeMarkdownLine(rel.body),
              date: formatShortDate(iso),
              ts: Date.parse(iso) || 0,
              type: "release",
              url: rel.html_url,
            };
          })
        );
      }
      if (Array.isArray(commits)) {
        commitMap.set(
          name,
          commits.map((c) => {
            const iso = c.commit?.author?.date || "";
            const msg = String(c.commit?.message || "").split(/\r?\n/)[0].trim();
            return {
              tag: String(c.sha || "").slice(0, 7),
              title: msg || "Repository update",
              note: "Latest commit on main branch.",
              date: formatShortDate(iso),
              ts: Date.parse(iso) || 0,
              type: "commit",
              url: c.html_url,
            };
          })
        );
      }
    }

    const mergedProjects = FEATURED_PROJECTS.map((item) => {
      const live = repoMap.get(item.repoName);
      if (!live) return { ...item, updates: (item.updates || []).map((u) => ({ ...u, ts: Date.parse(u.date || 0) || 0 })) };

      const liveLangs = langMap.get(item.repoName);
      const liveRels = relMap.get(item.repoName) || [];
      const liveCommits = commitMap.get(item.repoName) || [];

      // Prefer live releases when present; add top commit only when repo has no releases or newer commit
      let updates = [];
      if (liveRels.length) {
        updates = [...liveRels];
        const newestRelTs = liveRels[0]?.ts || 0;
        const newerCommits = liveCommits.filter((c) => c.ts > newestRelTs + 3600 * 1000 && !/^docs:/i.test(c.title));
        updates = [...newerCommits.slice(0, 2), ...updates];
      } else if (liveCommits.length) {
        updates = liveCommits.slice(0, 3);
      } else {
        updates = (item.updates || []).map((u) => ({ ...u, ts: Date.parse(u.date || 0) || 0 }));
      }

      const topVer = liveRels[0]?.tag || item.version;
      return {
        ...item,
        stars: live.stargazers_count ?? item.stars,
        forks: live.forks_count ?? item.forks,
        version: topVer,
        updatedAt: formatShortDate(live.pushed_at || live.updated_at) || item.updatedAt,
        releaseUrl: liveRels[0]?.url || item.releaseUrl,
        languages: liveLangs && Object.keys(liveLangs).length ? liveLangs : { ...item.languages },
        updates,
      };
    });

    // Automatically append any newly published public repos
    const knownNames = new Set(FEATURED_PROJECTS.map((p) => p.repoName));
    let extraIdx = mergedProjects.length + 1;
    for (const r of repos) {
      if (knownNames.has(r.name) || r.fork) continue;
      const liveLangs = langMap.get(r.name) || (r.language ? { [r.language]: 1 } : {});
      const liveRels = relMap.get(r.name) || [];
      const liveCommits = commitMap.get(r.name) || [];
      const updates = liveRels.length ? liveRels : liveCommits.slice(0, 3);

      mergedProjects.push({
        id: `gh-${r.name.toLowerCase()}`,
        repoName: r.name,
        index: String(extraIdx).padStart(2, "0"),
        title: r.name.replace(/[-_]+/g, " "),
        tagline: r.description || "Open-source project on GitHub.",
        platform: r.language || "GitHub",
        filterTags: ["all", "web"],
        tags: [r.language || "Code", "GitHub"],
        year: `©${new Date(r.pushed_at || r.created_at).getFullYear()}`,
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        version: liveRels[0]?.tag || "Live",
        updatedAt: formatShortDate(r.pushed_at || r.updated_at),
        logo: "./assets/logos/mansoor-logo.svg",
        image: null,
        imageAlt: `${r.name} poster`,
        url: r.html_url,
        releaseUrl: liveRels[0]?.url || r.html_url,
        summary: r.description || "Live repository fetched directly from @Mansoor9635 on GitHub.",
        concept: "Automatically surfaced via the portfolio's live GitHub REST API sync.",
        highlights: [
          { label: "Language", text: r.language || "Mixed" },
          { label: "Community", text: `${r.stargazers_count || 0} stars · ${r.forks_count || 0} forks` },
          { label: "Last Updated", text: formatShortDate(r.pushed_at || r.updated_at) },
        ],
        languages: liveLangs,
        updates,
        links: [
          { label: "View Repository", url: r.html_url },
          ...(r.homepage ? [{ label: "Live Demo", url: r.homepage }] : []),
        ],
      });
      extraIdx += 1;
    }

    const updateLogs = buildAllLogs(mergedProjects);
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const shippedReleases = updateLogs.filter((l) => l.type === "release").length;

    const payload = {
      source: "live",
      profile: {
        ...PROFILE,
        publicRepos: user.public_repos ?? repos.length,
        followers: user.followers ?? PROFILE.followers,
        following: user.following ?? PROFILE.following,
        avatar: user.avatar_url || PROFILE.avatar,
      },
      projects: mergedProjects,
      updateLogs,
      stats: {
        publicRepos: user.public_repos ?? repos.length,
        totalStars,
        shippedReleases,
      },
      languageTotals: aggregateLanguages(mergedProjects),
    };

    writeCache(payload);
    onUpdate(payload);
    return payload;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
