// Look "strawberry matcha", le meme que le planner (workers/publier/src/page-programmation.js) et le studio.
// Verts matcha pour la structure, roses fraise pour les accents, fond blanc. Pas de ${ } ni d'accent grave ici.
export const POLICES = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">';

export const BASE = `:root{--bg:#ffffff;--panel:#ffffff;--ink:#2c3622;--muted:#7b8870;--line:#e5ecda;
--matcha:#6f8f4e;--matcha-deep:#4e6a34;--matcha-mid:#c5d6aa;--matcha-soft:#f1f6e8;
--fraise:#e0566f;--fraise-deep:#b8324c;--fraise-mid:#f4b1bd;--fraise-soft:#fdecef;--on:#fff;
--display:"Cormorant Garamond","Didot",Georgia,serif;--body:"Inter",-apple-system,"Helvetica Neue",Arial,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#141a10;--panel:#1b2316;--ink:#eef3e6;--muted:#a9b79c;--line:#2c3824;
--matcha:#a8c585;--matcha-deep:#c5dca7;--matcha-mid:#3d5030;--matcha-soft:#212c1b;--fraise:#ff8a9e;--fraise-deep:#ffb0bd;--fraise-mid:#7a3443;--fraise-soft:#2d1a1f;--on:#141a10;color-scheme:dark}}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 var(--body)}
main{max-width:1240px;margin:0 auto;padding:52px max(20px,env(safe-area-inset-left)) 80px}
a{color:var(--fraise-deep)}
.sur{font-size:11.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--fraise);font-weight:600}
.sur i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--matcha);margin:0 20px 1px 0;box-shadow:12px 0 0 var(--fraise)}
h1{font-family:var(--display);font-weight:500;font-size:clamp(40px,7vw,72px);line-height:.95;margin:0 0 18px;letter-spacing:-.01em;color:var(--matcha-deep)}
h1 em{color:var(--fraise)}
h2{font-family:var(--display);font-weight:500;font-size:30px;line-height:1.05;margin:44px 0 14px;color:var(--matcha-deep)}
.liens{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 34px}
.liens a{font:500 13px var(--body);color:var(--matcha-deep);background:var(--panel);border:1px solid var(--matcha-mid);padding:6px 14px;border-radius:999px;text-decoration:none}
.liens a.ici{color:#fff;background:var(--fraise);border-color:var(--fraise)}`;

export function entete(actif, cle, ou) {
  // En-tete commun a toutes les pages du studio : le meme titre, puis les onglets.
  const k = encodeURIComponent(cle || "");
  const l = (id, url, nom) => '<a href="' + url + '"' + (id === actif ? ' class="ici" aria-current="page"' : "") + ">" + nom + "</a>";
  // ou === "publier" : les pages sous le lien secret du planner (tgwac-publier), avec le planner en premier.
  const liens = ou === "publier"
    ? l("planner", "/?key=" + k, "Social media planner") + l("insta", "/chiffres?key=" + k, "Statistics") + l("clics", "/clics?key=" + k, "Links") + l("marketing", "/marketing?key=" + k, "Marketing")
    : l("insta", "/insta?key=" + k, "Statistics") + l("clics", "/stats?key=" + k, "Links");
  return '<h1>The Girl with a Camera <em>Studio</em></h1><nav class="liens">' + liens + "</nav>";
}
