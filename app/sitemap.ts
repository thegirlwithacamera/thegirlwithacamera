import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import { site } from "@/lib/site";
import { PHOTO_CATEGORIES } from "@/app/[lang]/photographer/constants";
import { countCasePhotos, readCaseChapters } from "@/lib/portfolio";
import { allPosts, JOURNAL_SERIES, postsInSeries } from "@/lib/journal";
import { GUIDES } from "@/app/[lang]/store/guides";

// Date de dernière modification d'un cas : celle de son dossier d'images.
// Une date honnête vaut mieux qu'un "aujourd'hui" sur toutes les pages, que
// Google finit par ignorer.
function caseModified(category: string, caseSlug: string): Date {
  const dir = path.join(process.cwd(), "public", "images", "portfolio", category, caseSlug);
  try {
    return fs.statSync(dir).mtime;
  } catch {
    return new Date();
  }
}

type Entry = { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly"; lastModified: Date };

function buildPaths(): Entry[] {
  const now = new Date();
  const out: Entry[] = [
    // L'accueil et les quatre pages qui vendent quelque chose passent avant
    // le reste.
    { path: "", priority: 1, changeFrequency: "weekly", lastModified: now },
    { path: "/destinations", priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { path: "/hotels", priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { path: "/store", priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { path: "/store/street", priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { path: "/store/shy", priority: 0.9, changeFrequency: "weekly", lastModified: now },
    { path: "/store/street-shy", priority: 0.8, changeFrequency: "weekly", lastModified: now },
    { path: "/journal", priority: 0.7, changeFrequency: "weekly", lastModified: now },
    { path: "/creator", priority: 0.8, changeFrequency: "monthly", lastModified: now },
    { path: "/about", priority: 0.6, changeFrequency: "yearly", lastModified: now },
  ];

  // Pages de cas : le fond du site, une par client ou par ville.
  for (const cat of PHOTO_CATEGORIES) {
    for (const c of cat.cases) {
      if (countCasePhotos(cat.slug, c.slug) === 0) continue;
      out.push({
        path: `/photographer/${cat.slug}/${c.slug}`,
        priority: 0.7,
        changeFrequency: "yearly",
        lastModified: caseModified(cat.slug, c.slug),
      });
      // Pieces d'un cas a chapitres : depuis le 12/09 chacune a sa page.
      // La premiere est la page du cas elle meme, deja poussee ci dessus.
      for (const ch of readCaseChapters(cat.slug, c.slug).slice(1)) {
        out.push({
          path: `/photographer/${cat.slug}/${c.slug}/${ch.slug}`,
          priority: 0.6,
          changeFrequency: "yearly",
          lastModified: caseModified(cat.slug, c.slug),
        });
      }
    }
  }

  for (const s of ["films", "social"]) {
    out.push({ path: `/creator/${s}`, priority: 0.6, changeFrequency: "monthly", lastModified: now });
  }

  // Guides vendus : une page par entrée de guides.ts.
  for (const g of GUIDES) {
    out.push({ path: `/store/${g.slug}`, priority: 0.8, changeFrequency: "monthly", lastModified: now });
  }

  // Journal (21/12) : chaque article publié et chaque catégorie qui en
  // contient. allPosts() écarte déjà les brouillons, donc un article entre
  // dans le plan du site le jour où il sort, sans rien faire. La date est
  // celle de l'article : sur Vercel, celle du fichier est la date du build.
  for (const key of Object.keys(JOURNAL_SERIES)) {
    const dates = postsInSeries(key).map((p) => p.date).sort();
    if (dates.length === 0) continue;
    out.push({
      path: `/journal/category/${key}`,
      priority: 0.5,
      changeFrequency: "monthly",
      lastModified: new Date(dates[dates.length - 1]),
    });
  }
  for (const p of allPosts()) {
    out.push({ path: `/journal/${p.slug}`, priority: 0.7, changeFrequency: "monthly", lastModified: new Date(p.updated ?? p.date) });
  }

  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const langs: Array<"fr" | "en"> = ["en"];

  return langs.flatMap((lang) =>
    buildPaths().map((e) => ({
      url: `${site.url}/${lang}${e.path}`,
      lastModified: e.lastModified,
      changeFrequency: e.changeFrequency,
      priority: e.priority,
      alternates: {
        languages: {
          en: `${site.url}/en${e.path}`,
          "x-default": `${site.url}/en${e.path}`,
        },
      },
    })),
  );
}
