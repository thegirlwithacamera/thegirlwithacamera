// Marketing tab of The Girl with a Camera Studio: what each kind of brand buys, hooks, this week's trends, pitch videos.
// Content written by Claude from public sources (links under each part). Updated by hand; date in DONNEES.maj.
import { POLICES, BASE, entete } from "../../links/src/theme.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

export const DONNEES = {
  maj: "28 November 2026",
  marques: [
    {
      id: "hotels", nom: "Hotels", sous: "Hotels, boutique stays, guesthouses",
      achete: "Vertical video they can post and run as ads, with the rights to use it, and the feeling of being there. They want bookings, not likes.",
      formats: ["Room reveal or arrival, filmed as the guest sees it", "A day in the hotel, morning to night", "Staff and the people behind the place, not only empty rooms", "Calm, slow “hushpitality” clips: rest, light, quiet"],
      accroches: ["This is your sign to book a slow weekend", "I found the quietest room in [city]", "What 5 a.m. looks like at [hotel]", "The detail nobody photographs here"],
      angle: "You film like a photographer: early light, real people, no influencer tricks. Hotels get footage that looks like their best photos, moving.",
      pitch: "15 s “from 5 a.m. to breakfast”: empty street outside, the room in first light, the breakfast table, the door closing.",
      sources: [["Sendible, hotel social media 2026", "https://www.sendible.com/insights/social-media-marketing-strategy-for-hotels"], ["Mews, hotel video marketing", "https://www.mews.com/en/blog/hotel-video-marketing"], ["Sojern, 14 strategies for 2026", "https://www.sojern.com/blog/hotel-social-media-marketing-14-strategies-for-2026"]],
    },
    {
      id: "tourisme", nom: "Tourism boards", sous: "Cities, regions, tourism offices",
      achete: "Creator content that feels like a friend's tip, filmed on location, that they can share on their own channels. More and more of their budget goes to creators rather than agencies.",
      formats: ["The lesser-known side of a famous place", "Getting there: trains, the journey itself", "Local people and small places", "Short series: one place, several episodes"],
      accroches: ["Everyone goes to [famous place]. I went to [other place].", "[Region] has a [surprise]. Most people never see it.", "One street in [city], at 5 a.m.", "The train that takes you to [place]"],
      angle: "Your Graz and Villach work, plus the Japan series, show you can make a region look like a discovery. You bring photos and film from the same trip.",
      pitch: "The Kyoto by the Sea example below: one region, one surprise, 13 seconds.",
      sources: [["Simpleview, content shifts in EMEA 2026", "https://www.simpleviewinc.com/blog/stories/post/beyond-reach-beyond-convention-content-shifts-in-emea-in-2026/"], ["Bizcommunity, creator-led travel discovery", "https://www.bizcommunity.com/article/tiktok-shifts-destination-marketing-towards-creator-led-travel-discovery-178766a"], ["Skift, creators for destinations", "https://skift.com/?p=550080"]],
    },
    {
      id: "materiel", nom: "Camera gear", sous: "Cameras, drones, action cams, accessories",
      achete: "Proof that the product makes beautiful images in real life. Brands like Fujifilm now mix product and travel: the camera shown inside a real trip.",
      formats: ["The result first, then the camera", "Settings and recipes, shot by shot", "Same place, two cameras or two years", "What's in my camera bag"],
      accroches: ["Shot on [camera], straight out of camera", "My exact settings for this photo", "I took one camera to Japan for three weeks", "The setting I change before every street photo"],
      angle: "You already work with Ricoh, Pentax and Insta360, and your trial reels show what works on your account. You show the camera through the photos, not through specs.",
      pitch: "“One camera, one trip”: 8 photos, each with its settings in small text, ending on the camera in your hand.",
      sources: [["B&T, Fujifilm Lens of Australia", "https://www.bandt.com.au/fujifilm-launches-creator-led-platform-lens-of-australia-via-we-are-different/"], ["Collabstr, why brands buy content", "https://collabstr.com/blog/creator-marketing"]],
    },
    {
      id: "sacs", nom: "Bags, fashion, travel", sous: "Bags, clothing, luggage, trains and transport",
      achete: "Their product inside a real journey. Luggage brands are moving money to creators and short video, with packing, travel tips and the product in use.",
      formats: ["What's in my bag, opened flat", "Packing for a trip, one bag only", "The bag through a whole day of shooting", "The journey itself: train, platform, window seat"],
      accroches: ["Everything I carry to shoot a city", "One bag, three weeks in Japan", "Romanticising the journey, not the destination", "What a photographer actually packs"],
      angle: "What She Carries is already this idea, done with taste. Sandqvist and Fjällräven show you can do it for brands.",
      pitch: "“What I carry at 5 a.m.”: the bag opened flat, each item, then the bag on your shoulder in an empty street.",
      sources: [["Modern Retail, Travelpro invests in creators", "https://www.modernretail.co/marketing/brands-briefing-40-year-old-travelpro-invests-in-video-creators-to-compete-with-beis-away-and-other-digitally-native-players/"], ["Modash, bag brands and creators", "https://www.modash.io/blog/handbag-influencer-marketing"]],
    },
  ],
  accroches: {
    regles: [
      "The first frame has to work with the sound off: people decide in about one to three seconds.",
      "Don't open on the drone shot: it is a nice middle shot, not a hook.",
      "Cost and “is it worth it” hooks match what people search when they plan a trip.",
      "Short and aesthetic (10 to 20 s) or useful and longer (20 to 45 s), not in between.",
    ],
    familles: [
      ["The other place", ["Everyone goes to X. I went to Y.", "Skip X. Go to Y.", "The quiet side of X"]],
      ["The surprise", ["X has a sea. Nobody told you.", "This is not where you think it is", "Guess the city"]],
      ["Time", ["Same spot, one year apart", "X at 5 a.m. vs at noon", "I feel like I haven't done much this year…"]],
      ["The how", ["My exact settings for this photo", "How I shoot strangers without asking twice", "One street, ten photos"]],
      ["Worth it?", ["Is X worth it?", "What X really costs", "I paid for X so you don't have to"]],
    ],
    sources: [["BlitzCut, travel reel hooks 2026", "https://blitzcutai.com/blog/travel-creator-reel-hooks-2026"], ["BlitzCut, what makes a hook work", "https://blitzcutai.com/blog/what-makes-a-reel-hook-viral"], ["SocialPilot, reel hooks", "https://www.socialpilot.co/blog/instagram-reel-hooks"]],
  },
  semaine: {
    instagram: [
      ["Coming Up Roses, Harry Styles", "“I feel like I haven't done much this year”: a year recap, month by month. Your 2026 trips fit perfectly."],
      ["November, Past Day", "November photo dump, seasonal reflection. A carousel or a slow photo reel."],
      ["Time, Pink Floyd", "One of the most used songs on Reels this month."],
      ["Christmas Market, Eoneun", "Cozy holiday corners and shop windows: Christmas markets in Brussels or Vienna."],
      ["The Blue Danube Waltz", "Treating ordinary moments like a grand ballet: street scenes, trams, people crossing."],
    ],
    tiktok: [
      ["Same spot, years apart", "Two photos of the same place, years apart. You already have Japan 2025 vs 2026."],
      ["“A random day in” recaps", "One random day per month, to recap the year."],
      ["This is your sign", "For anything people book: hotels, trips, tables. Good for hotel pitches."],
      ["Me versus my feed", "The candid moment next to the polished version: behind the shot vs the photo."],
    ],
    note: "Some songs are not available on business accounts. If one is missing in your app, pick the closest one in the Instagram library.",
    sources: [["Later, Instagram Reels trends", "https://later.com/blog/instagram-reels-trends/"], ["SocialPilot, trending audio this week", "https://www.socialpilot.co/blog/instagram-reels-trends"], ["CreatorDB, trending audio", "https://creatordb.app/free-tools/trending-instagram-audio/"], ["Later, TikTok trends", "https://later.com/blog/tiktok-trends/"], ["SocialPilot, TikTok trends", "https://www.socialpilot.co/blog/tiktok-trends"], ["Postdom, TikTok trends this week", "https://postdom.com/blog/tiktok-trends"]],
  },
  pitchs: [
    { titre: "Kyoto by the Sea", pour: "Tourism board", video: "umi_no_kyoto.mp4", duree: "13 s",
      texte: "Hook “Kyoto has a sea. Most people never see it.”, then Ine's boathouses, the train driver, the Kyoto by the Sea train, the station, and a white end card: “A proposal for Kyoto by the Sea”. No logo. Music: Snowfall by Asher Fulero, from the YouTube Audio Library (free, no attribution needed).",
      statut: "Draft" },
  ],
  idees: ["Hotel: “from 5 a.m. to breakfast” (needs hotel footage)", "Camera: “one camera, one trip” with settings", "Bag: “what I carry at 5 a.m.”"],
};

export function pageMarketing(cle) {
  const D = DONNEES, k = encodeURIComponent(cle || "");
  const liens = (l) => '<p class="src">Read more: ' + l.map(([t, u]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + "</a>").join(" · ") + "</p>";
  const puces = (l) => "<ul>" + l.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
  const marques = D.marques.map((m) =>
    '<article class="carte" id="' + m.id + '"><h3>' + esc(m.nom) + '</h3><p class="sous">' + esc(m.sous) + "</p>" +
    "<h4>What they buy</h4><p>" + esc(m.achete) + "</p>" +
    "<h4>Formats that work now</h4>" + puces(m.formats) +
    "<h4>Hooks to try</h4>" + puces(m.accroches) +
    '<h4>Your angle</h4><p class="angle">' + esc(m.angle) + "</p>" +
    "<h4>Pitch video idea</h4><p>" + esc(m.pitch) + "</p>" + liens(m.sources) + "</article>").join("");
  const familles = D.accroches.familles.map(([t, l]) => '<div class="famille"><h4>' + esc(t) + "</h4>" + puces(l) + "</div>").join("");
  const ligne = ([a, b]) => '<div class="son"><b>' + esc(a) + "</b><span>" + esc(b) + "</span></div>";
  const pitchs = D.pitchs.map((p) =>
    '<article class="pitch"><video controls playsinline preload="metadata" src="/marketing/media/' + esc(p.video) + "?key=" + k + '"></video><div>' +
    '<p class="sous">' + esc(p.pour) + " · " + esc(p.duree) + ' · <span class="st">' + esc(p.statut) + "</span></p><h3>" + esc(p.titre) + "</h3><p>" + esc(p.texte) + "</p></div></article>").join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>Marketing · The Girl with a Camera Studio</title>
${POLICES}
<style>
${BASE}
.lead{color:var(--muted);max-width:60ch;margin:-14px 0 18px}
.sous-nav{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.sous-nav a{font:500 12.5px var(--body);color:var(--muted);text-decoration:none;padding:5px 12px;border-radius:999px;background:var(--matcha-soft)}
.sous-nav a:hover{color:var(--fraise-deep)}
.maj{font-size:12px;color:var(--muted)}
.grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
.carte{background:var(--matcha-soft);border-radius:22px;padding:22px 22px 16px}
.carte h3,.pitch h3{font-family:var(--display);font-weight:500;font-size:30px;line-height:1.05;margin:0;color:var(--matcha-deep)}
.sous{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--fraise);font-weight:600;margin:4px 0 6px}
h4{font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:600;margin:16px 0 4px}
ul{margin:0;padding-left:18px}li{margin:2px 0}
.carte p{margin:0}.angle{font-family:var(--display);font-size:19px;line-height:1.25;color:var(--ink)}
.src{font-size:11.5px;color:var(--muted);margin-top:16px!important}.src a{color:var(--fraise-deep)}
.regles{background:var(--fraise-soft);border-radius:18px;padding:14px 18px 14px 34px;margin:0 0 16px}
.familles{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.famille{border:1px solid var(--line);border-radius:18px;padding:14px 16px}.famille h4{margin-top:0;color:var(--fraise)}
.colonnes{display:grid;grid-template-columns:1fr 1fr;gap:24px}@media(max-width:800px){.colonnes{grid-template-columns:1fr}}
.colonnes h3{font-family:var(--display);font-weight:500;font-size:24px;margin:0 0 6px;color:var(--matcha-deep)}
.son{display:grid;gap:2px;padding:10px 0;border-top:1px solid var(--line)}.son b{font-weight:600}.son span{color:var(--muted);font-size:13.5px}
.note{font-size:12.5px;color:var(--fraise-deep);background:var(--fraise-soft);border-radius:12px;padding:8px 12px;margin-top:12px}
.pitch{display:grid;grid-template-columns:220px 1fr;gap:22px;align-items:start;background:var(--matcha-soft);border-radius:22px;padding:18px}
@media(max-width:620px){.pitch{grid-template-columns:1fr}}
.pitch video{width:100%;aspect-ratio:9/16;border-radius:14px;background:#000}
.st{background:var(--panel);color:var(--matcha-deep);border-radius:999px;padding:1px 8px}
.idees{color:var(--muted)}
</style></head><body><main>
${entete("marketing", cle, "publier")}
<p class="lead">What each kind of brand buys, the hooks and trends that work right now, and example videos to pitch with.</p>
<nav class="sous-nav"><a href="#marques">By brand</a><a href="#accroches">Hooks</a><a href="#semaine">This week</a><a href="#pitchs">Pitch videos</a></nav>
<p class="maj">Updated ${esc(D.maj)}</p>
<h2 id="marques">By brand</h2><div class="grille">${marques}</div>
<h2 id="accroches">Hooks</h2><ul class="regles">${D.accroches.regles.map((r) => "<li>" + esc(r) + "</li>").join("")}</ul>
<div class="familles">${familles}</div>${liens(D.accroches.sources)}
<p class="maj">Your own results by format and music are in <a href="/chiffres?key=${k}">Statistics</a>.</p>
<h2 id="semaine">This week</h2>
<div class="colonnes"><div><h3>Instagram sounds</h3>${D.semaine.instagram.map(ligne).join("")}</div><div><h3>TikTok formats</h3>${D.semaine.tiktok.map(ligne).join("")}</div></div>
<p class="note">${esc(D.semaine.note)}</p>${liens(D.semaine.sources)}
<h2 id="pitchs">Pitch videos</h2>${pitchs}
<h4>Next ideas</h4>${puces(D.idees).replace("<ul>", '<ul class="idees">')}
</main></body></html>`;
}
