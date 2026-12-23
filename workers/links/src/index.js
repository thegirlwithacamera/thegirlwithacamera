// Compteur de clics de la page lien en bio (thegirlwithacamera.com/links).
//
// Ce que ca garde : le nom du lien clique, la provenance (?from=dm quand le
// visiteur arrive du bouton de la machine a commentaires) et le jour.
// Ce que ca ne garde pas : aucune adresse IP, aucun cookie, rien sur la
// personne. Une ligne par lien, par provenance et par jour, avec un total.
//
// Adresses :
//   POST /hit?l=<lien>&from=<provenance>   compte un clic (appele par la page)
//   GET  /stats?key=<cle>                  page de lecture des chiffres
//   GET  /stats.json?key=<cle>             les memes chiffres pour un outil
//
// La cle de lecture est un secret du Worker (STATS_KEY), jamais dans le code.

import { corriger, depot, kit, lire, noter, page as pageInsta } from "./insta.js";
import { POLICES, BASE, entete } from "./theme.js";

const LINKS = new Set([
  "collabs",
  "shop",
  "journal",
  "product-street",
  "product-street-image",
  "product-shy",
  "product-shy-image",
  "product-street-shy",
  "product-street-shy-image",
  "instagram",
  "tiktok",
  "youtube",
  "threads",
  "pinterest",
  "linkedin",
]);

const LABELS = {
  collabs: "Work with me",
  shop: "Shop",
  journal: "Journal",
  "product-street": "Street (bouton)",
  "product-street-image": "Street (image)",
  "product-shy": "Shy With A Camera (bouton)",
  "product-shy-image": "Shy With A Camera (image)",
  "product-street-shy": "Pack Street + Shy (bouton)",
  "product-street-shy-image": "Pack Street + Shy (image)",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  threads: "Threads",
  pinterest: "Pinterest",
  linkedin: "LinkedIn",
};

const ORIGINS = new Set([
  "https://www.thegirlwithacamera.com",
  "https://thegirlwithacamera.com",
]);

const BOTS = /bot|crawl|spider|preview|facebookexternalhit|slurp|monitor|headless/i;

// Jour au fuseau de Bruxelles, pour que "aujourd'hui" veuille dire la meme
// chose que sur son telephone.
function today(offsetDays = 0) {
  const d = new Date(Date.now() - offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(d);
}

function cleanFrom(value) {
  const v = (value || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20);
  return v || "direct";
}

async function hit(request, env, url) {
  const origin = request.headers.get("origin");
  if (origin && !ORIGINS.has(origin)) return new Response(null, { status: 204 });
  if (BOTS.test(request.headers.get("user-agent") || "")) return new Response(null, { status: 204 });

  const link = url.searchParams.get("l") || "";
  if (!LINKS.has(link)) return new Response(null, { status: 204 });
  const from = cleanFrom(url.searchParams.get("from"));

  await env.DB.prepare(
    "INSERT INTO clicks (day, link, source, n) VALUES (?1, ?2, ?3, 1) " +
      "ON CONFLICT (day, link, source) DO UPDATE SET n = n + 1",
  )
    .bind(today(), link, from)
    .run();

  return new Response(null, {
    status: 204,
    headers: { "access-control-allow-origin": origin || "*" },
  });
}

export async function readStats(env) {
  const since7 = today(6);
  const since30 = today(29);
  const { results } = await env.DB.prepare(
    "SELECT link, source, " +
      "SUM(CASE WHEN day = ?1 THEN n ELSE 0 END) AS d1, " +
      "SUM(CASE WHEN day >= ?2 THEN n ELSE 0 END) AS d7, " +
      "SUM(CASE WHEN day >= ?3 THEN n ELSE 0 END) AS d30, " +
      "SUM(n) AS total " +
      "FROM clicks GROUP BY link, source",
  )
    .bind(today(), since7, since30)
    .all();
  return results;
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function table(title, rows) {
  const max = Math.max(1, ...rows.map((r) => r.d30));
  const body = rows.length
    ? rows
        .map(
          (r) =>
            `<tr><td class="name">${esc(r.name)}<span class="bar" style="width:${Math.round((r.d30 / max) * 100)}%"></span></td>` +
            `<td>${r.d1}</td><td>${r.d7}</td><td>${r.d30}</td><td>${r.total}</td></tr>`,
        )
        .join("")
    : `<tr><td colspan="5" class="empty">No clicks yet.</td></tr>`;
  return (
    `<h2>${esc(title)}</h2><div class="bloc"><table><thead><tr><th></th><th>Today</th><th>7 days</th><th>30 days</th><th>Total</th></tr></thead>` +
    `<tbody>${body}</tbody></table></div>`
  );
}

function sum(rows, keyOf, nameOf) {
  const map = new Map();
  for (const r of rows) {
    const k = keyOf(r);
    const cur = map.get(k) || { name: nameOf(k), d1: 0, d7: 0, d30: 0, total: 0 };
    cur.d1 += r.d1;
    cur.d7 += r.d7;
    cur.d30 += r.d30;
    cur.total += r.total;
    map.set(k, cur);
  }
  return [...map.values()].sort((a, b) => b.d30 - a.d30 || b.total - a.total);
}

export function pageClics(rows, cle, ou) {
  const byLink = sum(rows, (r) => r.link, (k) => LABELS[k] || k);
  const bySource = sum(
    rows,
    (r) => r.source,
    (k) => (k === "direct" ? "Link in bio (direct)" : k === "dm" ? "DM button" : k),
  );
  const dm = sum(rows.filter((r) => r.source === "dm"), (r) => r.link, (k) => LABELS[k] || k);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Links · The Girl with a Camera Studio</title>
${POLICES}
<style>
${BASE}
p.sub{color:var(--muted);margin:-10px 0 8px;font-size:13.5px;max-width:52ch}
.bloc{background:var(--matcha-soft);border-radius:20px;padding:8px 18px 10px}
table{width:100%;border-collapse:collapse}
th{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);font-weight:600;text-align:right;padding:10px 0 8px 10px}
td{padding:12px 0 12px 10px;border-top:1px solid var(--matcha-mid);text-align:right;font-variant-numeric:tabular-nums}
td:nth-child(4){color:var(--fraise-deep);font-weight:600}
td.name{text-align:left;padding-left:0;position:relative;font-weight:500}
td.empty{text-align:left;color:var(--muted);font-style:italic;padding-left:0}
.bar{position:absolute;left:0;bottom:5px;height:3px;border-radius:3px;background:var(--fraise)}
@media(max-width:520px){th,td{padding-left:6px;font-size:13px}}
</style></head><body><main>
${entete("clics", cle, ou)}
<p class="sub">Clicks on your link in bio page. Updated every time you open this page. No data on visitors, only the number of clicks per link.</p>
${table("By link", byLink)}
${table("Where clicks come from", bySource)}
${table("Clicks from the DM button", dm)}
</main></body></html>`;
}

function allowed(env, url) {
  const key = url.searchParams.get("key") || "";
  return Boolean(env.STATS_KEY) && key.length === env.STATS_KEY.length && key === env.STATS_KEY;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/hit") {
      if (request.method !== "POST") return new Response(null, { status: 204 });
      try {
        return await hit(request, env, url);
      } catch {
        return new Response(null, { status: 204 });
      }
    }

    if (url.pathname === "/stats" || url.pathname === "/stats.json") {
      if (!allowed(env, url)) return new Response("Introuvable", { status: 404 });
      const rows = await readStats(env);
      if (url.pathname === "/stats.json") {
        return Response.json(rows, { headers: { "cache-control": "no-store" } });
      }
      return new Response(pageClics(rows, url.searchParams.get("key")), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }

    if (url.pathname === "/insta/note" && request.method === "POST") {
      if (!allowed(env, url)) return new Response("Introuvable", { status: 404 });
      return noter(request, env);
    }

    if (url.pathname === "/insta/correction" && request.method === "POST") {
      if (!allowed(env, url)) return new Response("Introuvable", { status: 404 });
      return corriger(request, env);
    }

    if (url.pathname === "/insta/depot" && request.method === "POST") {
      return depot(request, env);
    }

    if (url.pathname === "/kit.json") {
      const k = kit(await lire(env));
      if (!k) return new Response("Pas encore de releve", { status: 503 });
      return Response.json(k, { headers: { "cache-control": "public, max-age=600" } });
    }

    if (url.pathname === "/insta" || url.pathname === "/insta.json") {
      if (!allowed(env, url)) return new Response("Introuvable", { status: 404 });
      const tout = await lire(env);
      if (url.pathname === "/insta.json") {
        return Response.json(tout, { headers: { "cache-control": "no-store" } });
      }
      return new Response(pageInsta(tout, url.searchParams.get("key")), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }

    return new Response("Introuvable", { status: 404 });
  },
};
