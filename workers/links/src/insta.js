import { POLICES, BASE, entete } from "./theme.js";
// Tableau de bord Instagram (prive).
//
// Les chiffres sont releves sur le Mac de Sandrine par
// ~/Developer/tableau-instagram/collecte.py (voie officielle Meta), puis
// deposes ici. Le jeton Meta ne vient jamais ici : seuls les chiffres arrivent.
//
//   POST /insta/depot        depot du releve (en-tete x-cle = cle de lecture)
//   GET  /insta?key=<cle>    le tableau de bord
//   GET  /insta.json?key=    les memes donnees, pour le media kit

function jourBruxelles() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(new Date());
}

export async function depot(request, env) {
  const cle = request.headers.get("x-cle") || "";
  if (!env.STATS_KEY || cle !== env.STATS_KEY) return new Response("Introuvable", { status: 404 });
  const texte = await request.text();
  if (texte.length > 1800000) return new Response("Trop gros", { status: 413 });
  let d;
  try {
    d = JSON.parse(texte);
  } catch {
    return new Response("Illisible", { status: 400 });
  }
  if (!d || !d.compte || !Array.isArray(d.posts)) return new Response("Incomplet", { status: 400 });

  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO releves (nom, corps, maj) VALUES ('insta', ?1, ?2) " +
        "ON CONFLICT (nom) DO UPDATE SET corps = ?1, maj = ?2",
    ).bind(texte, new Date().toISOString()),
    env.DB.prepare(
      "INSERT INTO abonnes (jour, n) VALUES (?1, ?2) ON CONFLICT (jour) DO UPDATE SET n = ?2",
    ).bind(jourBruxelles(), Number(d.compte.abonnes) || 0),
  ]);
  return new Response("ok");
}

// Code court d'un post (le bout apres /reel/ ou /p/ dans son lien).
function code(lien) {
  const m = /\/(?:reel|p|tv)\/([^/?#]+)/.exec(lien || "");
  return m ? m[1] : null;
}

export async function lire(env) {
  const releve = await env.DB.prepare("SELECT corps FROM releves WHERE nom = 'insta'").first();
  const { results } = await env.DB.prepare("SELECT jour, n FROM abonnes ORDER BY jour").all();
  const corr = (await env.DB.prepare("SELECT code, vues, portee FROM corrections").all()).results;
  const notes = (await env.DB.prepare("SELECT code, accroche, format, musique FROM notes").all()).results;
  const donnees = releve ? JSON.parse(releve.corps) : null;
  if (donnees && notes.length) {
    // Ce que Sandrine note sur ses reels d'essai : accroche, format, musique.
    const parCode = new Map(notes.map((x) => [x.code, x]));
    for (const p of donnees.posts) {
      const x = parCode.get(code(p.lien));
      if (!x) continue;
      if (x.accroche) p.accroche = x.accroche;
      if (x.format) p.format = x.format;
      if (x.musique) p.musique = x.musique;
    }
  }
  if (donnees && corr.length) {
    // Chiffres notes a la main depuis l'app, pour les reels pousses en pub par
    // un partenaire : Meta ne donne alors par l'acces officiel que la part sans pub.
    const parCode = new Map(corr.map((c) => [c.code, c]));
    for (const p of donnees.posts) {
      const c = parCode.get(code(p.lien));
      if (!c) continue;
      p.vues_meta = p.vues;
      p.portee_meta = p.portee;
      if (c.vues != null) p.vues = c.vues;
      if (c.portee != null) p.portee = c.portee;
      p.corrige = true;
    }
  }
  return { donnees, abonnes: results };
}

// Enregistre (ou efface) les notes d'un reel : accroche, format, musique.
export async function noter(request, env) {
  let d;
  try {
    d = await request.json();
  } catch {
    return new Response("Illisible", { status: 400 });
  }
  const c = code(d.lien);
  if (!c) return new Response("Post inconnu", { status: 400 });
  const texte = (v, max) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "") || null;
  const accroche = texte(d.accroche, 200), format = texte(d.format, 60), musique = texte(d.musique, 120);
  if (!accroche && !format && !musique) {
    await env.DB.prepare("DELETE FROM notes WHERE code = ?1").bind(c).run();
  } else {
    await env.DB.prepare(
      "INSERT INTO notes (code, accroche, format, musique, maj) VALUES (?1, ?2, ?3, ?4, ?5) " +
        "ON CONFLICT (code) DO UPDATE SET accroche = ?2, format = ?3, musique = ?4, maj = ?5",
    ).bind(c, accroche, format, musique, new Date().toISOString()).run();
  }
  return Response.json({ ok: true, code: c });
}

// Enregistre (ou efface) le chiffre de l'app pour un post.
export async function corriger(request, env) {
  let d;
  try {
    d = await request.json();
  } catch {
    return new Response("Illisible", { status: 400 });
  }
  const c = code(d.lien) || (typeof d.code === "string" && /^[\w-]{5,20}$/.test(d.code) ? d.code : null);
  if (!c) return new Response("Post inconnu", { status: 400 });
  const entier = (v) => (v === null || v === undefined || v === "" ? null : Math.max(0, Math.round(Number(v))) || null);
  const vues = entier(d.vues), portee = entier(d.portee);
  if (vues === null && portee === null) {
    await env.DB.prepare("DELETE FROM corrections WHERE code = ?1").bind(c).run();
  } else {
    await env.DB.prepare(
      "INSERT INTO corrections (code, vues, portee, maj) VALUES (?1, ?2, ?3, ?4) " +
        "ON CONFLICT (code) DO UPDATE SET vues = ?2, portee = ?3, maj = ?4",
    ).bind(c, vues, portee, new Date().toISOString()).run();
  }
  return Response.json({ ok: true, code: c, vues, portee });
}

export function page(tout, cle, ou) {
  const json = JSON.stringify(tout).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>Mes chiffres Instagram</title>
${POLICES}
<style>
${BASE}
.maj{color:var(--muted);font-size:12.5px;margin:0 0 6px}
.grand{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap}
.grand b{font-family:var(--display);font-weight:500;font-size:64px;line-height:1;color:var(--matcha-deep);font-variant-numeric:lining-nums tabular-nums}
.grand span{color:var(--muted)}
.plus{color:var(--matcha);font-weight:600}.moins{color:var(--fraise-deep);font-weight:600}
.cases{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.case{background:var(--matcha-soft);border-radius:18px;padding:16px 16px 14px}
.case b{display:block;font-family:var(--display);font-weight:500;font-size:34px;line-height:1.05;color:var(--matcha-deep);font-variant-numeric:lining-nums tabular-nums}
.case:nth-child(3n+2) b{color:var(--fraise)}
.case span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
svg.courbe{display:block;width:100%;height:90px;margin-top:12px}
.legende{display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-top:4px}
.onglets,.choix{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
button{font:500 13px var(--body);border:1px solid var(--matcha-mid);background:var(--panel);color:var(--matcha-deep);padding:7px 14px;min-height:36px;cursor:pointer;border-radius:999px}
button.on{background:var(--fraise);color:#fff;border-color:var(--fraise)}
.choix button{border-color:transparent;padding:5px 10px;min-height:30px;color:var(--muted);background:transparent}
.choix button.on{background:var(--matcha-soft);color:var(--matcha-deep);border-color:var(--matcha-mid)}
.resume{color:var(--muted);margin:6px 0 14px}
.resume b{color:var(--fraise-deep)}
.ligne{display:grid;grid-template-columns:58px 1fr;gap:14px;padding:14px 0;border-top:1px solid var(--line);text-decoration:none}
.ligne img,.ligne .vide{width:58px;height:77px;object-fit:cover;background:var(--matcha-soft);display:block;border-radius:12px}
.texte{display:block;font:500 19px/1.25 var(--display);color:var(--ink);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.meta{font-size:11.5px;color:var(--muted);margin:2px 0 6px}
.badge{display:inline-block;background:var(--fraise);color:#fff;font:600 10px var(--body);letter-spacing:.08em;padding:2px 8px;margin-left:6px;border-radius:999px}
.chiffres{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.chiffres b{color:var(--ink);font-weight:600}
.chiffres .tri b{color:var(--fraise-deep)}
.vide-msg{color:var(--muted);font-style:italic;padding:16px 0;border-top:1px solid var(--line)}
.corr{display:inline-block;font:600 10px var(--body);letter-spacing:.06em;color:var(--matcha-deep);background:var(--matcha-soft);padding:2px 8px;margin-left:6px;border-radius:999px}
.edit{background:none;border:none;color:var(--fraise-deep);text-decoration:underline;text-underline-offset:3px;font-size:12px;padding:4px 0;min-height:30px;margin-top:2px;border-radius:0}
.form{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
.form input{font:13px var(--body);color:var(--ink);width:120px;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.form input:focus{outline:2px solid var(--fraise-mid);outline-offset:1px;border-color:transparent}
.form button{min-height:34px;padding:6px 14px;background:var(--matcha-deep);border-color:var(--matcha-deep);color:var(--on)}
.form .aide{flex-basis:100%;font-size:11.5px;color:var(--muted)}
.notes{display:block;font-size:12.5px;color:var(--ink);margin:2px 0 4px}
.notes i{font-style:normal;color:var(--muted)}
.groupes{display:grid;grid-template-columns:1fr;gap:14px;margin:4px 0 18px}
.groupes>div{background:var(--matcha-soft);border-radius:18px;padding:14px 16px}
.groupes h3{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--fraise);font-weight:600;margin:0 0 4px}
.groupes table{width:100%;border-collapse:collapse;font-size:12.5px;font-variant-numeric:tabular-nums}
.groupes th{font-weight:500;color:var(--muted);text-align:right;padding:4px 0 4px 8px;font-size:10px;text-transform:uppercase;letter-spacing:.08em}
.groupes th:first-child,.groupes td:first-child{text-align:left;padding-left:0}
.groupes td{border-top:1px solid var(--matcha-mid);padding:7px 0 7px 8px;text-align:right}
.groupes tr.clic{cursor:pointer}
.groupes tr.clic:hover td{color:var(--fraise-deep)}
.groupes tr.sel td{font-weight:600;color:var(--fraise-deep)}
.groupes .vide-g{color:var(--muted);font-size:12.5px;font-style:italic}
.filtre{font-size:12.5px;margin:0 0 10px}
.filtre button{min-height:28px;padding:2px 10px;font-size:11.5px;margin-left:6px}
.form.note input{width:100%}
@media(min-width:620px){.groupes{grid-template-columns:1fr 1fr}.form.note input{width:calc(33% - 6px)}}
.alerte{background:var(--fraise-soft);color:var(--fraise-deep);padding:12px 14px;font-size:12.5px;margin-top:20px;border-radius:14px}
@media(max-width:520px){.grand b{font-size:50px}.case b{font-size:26px}.cases{grid-template-columns:repeat(2,1fr)}}
</style></head><body><main>
${entete("Mes chiffres <em>Instagram</em>", "insta", cle, ou)}
<p class="maj" id="maj"></p>
<div id="app"></div>
</main>
<script id="d" type="application/json">${json}</script>
<script>
const T = JSON.parse(document.getElementById('d').textContent);
const D = T.donnees, H = T.abonnes || [];
const app = document.getElementById('app');
const nf = new Intl.NumberFormat('fr-BE');
const n = v => (v === null || v === undefined) ? '·' : nf.format(v);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const signe = v => (v > 0 ? '+' : '') + nf.format(v);
let onglet = 'reel', periode = 30, tri = 'vues', filtre = null;
const mediane = l => { if (!l.length) return null; const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
function groupes(posts) {
  const bloc = (titre, cle, valeur) => {
    const g = new Map();
    for (const p of posts) { const v = valeur(p); if (!v) continue; if (!g.has(v)) g.set(v, []); g.get(v).push(p); }
    const lignes = [...g.entries()].map(([v, l]) => ({ v, n: l.length, k: l.filter(p => (p.vues || 0) >= 2000).length, med: mediane(l.map(p => p.vues || 0)) }))
      .sort((a, b) => (b.k / b.n) - (a.k / a.n) || b.med - a.med);
    let h = '<div><h3>' + titre + '</h3>';
    if (!lignes.length) return h + '<p class="vide-g">Rien de noté pour l\\'instant.</p></div>';
    return h + '<table><tr><th></th><th>essais</th><th>2K+</th><th>vues médianes</th></tr>' + lignes.slice(0, 8).map(l => {
      const sel = filtre && filtre.cle === cle && filtre.val === l.v;
      return '<tr class="clic' + (sel ? ' sel' : '') + '" data-fc="' + cle + '" data-fv="' + esc(l.v) + '"><td>' + esc(l.v) + '</td><td>' + l.n + '</td><td>' + l.k + ' (' + Math.round(l.k / l.n * 100) + '%)</td><td>' + n(l.med) + '</td></tr>';
    }).join('') + '</table></div>';
  };
  return '<div class="groupes">' + bloc('Par format', 'format', p => p.format) + bloc('Par musique', 'musique', p => p.musique) +
    bloc('Musique ou son original', 'son', p => p.son) + bloc('Durée regardée', 'duree', p => p.duree_moyenne_s == null ? null : (p.duree_moyenne_s < 3 ? 'moins de 3 s' : p.duree_moyenne_s < 5 ? '3 à 5 s' : p.duree_moyenne_s < 8 ? '5 à 8 s' : '8 s et plus')) + '</div>';
}
function listeDe(cle) { return [...new Set(D.posts.map(p => p[cle]).filter(Boolean))].sort(); }

function courbe(points, couleur) {
  if (points.length < 2) return '';
  const min = Math.min(...points), max = Math.max(...points), w = 700, h = 90, e = (max - min) || 1;
  const xy = points.map((v, i) => [(i / (points.length - 1)) * w, h - 6 - ((v - min) / e) * (h - 14)]);
  return '<svg class="courbe" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><polyline fill="none" stroke="' + couleur +
    '" stroke-width="2" vector-effect="non-scaling-stroke" points="' + xy.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"/></svg>';
}
function barres(points) {
  if (!points.length) return '';
  const max = Math.max(1, ...points), w = 700, h = 90, pas = w / points.length;
  return '<svg class="courbe" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + points.map((v, i) => {
    const hh = Math.max(1, (v / max) * (h - 6));
    return '<rect x="' + (i * pas + 1).toFixed(1) + '" y="' + (h - hh).toFixed(1) + '" width="' + Math.max(1, pas - 2).toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="#6f8f4e"/>';
  }).join('') + '</svg>';
}
function jourCourt(j) { const [a, m, d] = j.split('-'); return d + '/' + m; }

function haut() {
  const c = D.compte, t = D.totaux_28j || {};
  let h = '<h2>Abonnés</h2><div class="grand"><b>' + n(c.abonnes) + '</b>';
  if (t.nouveaux_abonnes != null) {
    const net = (t.nouveaux_abonnes || 0) - (t.desabonnes || 0);
    h += '<span><span class="' + (net >= 0 ? 'plus' : 'moins') + '">' + signe(net) + '</span> sur 28 jours (' + n(t.nouveaux_abonnes) + ' arrivés, ' + n(t.desabonnes || 0) + ' partis)</span>';
  }
  h += '</div>';
  if (H.length >= 2) {
    h += courbe(H.map(x => x.n), '#e0566f') + '<div class="legende"><span>' + jourCourt(H[0].jour) + ' : ' + n(H[0].n) + '</span><span>' + jourCourt(H[H.length - 1].jour) + ' : ' + n(H[H.length - 1].n) + '</span></div>';
  } else {
    h += '<p class="maj">La courbe des abonnés se dessine à partir d\\'aujourd\\'hui, un point par jour.</p>';
  }
  h += '<h2>Les 28 derniers jours</h2><div class="cases">' + [
    ['Vues', t.views], ['Comptes touchés', t.reach], ['Interactions', t.total_interactions],
    ['Enregistrements', t.saves], ['Partages', t.shares], ['Visites du profil', t.profile_views],
  ].map(x => '<div class="case"><b>' + n(x[1]) + '</b><span>' + x[0] + '</span></div>').join('') + '</div>';
  const pj = (D.par_jour || []).filter(x => x.portee != null);
  if (pj.length) h += '<h2>Comptes touchés, jour par jour</h2>' + barres(pj.map(x => x.portee)) +
    '<div class="legende"><span>' + jourCourt(pj[0].jour) + '</span><span>' + jourCourt(pj[pj.length - 1].jour) + '</span></div>';
  return h;
}

function liste() {
  const depuis = periode ? Date.now() - periode * 86400000 : 0;
  let posts = D.posts.filter(p => new Date(p.date + 'Z').getTime() >= depuis);
  posts = onglet === 'essai' ? posts.filter(p => p.essai) : posts.filter(p => p.genre === onglet && !p.essai);
  posts.sort((a, b) => tri === 'date' ? (a.date < b.date ? 1 : -1) : ((b[tri] || 0) - (a[tri] || 0)));
  let h = '<h2>Ce qui marche</h2><div class="onglets">' +
    [['reel', 'Reels'], ['post', 'Posts'], ['essai', 'Reels d\\'essai']].map(o => '<button data-o="' + o[0] + '" class="' + (onglet === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>' +
    '<div class="choix">' + [[7, '7 jours'], [30, '30 jours'], [90, '90 jours'], [0, 'Tout']].map(o => '<button data-p="' + o[0] + '" class="' + (periode === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>' +
    '<div class="choix">' + [['vues', 'Vues'], ['enregistrements', 'Enregistrements'], ['partages', 'Partages'], ['portee', 'Portée'], ['date', 'Date']].map(o => '<button data-t="' + o[0] + '" class="' + (tri === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>';
  if (onglet === 'essai' && posts.length) {
    const gagnants = posts.filter(p => (p.vues || 0) >= 2000).length;
    const notes = posts.filter(p => p.accroche || p.format || p.musique).length;
    h += '<p class="resume">' + posts.length + ' essais sur la période, <b>' + gagnants + '</b> au-dessus de 2 000 vues. ' + notes + ' notés.</p>' + groupes(posts);
    if (filtre) {
      const duree = p => p.duree_moyenne_s == null ? null : (p.duree_moyenne_s < 3 ? 'moins de 3 s' : p.duree_moyenne_s < 5 ? '3 à 5 s' : p.duree_moyenne_s < 8 ? '5 à 8 s' : '8 s et plus');
      posts = posts.filter(p => (filtre.cle === 'duree' ? duree(p) : p[filtre.cle]) === filtre.val);
      h += '<p class="filtre">Seulement : <b>' + esc(filtre.val) + '</b><button data-fx="1">Tout montrer</button></p>';
    }
  }
  if (!posts.length) return h + '<div class="vide-msg">Rien sur cette période.</div>';
  h += posts.slice(0, 60).map(p => {
    const c = (k, nom, v) => '<span class="' + (tri === k ? 'tri' : '') + '"><b>' + n(v) + '</b> ' + nom + '</span>';
    const date = new Date(p.date + 'Z').toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' });
    const lien = '<a href="' + esc(p.lien) + '" target="_blank" rel="noopener noreferrer"';
    return '<div class="ligne">' + lien + '>' +
      (p.image ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(p.image) + '" alt="">' : '<span class="vide"></span>') + '</a>' +
      '<span>' + lien + ' style="text-decoration:none"><span class="texte">' + (esc(p.texte) || 'Sans texte') + '</span></a>' +
      '<span class="meta">' + date + (p.son ? ' · ' + p.son : '') + (p.duree_moyenne_s ? ' · regardé ' + String(p.duree_moyenne_s).replace('.', ',') + ' s en moyenne' : '') +
      ((p.essai && (p.vues || 0) >= 2000) ? '<span class="badge">2K+</span>' : '') +
      (p.corrige ? '<span class="corr">CHIFFRE DE L\\'APP</span>' : '') + '</span>' +
      ((p.accroche || p.format || p.musique) ? '<span class="notes">' + [p.accroche ? '<i>Accroche</i> « ' + esc(p.accroche) + ' »' : '', p.format ? '<i>Format</i> ' + esc(p.format) : '', p.musique ? '<i>Musique</i> ' + esc(p.musique) : ''].filter(Boolean).join(' · ') + '</span>' : '') +
      '<span class="chiffres">' + c('vues', 'vues', p.vues) + c('enregistrements', 'enreg.', p.enregistrements) + c('partages', 'partages', p.partages) + c('portee', 'portée', p.portee) + '<span><b>' + n(p.likes) + '</b> likes</span></span>' +
      (p.genre === 'reel' ? '<button class="edit" data-noter="' + esc(p.lien) + '">' + ((p.accroche || p.format || p.musique) ? 'Modifier mes notes' : 'Noter l\\'accroche, le format, la musique') + '</button> ' +
      '<span class="form note" data-fnote="' + esc(p.lien) + '" hidden>' +
      '<input placeholder="Accroche (le texte ou la phrase du début)" value="' + esc(p.accroche || '') + '">' +
      '<input list="dl-format" placeholder="Format" value="' + esc(p.format || '') + '">' +
      '<input list="dl-musique" placeholder="Musique" value="' + esc(p.musique || '') + '">' +
      '<button data-snote="' + esc(p.lien) + '">Enregistrer</button>' +
      '<span class="aide">Format et musique : tes réponses déjà tapées reviennent en proposition, pour que les reels se rangent ensemble.</span></span>' : '') +
      '<button class="edit" data-edit="' + esc(p.lien) + '">' + (p.corrige ? 'Modifier le chiffre de l\\'app' : 'Corriger avec le chiffre de l\\'app') + '</button>' +
      '<span class="form" data-form="' + esc(p.lien) + '" hidden>' +
      '<input inputmode="numeric" placeholder="Vues" value="' + (p.corrige && p.vues != null ? p.vues : '') + '">' +
      '<input inputmode="numeric" placeholder="Comptes touchés" value="' + (p.corrige && p.portee != null ? p.portee : '') + '">' +
      '<button data-save="' + esc(p.lien) + '">Enregistrer</button>' +
      '<span class="aide">Les chiffres de l\\'app, dans Voir les statistiques. Videz les deux cases pour revenir au chiffre de Meta' + (p.corrige ? ' (' + n(p.vues_meta) + ' vues)' : '') + '.</span>' +
      '</span></span></div>';
  }).join('');
  if (posts.length > 60) h += '<div class="vide-msg">Les 60 premiers sur ' + posts.length + '.</div>';
  return h;
}

function dessiner() {
  if (!D) { app.innerHTML = '<p>Aucun relevé pour l\\'instant.</p>'; return; }
  document.getElementById('maj').textContent = '@' + D.compte.pseudo + ' · relevé du ' + new Date(D.releve).toLocaleString('fr-BE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  app.innerHTML = '<datalist id="dl-format">' + listeDe('format').map(v => '<option value="' + esc(v) + '">').join('') + '</datalist>' +
    '<datalist id="dl-musique">' + listeDe('musique').map(v => '<option value="' + esc(v) + '">').join('') + '</datalist>' +
    haut() + '<div id="liste">' + liste() + '</div>' +
    ((D.alertes || []).length ? '<div class="alerte">Certains chiffres n\\'ont pas pu être lus : ' + esc(D.alertes.join(' ; ')) + '</div>' : '');
}
const CLE = new URLSearchParams(location.search).get('key') || '';
app.addEventListener('click', async e => {
  const tr = e.target.closest('tr[data-fc]');
  if (tr) {
    filtre = (filtre && filtre.cle === tr.dataset.fc && filtre.val === tr.dataset.fv) ? null : { cle: tr.dataset.fc, val: tr.dataset.fv };
    document.getElementById('liste').innerHTML = liste();
    return;
  }
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.fx) { filtre = null; document.getElementById('liste').innerHTML = liste(); return; }
  if (b.dataset.noter) {
    const f = [...document.querySelectorAll('[data-fnote]')].find(x => x.dataset.fnote === b.dataset.noter);
    if (f) { f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); }
    return;
  }
  if (b.dataset.snote) {
    const [a, fo, mu] = b.closest('.form').querySelectorAll('input');
    b.disabled = true; b.textContent = '...';
    try {
      const rep = await fetch('/insta/note?key=' + encodeURIComponent(CLE), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lien: b.dataset.snote, accroche: a.value, format: fo.value, musique: mu.value }) });
      if (!rep.ok) throw 0;
      const p = D.posts.find(x => x.lien === b.dataset.snote);
      if (p) { p.accroche = a.value.trim() || undefined; p.format = fo.value.trim() || undefined; p.musique = mu.value.trim() || undefined; }
      const y = window.scrollY; dessiner(); window.scrollTo(0, y);
    } catch { b.disabled = false; b.textContent = 'Réessayer'; }
    return;
  }
  if (b.dataset.edit) {
    const f = [...document.querySelectorAll('[data-form]')].find(x => x.dataset.form === b.dataset.edit);
    if (f) { f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); }
    return;
  }
  if (b.dataset.save) {
    const f = b.closest('.form'), [v, r] = f.querySelectorAll('input');
    const chiffre = s => s.value.replace(/[^0-9]/g, '');
    b.disabled = true; b.textContent = '...';
    try {
      const rep = await fetch('/insta/correction?key=' + encodeURIComponent(CLE), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lien: b.dataset.save, vues: chiffre(v), portee: chiffre(r) }) });
      if (!rep.ok) throw 0;
      location.reload();
    } catch { b.disabled = false; b.textContent = 'Réessayer'; }
    return;
  }
  if (b.dataset.o) { onglet = b.dataset.o; filtre = null; }
  if (b.dataset.p !== undefined) periode = Number(b.dataset.p);
  if (b.dataset.t) tri = b.dataset.t;
  document.getElementById('liste').innerHTML = liste();
});
dessiner();
</script></body></html>`;
}

// Media kit : un extrait public des chiffres, sans rien de prive (pas de pays,
// pas de villes, pas de reels d'essai). Lu par la page /en/media-kit du site.
export function kit(tout) {
  const d = tout.donnees;
  if (!d) return null;
  const t = d.totaux_28j || {};
  const pct = (lignes) => {
    const total = (lignes || []).reduce((s, l) => s + (l[1] || 0), 0) || 1;
    return (lignes || []).map((l) => [l[0], Math.round((l[1] / total) * 1000) / 10]);
  };
  const depuis = new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 16);
  const visibles = d.posts.filter((p) => p.genre === "reel" && !p.essai);
  const recents = visibles.filter((p) => p.date >= depuis);
  const trente = visibles.filter((p) => p.date >= new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 16));
  const moyenne = trente.length ? Math.round(trente.reduce((s, p) => s + (p.vues || 0), 0) / trente.length) : null;
  const ordreAges = ["13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
  return {
    releve: d.releve,
    abonnes: d.compte.abonnes,
    croissance_28j: t.nouveaux_abonnes != null ? (t.nouveaux_abonnes || 0) - (t.desabonnes || 0) : null,
    vues_28j: t.views ?? null,
    portee_28j: t.reach ?? null,
    interactions_28j: t.total_interactions ?? null,
    enregistrements_28j: t.saves ?? null,
    partages_28j: t.shares ?? null,
    visites_profil_28j: t.profile_views ?? null,
    vues_moyennes_reel_30j: moyenne,
    ages: pct((d.public && d.public.age) || []).sort((a, b) => ordreAges.indexOf(a[0]) - ordreAges.indexOf(b[0])),
    genres: pct((d.public && d.public.gender) || []),
    meilleurs_reels: recents
      .sort((a, b) => (b.vues || 0) - (a.vues || 0))
      .slice(0, 3)
      .map((p) => ({ texte: (p.texte || "").split(/\s#/)[0].slice(0, 90), vues: p.vues, lien: p.lien, date: p.date.slice(0, 10) })),
  };
}
