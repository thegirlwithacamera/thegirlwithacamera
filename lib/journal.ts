import fs from "fs";
import path from "path";

// ─────────────────────────────────────────────────────────────
// Journal, écrit directement sur le site depuis le 16/09 (Substack est
// abandonné). Un article = un fichier .md dans content/journal, voir le
// README du dossier. Pas de CMS ni de dépendance : les pages sont générées au
// build, comme le reste du site.
//
// Le rendu Markdown est volontairement court : paragraphes, titres ## et ###,
// images, liens, gras, italique, citations et listes simples. C'est ce qu'il
// faut pour un récit de voyage, et tout est échappé avant d'être mis en HTML.
// ─────────────────────────────────────────────────────────────

const DIR = path.join(process.cwd(), "content", "journal");

export type JournalSection = "travel" | "creator" | "photographer";
// Deux dimensions depuis le 17/09 (choix de Sandrine) : le voyage (Travel) et
// le travail (Creator : matériel, montage, workflow). Les articles marqués
// "photographer" passent automatiquement dans Creator.
export const JOURNAL_SECTIONS: { key: JournalSection; label: string }[] = [
  { key: "travel", label: "Travel" },
  { key: "creator", label: "Creator" },
];
// Catégories du journal : destinations dans Travel (16/09), thèmes dans
// Photographer (17/09). Dans Travel, Interrail est une
// destination au sens large, l'Autriche en est une autre (Vienne, Villach,
// Graz...). Chaque destination a sa tuile et sa page. Ajouter une destination
// = un bloc ici, puis `series: <clé>` dans les articles.
export const JOURNAL_SERIES: Record<string, { label: string; cover: string; order?: string[] }> = {
  interrail: {
    label: "Interrail",
    cover: "/images/journal/interrail/bled-boats.jpg",
    order: ["interrail-twelve-stops", "interrail-how-i-used-the-pass", "interrail-what-i-packed"],
  },
  // Catégories de la section Creator (17/09). "Edits" et les suivantes
  // apparaîtront d'elles-mêmes dès qu'un article portera leur clé.
  "my-cameras": {
    label: "My cameras",
    cover: "/images/journal/covers/my-cameras-cliffs.jpg",
    order: ["ricoh-gr-iii-review", "insta360-luna-ultra-review", "insta360-ace-pro-2-review", "whats-in-my-camera-bag", "my-first-drone"],
  },
  workflow: {
    label: "Workflow",
    cover: "/images/journal/gear/luna-ultra-cover.jpg",
  },
  edits: {
    label: "Edits",
    cover: "/images/about/portrait-beach.jpg",
    order: ["premiere-pro-workflow"],
  },
  "czech-republic": {
    label: "Czech Republic",
    cover: "/images/journal/prague/castle-guard.jpg",
    order: ["prague-guide"],
  },
  italy: {
    label: "Italy",
    cover: "/images/journal/burano/pink-house-laundry.jpg",
    order: ["naples-guide", "florence-guide", "venice-guide", "burano-guide", "palermo-guide", "cefalu-guide", "lake-como-guide"],
  },
  slovakia: {
    label: "Slovakia",
    cover: "/images/journal/bratislava/basketball-court.jpg",
    order: ["bratislava-guide"],
  },
  spain: {
    label: "Spain",
    cover: "/images/journal/barcelona/casa-batllo.jpg",
    order: ["barcelona-guide"],
  },
  japan: {
    label: "Japan",
    cover: "/images/journal/kawaguchiko/fuji-square.jpg",
    order: ["nara-guide", "kawaguchiko-guide", "arashiyama-guide", "osaka-guide", "kyoto-guide", "osaka-vintage-guide", "tokyo-first-timer-guide", "tokyo-exploration-guide", "tokyo-east-guide", "tokyo-south-guide", "tokyo-west-guide", "tokyo-center-guide", "tokyo-north-guide", "oi-flea-market-guide"],
  },
  portugal: {
    label: "Portugal",
    cover: "/images/journal/faro/falesia-cliffs.jpg",
    order: ["faro-guide"],
  },
  slovenia: {
    label: "Slovenia",
    cover: "/images/journal/slovenia/bled-heart-lock.jpg",
    order: ["ljubljana-guide", "lake-bled-guide"],
  },
  austria: {
    label: "Austria",
    cover: "/images/journal/vienna/hochstrahlbrunnen.jpg",
    order: ["vienna-slow-guide", "graz-guide", "villach-faaker-see-guide"],
  },
};

export function postsInSeries(key: string): JournalPost[] {
  const order = JOURNAL_SERIES[key]?.order ?? [];
  const posts = allPosts().filter((p) => p.series === key);
  // Les guides de ville se rangent de A à Z (18/09) ; ailleurs on garde
  // l'ordre fixé dans JOURNAL_SERIES.
  if (posts.every((p) => p.section === "travel")) {
    return posts.sort(
      (a, b) => (a.kind === "stay" ? 1 : 0) - (b.kind === "stay" ? 1 : 0) || a.tile.localeCompare(b.tile),
    );
  }
  return posts.sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99));
}

export type JournalPost = {
  slug: string;
  section: JournalSection;
  series?: string;
  // Mot court écrit sur la tuile carrée (16/09) : "Vienna", "Camera bag".
  tile: string;
  // "stay" pour les articles d'hôtel (19/09), qui vivent dans la catégorie du
  // pays, à côté des guides de ville.
  kind?: "stay";
  title: string;
  date: string; // AAAA-MM-JJ
  // Date de la dernière vraie mise à jour (23/12), pour Google seulement.
  updated?: string;
  place?: string;
  cover?: string;
  excerpt?: string;
  // Titre et description pour Google (08/10), facultatifs. La Search Console
  // montrait des titres coupés : le titre de l'article plus le nom du site
  // dépassait 60 signes. Sans eux, on retombe sur title et excerpt.
  seoTitle?: string;
  description?: string;
  // Produit montré dans l'encadré de fin d'article (23/12).
  shop?: "street" | "shy";
  body: string;
};

function parse(file: string): JournalPost | null {
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  if (!meta.title || !meta.date || meta.draft === "true") return null;
  return {
    slug: file.replace(/\.md$/, ""),
    section: (meta.section === "creator" || meta.section === "photographer" ? "creator" : "travel") as JournalSection,
    series: meta.series || undefined,
    tile: meta.tile || meta.title,
    kind: meta.kind === "stay" ? ("stay" as const) : undefined,
    title: meta.title,
    date: meta.date,
    updated: meta.updated || undefined,
    place: meta.place || undefined,
    cover: meta.cover || undefined,
    excerpt: meta.excerpt || undefined,
    seoTitle: meta.seoTitle || undefined,
    description: meta.description || undefined,
    shop: meta.shop === "street" || meta.shop === "shy" ? meta.shop : undefined,
    body: m[2].trim(),
  };
}

export function allPosts(): JournalPost[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md");
  } catch {
    return [];
  }
  return files
    .map(parse)
    .filter((p): p is JournalPost => p !== null)
    // À date égale (plusieurs articles publiés le même mois), le plus récemment
    // écrit passe devant (18/09), sinon l'accueil restait figé.
    .sort((a, b) => b.date.localeCompare(a.date) || mtime(b.slug) - mtime(a.slug));
}

function mtime(slug: string): number {
  try {
    return fs.statSync(path.join(DIR, `${slug}.md`)).mtimeMs;
  } catch {
    return 0;
  }
}

// Ce qu'on trouve derrière une tuile (18/09) : guide de ville, test, montage.
// 20/09 (Sandrine) : sous la tuile, le vrai titre de l'article.
export function tileCaption(post: JournalPost): string {
  return post.title;
}

// Les paires question/reponse de la fin des articles (26/09), pour le bloc
// FAQ de Google. Une question est une ligne en gras qui finit par "?", la
// reponse est la ligne juste en dessous.
export function extractFaq(body: string): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  const lines = body.split("\n");
  for (let i = 0; i < lines.length - 1; i++) {
    const q = lines[i].match(/^\*\*(.+\?)\*\*$/);
    if (!q) continue;
    const a = lines[i + 1].trim();
    if (!a || a.startsWith("**") || a.startsWith("#") || a.startsWith("!")) continue;
    out.push({ q: q[1], a: a.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "") });
  }
  return out;
}

export function findPost(slug: string): JournalPost | undefined {
  return allPosts().find((p) => p.slug === slug);
}

export function formatDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  // Mois et année seulement (17/09, demande de Sandrine) : plusieurs articles
  // sortent le même jour, la date exacte faisait bizarre.
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

// Proportions réelles d'une photo de /public (17/09) : sert à aligner les
// photos d'une rangée à la même hauteur sans jamais les recadrer.
function imageRatio(src: string): number {
  try {
    if (!src.startsWith("/")) return 1;
    const buf = fs.readFileSync(path.join(process.cwd(), "public", src));
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          const h = buf.readUInt16BE(i + 5);
          const w = buf.readUInt16BE(i + 7);
          return w && h ? w / h : 1;
        }
        i += 2 + len;
      }
    }
    if (buf.toString("ascii", 1, 4) === "PNG") return buf.readUInt32BE(16) / buf.readUInt32BE(20);
  } catch {}
  return 1;
}

// Versions légères d'une photo (23/12), créées au build par
// scripts/journal-variants.mjs. Sans elles, l'original est servi.
const WEB_WIDTHS = [480, 800, 1200];
function webSrcset(src: string): string {
  const base = src.replace(/^\/images\//, "/images/_web/").replace(/\.jpe?g$/i, "");
  if (base === src) return "";
  return WEB_WIDTHS.map((w) => [`${base}-${w}.webp`, w] as const)
    .filter(([p]) => fs.existsSync(path.join(process.cwd(), "public", p)))
    .map(([p, w]) => `${p} ${w}w`)
    .join(", ");
}

// La place que prend une photo dans sa rangée, pour que le navigateur
// choisisse la bonne taille. Les colonnes font 1080 px au plus, 560 px pour
// une photo seule.
function rowSizes(ratio: number, rowRatio: number, single: boolean): string {
  const share = ratio / rowRatio;
  return `(min-width: 1080px) ${Math.ceil((single ? 560 : 1080) * share)}px, ${Math.ceil(100 * share)}vw`;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(s: string): string {
  let out = esc(s);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text, href) => {
    const safe = /^(https?:\/\/|\/|mailto:)/.test(href) ? href : "#";
    // Liens affiliés (Insta360, CJ, Booking, Amazon...) : rel="sponsored",
    // comme Google le demande pour les liens rémunérés.
    const affiliate = /amzn\.to\/|utm_source=AffiliateCenter|anrdoezrs|jdoqocy|tkqlhce|dpbolvw|kqzyfj|awin1|[?&]aid=|[?&]tag=|[?&]partner_id=/.test(safe);
    const ext = safe.startsWith("http")
      ? ` target="_blank" rel="${affiliate ? "sponsored nofollow " : ""}noopener noreferrer"`
      : "";
    return `<a href="${safe}"${ext}>${text}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return out;
}

// Rendu par parties (17/09, sur le modèle d'adriana-maria.com) : chaque partie
// (titre ## ou ###) montre son texte, puis ses photos en rangée juste en
// dessous (trois par ligne, deux si elles sont deux), sans grands blancs.
export function renderMarkdown(md: string): string {
  const blocks = md.replace(/\r\n/g, "\n").split(/\n{2,}/);
  type Part = { html: string; kind: "img" | "h2" | "h3" | "text" | "brk"; ratio?: number };
  const parts: Part[] = blocks
    .map((b): Part | null => {
      const block = b.trim();
      if (!block) return null;
      // 20/09 (Sandrine) : jamais une photo iPhone et une photo Ricoh sur la
      // même rangée. Une ligne "<!-- new row -->" entre deux groupes de
      // photos force une nouvelle rangée.
      if (block === "<!-- new row -->") return { kind: "brk", html: "" };
      const img = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (img) {
        const src = /^(https?:\/\/|\/)/.test(img[2]) ? img[2] : "";
        if (!src) return null;
        const cap = img[1] ? `<figcaption>${esc(img[1])}</figcaption>` : "";
        const ratio = imageRatio(src);
        const set = webSrcset(src);
        // La place de la photo est réservée avant qu'elle arrive : la page ne
        // saute plus pendant la lecture. __SIZES__ est rempli par rangée.
        const attrs = `${set ? ` srcset="${esc(set)}" sizes="__SIZES__"` : ""} style="aspect-ratio:${ratio.toFixed(4)}"`;
        return { kind: "img", ratio, html: `<figure><img${attrs} src="${esc(src)}" alt="${esc(img[1])}" loading="lazy" decoding="async" />${cap}</figure>` };
      }
      // Vidéo du site (20/09) : une ligne seule avec le chemin du fichier,
      // par exemple /videos/journal/kyoto-fushimi.mp4, éventuellement suivie
      // d'un espace et d'une affiche .jpg. Le son est coupé au départ, le
      // visiteur a les contrôles du navigateur pour l'allumer.
      const vid = block.match(/^(\/videos\/[^\s]+\.mp4)(?:\s+(\/[^\s]+\.jpg))?$/);
      if (vid) {
        const poster = vid[2] ? ` poster="${esc(vid[2])}"` : "";
        return {
          kind: "img",
          ratio: 9 / 16,
          html: `<figure class="clip"><video src="${esc(vid[1])}"${poster} controls muted loop playsinline preload="metadata"></video></figure>`,
        };
      }
      // Reel Instagram intégré (17/09) : une ligne seule contenant le lien
      // du reel ou du post, par exemple https://www.instagram.com/reel/XXXX/
      const ig = block.match(/^https:\/\/www\.instagram\.com\/(reel|p)\/([A-Za-z0-9_-]+)\/?$/);
      if (ig) {
        return { kind: "img", ratio: 9 / 16.5, html: `<figure class="reel"><iframe src="https://www.instagram.com/${ig[1]}/${ig[2]}/embed" loading="lazy" title="Instagram ${ig[1]}" allowtransparency="true" scrolling="no"></iframe></figure>` };
      }
      if (block.startsWith("### ")) return { kind: "h3", html: `<h3>${inline(block.slice(4))}</h3>` };
      if (block.startsWith("## ")) return { kind: "h2", html: `<h2>${inline(block.slice(3))}</h2>` };
      if (block.split("\n").every((l) => l.startsWith(">"))) {
        return { kind: "text", html: `<blockquote><p>${inline(block.split("\n").map((l) => l.replace(/^>\s?/, "")).join(" "))}</p></blockquote>` };
      }
      if (block.split("\n").every((l) => /^[-*]\s+/.test(l))) {
        return { kind: "text", html: `<ul>${block.split("\n").map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>` };
      }
      // Mention d'affiliation (18/09) : en bas de l'article, en petit et discret.
      if (block.startsWith("Affiliate disclosure:")) {
        return { kind: "text", html: `<p class="fine">${inline(block)}</p>` };
      }
      return { kind: "text", html: `<p>${inline(block).replace(/\n/g, "<br />")}</p>` };
    })
    .filter((x): x is Part => x !== null);

  const sections: Part[][] = [];
  for (const part of parts) {
    if (part.kind === "h2" || part.kind === "h3" || sections.length === 0) sections.push([part]);
    else sections[sections.length - 1].push(part);
  }
  return sections
    .map((sec) => {
      const text = sec.filter((x) => x.kind !== "img" && x.kind !== "brk").map((x) => x.html).join("\n");
      const imgs = sec.filter((x) => x.kind === "img");
      const groups: Part[][] = [[]];
      for (const x of sec) {
        if (x.kind === "brk" && groups[groups.length - 1].length) groups.push([]);
        else if (x.kind === "img") groups[groups.length - 1].push(x);
      }
      // Rangées de trois (deux par deux s'il y en a deux ou quatre). Chaque
      // photo prend une largeur proportionnelle à son format : même hauteur,
      // photo entière, aucun recadrage.
      // Découpage en rangées de 3, sauf 2 et 4 qui vont deux par deux. Jamais
      // une photo seule en fin de bloc (18/09) : 7 donne 3+2+2, 10 donne 3+3+2+2.
      const rows: Part[][] = [];
      for (const g of groups) {
        const rest = g.slice();
        if (rest.length === 2 || rest.length === 4) {
          while (rest.length) rows.push(rest.splice(0, 2));
        } else {
          while (rest.length) {
            const take = rest.length % 3 === 1 && rest.length > 3 ? 2 : Math.min(3, rest.length);
            rows.push(rest.splice(0, take));
          }
        }
      }
      const media = rows
        .map((row) => {
          const single = row.length === 1;
          const rowRatio = row.reduce((sum, f) => sum + (f.ratio ?? 1), 0);
          return `<div class="row${single ? " single" : ""}">${row
            .map((f) =>
              f.html
                .replace("<figure", `<figure style="flex:${(f.ratio ?? 1).toFixed(4)} 1 0"`)
                .replace("__SIZES__", rowSizes(f.ratio ?? 1, rowRatio, single)),
            )
            .join("")}</div>`;
        })
        .join("");
      return `<section class="section"><div class="text">${text}</div>${imgs.length ? `<div class="media">${media}</div>` : ""}</section>`;
    })
    .join("\n");
}
