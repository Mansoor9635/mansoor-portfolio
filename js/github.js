/* ==========================================================================
   LIVE GITHUB SYNC — Instant snapshot boot + silent 30-min cached refresh
   Automatically merges live stars, languages, releases & any new public repos
   ========================================================================== */

import { PROFILE, FEATURED_PROJECTS, RELEASES_SNAPSHOT } from "./data.js?v=1.1.0";

const CACHE_KEY = "mansoor9635_gh_cache_v2";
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

export function getInitialSnapshot() {
  const totalStars = FEATURED_PROJECTS
    .filter((p) => !p.id.startsWith("haze-"))
    .reduce((sum, p) => sum + (p.stars || 0), 0);

  return {
    source: "snapshot",
    profile: { ...PROFILE },
    projects: FEATURED_PROJECTS.map((p) => ({ ...p, languages: { ...p.languages } })),
    releases: RELEASES_SNAPSHOT.map((r) => ({ ...r })),
    stats: {
      publicRepos: PROFILE.publicRepos,
      totalStars,
      shippedReleases: RELEASES_SNAPSHOT.length,
    },
    languageTotals: aggregateLanguages(FEATURED_PROJECTS),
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
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const [user, repos] = await Promise.all([
      fetchJson(`${API_BASE}/users/${PROFILE.username}`, controller.signal),
      fetchJson(`${API_BASE}/users/${PROFILE.username}/repos?per_page=100&sort=updated`, controller.signal),
    ]);

    if (!Array.isArray(repos)) throw new Error("Invalid repos payload");

    const repoMap = new Map(repos.map((r) => [r.name, r]));

    // Fetch languages & releases for non-profile repos in parallel
    const activeRepos = repos.filter((r) => r.name !== PROFILE.username && !r.fork).slice(0, 8);
    const metaResults = await Promise.allSettled(
      activeRepos.map(async (r) => {
        const [langs, rels] = await Promise.all([
          fetchJson(`${API_BASE}/repos/${r.full_name}/languages`, controller.signal).catch(() => ({})),
          fetchJson(`${API_BASE}/repos/${r.full_name}/releases?per_page=4`, controller.signal).catch(() => []),
        ]);
        return { name: r.name, langs, rels };
      })
    );

    const langMap = new Map();
    const liveReleases = [];

    for (const res of metaResults) {
      if (res.status !== "fulfilled") continue;
      const { name, langs, rels } = res.value;
      if (langs && typeof langs === "object") langMap.set(name, langs);
      if (Array.isArray(rels)) {
        for (const rel of rels) {
          liveReleases.push({
            name: rel.name || `${name} ${rel.tag_name}`,
            tag: rel.tag_name,
            date: formatShortDate(rel.published_at || rel.created_at),
            publishedTs: Date.parse(rel.published_at || rel.created_at || 0) || 0,
            repo: name,
            url: rel.html_url,
          });
        }
      }
    }

    // Merge curated featured cards with live stats
    const mergedProjects = FEATURED_PROJECTS.map((item) => {
      const live = repoMap.get(item.repoName);
      if (!live) return { ...item };
      const liveLangs = langMap.get(item.repoName);
      const repoRels = liveReleases.filter((r) => r.repo === item.repoName);
      return {
        ...item,
        stars: live.stargazers_count ?? item.stars,
        forks: live.forks_count ?? item.forks,
        version: item.id === "haze-glass-engine" ? item.version : repoRels[0]?.tag || item.version,
        releaseUrl: repoRels[0]?.url || item.releaseUrl,
        languages: liveLangs && Object.keys(liveLangs).length ? liveLangs : { ...item.languages },
      };
    });

    // Append any newly published public repos automatically
    const knownNames = new Set(FEATURED_PROJECTS.map((p) => p.repoName));
    let extraIdx = 4;
    for (const r of repos) {
      if (knownNames.has(r.name) || r.fork) continue;
      const liveLangs = langMap.get(r.name) || (r.language ? { [r.language]: 1 } : {});
      const topLang = (r.language || "").toLowerCase();
      mergedProjects.push({
        id: `gh-${r.name}`,
        repoName: r.name,
        index: `W'0${extraIdx}`,
        slot: "extra",
        title: r.name.replace(/[-_]+/g, " "),
        tagline: r.description || "Open-source project from GitHub.",
        category: `${r.language || "Code"} · GitHub Repository`,
        filterTags: ["all", topLang].filter(Boolean),
        year: `©${new Date(r.pushed_at || r.created_at).getFullYear()}`,
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        version: "Live",
        logo: "./assets/logos/mansoor-logo.svg",
        image: null,
        imageAlt: `${r.name} poster`,
        url: r.html_url,
        releaseUrl: r.html_url,
        summary: r.description || "Live repository fetched directly from @Mansoor9635 on GitHub.",
        concept: "Automatically surfaced through the portfolio's real-time GitHub API sync layer.",
        highlights: [
          { label: "Primary Language", text: r.language || "Mixed" },
          { label: "GitHub Stars", text: `${r.stargazers_count || 0} stars · ${r.forks_count || 0} forks` },
          { label: "Last Updated", text: formatShortDate(r.pushed_at || r.updated_at) },
        ],
        languages: liveLangs,
        links: [
          { label: "View Repository", url: r.html_url },
          ...(r.homepage ? [{ label: "Live Demo", url: r.homepage }] : []),
        ],
      });
      extraIdx += 1;
    }

    liveReleases.sort((a, b) => (b.publishedTs || 0) - (a.publishedTs || 0));
    const finalReleases = liveReleases.length ? liveReleases.slice(0, 6) : RELEASES_SNAPSHOT;
    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

    const payload = {
      source: "live",
      profile: {
        ...PROFILE,
        publicRepos: user.public_repos ?? PROFILE.publicRepos,
        followers: user.followers ?? PROFILE.followers,
        following: user.following ?? PROFILE.following,
        avatar: user.avatar_url || PROFILE.avatar,
      },
      projects: mergedProjects,
      releases: finalReleases,
      stats: {
        publicRepos: user.public_repos ?? repos.length,
        totalStars,
        shippedReleases: finalReleases.length,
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
