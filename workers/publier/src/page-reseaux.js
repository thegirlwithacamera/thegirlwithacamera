// Sections YouTube et Threads ajoutees a la page Statistics (meme look que la partie Instagram).
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nf = new Intl.NumberFormat("en-GB");
const n = (v) => (v == null ? "·" : nf.format(v));
const jour = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function corpsYoutube(yt) {
  let h = "";
  h += "<h2>YouTube</h2>";
  if (yt.erreur) h += '<div class="vide-msg">YouTube could not be read: ' + esc(yt.erreur) + "</div>";
  else {
    h += '<div class="grand"><b>' + n(yt.abonnes) + "</b><span>subscribers</span></div>";
    h += '<div class="cases" style="margin-top:14px">' + [["Total views", yt.vues], ["Videos", yt.nb], ["Views, last 15 videos", yt.videos.reduce((s, v) => s + v.vues, 0)]]
      .map((x) => '<div class="case"><b>' + n(x[1]) + "</b><span>" + x[0] + "</span></div>").join("") + "</div>";
    h += "<h2>Latest Shorts</h2>" + (yt.videos.length ? yt.videos.map((v) =>
      '<div class="ligne"><a href="' + esc(v.lien) + '" target="_blank" rel="noopener noreferrer">' +
      (v.image ? '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(v.image) + '" alt="" style="object-fit:cover">' : '<span class="vide"></span>') + "</a>" +
      '<span><span class="texte">' + esc(v.titre) + '</span><span class="meta">' + jour(v.date) + '</span><span class="chiffres"><span class="tri"><b>' + n(v.vues) + "</b> views</span><span><b>" + n(v.likes) + "</b> likes</span><span><b>" + n(v.commentaires) + "</b> comments</span></span></span></div>").join("")
      : '<div class="vide-msg">No videos yet.</div>');
  }
  return h;
}

function corpsThreads(th) {
  let h = "";
  h += "<h2>Threads</h2>";
  if (th.erreur) h += '<div class="vide-msg">Threads could not be read: ' + esc(th.erreur) + "</div>";
  else {
    const t = th.totaux;
    if (t) {
      h += '<div class="grand"><b>' + n(t.followers_count) + "</b><span>followers</span></div>";
      h += "<h2>Last 28 days</h2><div class=\"cases\">" + [["Views", t.views], ["Likes", t.likes], ["Replies", t.replies], ["Reposts", t.reposts], ["Quotes", t.quotes]]
        .map((x) => '<div class="case"><b>' + n(x[1]) + "</b><span>" + x[0] + "</span></div>").join("") + "</div>";
    }
    if (th.manque) h += '<div class="alerte">Some Threads numbers need the insights permission (threads_manage_insights). Reconnect Threads with that permission to see views and likes. Detail: ' + esc(th.manque) + "</div>";
    h += "<h2>Latest posts</h2>" + (th.posts.length ? th.posts.map((p) =>
      '<div class="ligne"><span class="vide" style="display:grid;place-items:center;font:italic 22px var(--display);color:var(--fraise);background:var(--fraise-soft)">@</span>' +
      '<span><a href="' + esc(p.lien) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><span class="texte">' + (esc(p.texte) || "Photo or video post") + '</span></a><span class="meta">' + jour(p.date) + "</span>" +
      (p.views != null ? '<span class="chiffres"><span class="tri"><b>' + n(p.views) + "</b> views</span><span><b>" + n(p.likes) + "</b> likes</span><span><b>" + n(p.replies) + "</b> replies</span><span><b>" + n(p.reposts) + "</b> reposts</span></span>" : "") + "</span></div>").join("")
      : '<div class="vide-msg">No posts yet.</div>');
  }
  return h;
}

// Un onglet par reseau, chacun sur sa propre page (on ne descend pas dans la page pour changer de reseau).
export function navReseaux(actif, cle) {
  const k = encodeURIComponent(cle || "");
  const l = (id, url, nom) => '<a href="' + url + "?key=" + k + '"' + (id === actif ? ' class="ici" aria-current="page"' : "") + ">" + nom + "</a>";
  return '<nav class="liens sous" style="margin:-18px 0 26px">' + l("instagram", "/chiffres", "Instagram") + l("youtube", "/chiffres/youtube", "YouTube") +
    l("threads", "/chiffres/threads", "Threads") + l("tiktok", "/chiffres/tiktok", "TikTok") + l("pinterest", "/chiffres/pinterest", "Pinterest") + "</nav>";
}

const ATTENTE = {
  tiktok: "TikTok has to approve the app for real accounts (production access). You'll get an email from TikTok for Developers when it is approved, and the check planned for Wednesday 2 December looks at it too. Once it is approved, Claude adds your TikTok numbers here.",
  pinterest: "Pinterest has to approve Standard access. You'll get an email from Pinterest when it is approved, and the check planned for Wednesday 2 December looks at it too. Once it is approved, Claude adds your Pinterest numbers here.",
};

export function pageReseau(reseau, donnees, cle, { POLICES, BASE, CSS_CHIFFRES, entete }) {
  const titres = { youtube: "YouTube", threads: "Threads", tiktok: "TikTok", pinterest: "Pinterest" };
  let corps;
  if (reseau === "youtube") corps = corpsYoutube(donnees);
  else if (reseau === "threads") corps = corpsThreads(donnees);
  else corps = '<h2>' + titres[reseau] + '</h2><div class="alerte" style="margin-top:0">Waiting for approval. ' + ATTENTE[reseau] + "</div>";
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">' +
    "<title>Statistics \u00b7 " + titres[reseau] + "</title>" + POLICES + "<style>" + BASE + CSS_CHIFFRES + "</style></head><body><main>" +
    entete("insta", cle, "publier") + navReseaux(reseau, cle) + corps + "</main></body></html>";
}
