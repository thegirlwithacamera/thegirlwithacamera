#!/usr/bin/env node
/**
 * Versions légères des photos du journal (23/12).
 *
 * Lancé tout seul avant `next build`. Chaque photo citée dans
 * content/journal/*.md est copiée en WebP à 480, 800 et 1200 px de large dans
 * public/images/_web/. La photo entière est réduite, jamais recadrée, et
 * l'original ne bouge pas. Le navigateur prend la taille qui suffit à l'écran
 * (srcset dans lib/journal.ts). Le dossier n'est pas versionné ; s'il manque
 * (npm run dev), les articles affichent simplement les originaux.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [480, 800, 1200];
const ROOT = process.cwd();
const JOURNAL = path.join(ROOT, "content", "journal");
const PUBLIC = path.join(ROOT, "public");
const OUT = path.join(PUBLIC, "images", "_web");
// Vercel garde .next/cache d'un déploiement à l'autre : seules les nouvelles
// photos sont converties. La clé contient la taille du fichier.
const CACHE = path.join(ROOT, ".next", "cache", "journal-web");

const photos = new Set();
for (const f of fs.readdirSync(JOURNAL).filter((f) => f.endsWith(".md"))) {
  const md = fs.readFileSync(path.join(JOURNAL, f), "utf8");
  for (const m of md.matchAll(/^!\[[^\]]*\]\((\/images\/[^)\s]+\.jpe?g)\)/gim)) photos.add(m[1]);
}

const queue = [...photos];
let made = 0;
async function worker() {
  for (let src = queue.pop(); src; src = queue.pop()) {
    const file = path.join(PUBLIC, src);
    if (!fs.existsSync(file)) {
      console.warn(`journal-variants: photo introuvable ${src}`);
      continue;
    }
    const { size } = fs.statSync(file);
    const { width } = await sharp(file).metadata();
    const base = src.replace(/^\/images\//, "").replace(/\.jpe?g$/i, "");
    for (const w of WIDTHS) {
      if (w > width) continue;
      const out = path.join(OUT, `${base}-${w}.webp`);
      const cached = path.join(CACHE, `${base}-${size}-${w}.webp`);
      if (!fs.existsSync(cached)) {
        fs.mkdirSync(path.dirname(cached), { recursive: true });
        await sharp(file).resize({ width: w }).webp({ quality: 82 }).toFile(cached);
        made++;
      }
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.copyFileSync(cached, out);
    }
  }
}
await Promise.all(Array.from({ length: os.availableParallelism() }, worker));
console.log(`journal-variants: ${photos.size} photos, ${made} fichiers créés`);
