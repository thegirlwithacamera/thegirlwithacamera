// ─────────────────────────────────────────────────────────────
// Flux Instagram de la bande "Follow on Instagram" (accueil).
//
// Mise en place le 20/09 : la bande montrait cinq photos du site avec des
// liens de posts collés à la main. Elle montre maintenant les cinq derniers
// posts du compte.
//
// Depuis le 23/12, le site n'a plus de jeton Instagram à lui : il lit une
// adresse publique, en lecture seule, qui donne les derniers posts déjà
// visibles sur le profil (image, lien, légende). Si elle ne répond pas ou si
// une image est périmée, on retombe sur INSTAGRAM_FALLBACK : la bande garde
// l'allure qu'elle a toujours eue, l'accueil ne casse jamais.
// ─────────────────────────────────────────────────────────────

export type InstaTile = {
  src: string;
  href: string;
  alt: string;
  reel?: boolean;
};

// Les cinq vignettes d'avant, gardees comme filet de secours.
export const INSTAGRAM_FALLBACK: InstaTile[] = [
  { src: "/images/portfolio/hospitality/naturel-dorf-schonleitn/7.jpg", href: "https://www.instagram.com/p/DdDv9EIsJqX/", alt: "The pool at Naturel Hoteldorf Schönleitn" },
  { src: "/images/portfolio/hospitality/hotel-rathaus-wien/1.jpg", href: "https://www.instagram.com/p/DdO1LtrMUgC/", alt: "A morning at Hotel Rathaus Wein & Design, Vienna" },
  { src: "/images/journal/interrail/train-window.jpg", href: "https://www.instagram.com/p/DdTY_Rzscp-/", alt: "On the train across Europe" },
  { src: "/images/portfolio/travel/villach/5.jpg", href: "https://www.instagram.com/p/Dc0Au8aIaXM/", alt: "Villach, Carinthia" },
  { src: "/images/home/instagram/vending-machine-story.jpg", href: "https://www.instagram.com/p/DRaAAitjNuO/", alt: "A Vending Machine Story, by The Girl With A Camera" },
];

type Post = { image: string; lien: string; legende?: string };

const SOURCE = "https://tgwac-insta.thegirlwithacamera.workers.dev/derniers";

// Les adresses d'images d'Instagram periment (parametre oe, en hexadecimal).
// La page est gardee une heure : on demande une marge de six heures.
function encoreValable(src: string): boolean {
  const fin = parseInt(new URL(src).searchParams.get("oe") ?? "", 16) * 1000;
  return !(fin < Date.now() + 6 * 3600 * 1000);
}

// La legende sert de texte alternatif. On prend la premiere ligne, sans les
// hashtags, coupee court : c'est ce qu'un lecteur d'ecran doit entendre.
function altFromCaption(caption?: string): string {
  const first = (caption ?? "")
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !l.startsWith("#"));
  if (!first) return "A photograph by Sandrine Ceuppens on Instagram";
  const clean = first.replace(/#\S+/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return "A photograph by Sandrine Ceuppens on Instagram";
  return clean.length > 120 ? `${clean.slice(0, 117).trimEnd()}...` : clean;
}

export async function latestInstagramTiles(limit = 5): Promise<InstaTile[]> {
  try {
    const res = await fetch(SOURCE, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return INSTAGRAM_FALLBACK;

    const json: { posts?: Post[] } = await res.json();
    const tiles = (json.posts ?? [])
      .filter((p) => p.image && p.lien && encoreValable(p.image))
      .map((p): InstaTile => ({
        src: p.image,
        href: p.lien,
        alt: altFromCaption(p.legende),
        reel: p.lien.includes("/reel/"),
      }))
      .slice(0, limit);

    // La bande est dessinee pour cinq vignettes exactement (la cinquieme est
    // masquee sur mobile pour garder deux rangees de deux). Moins que ca,
    // c'est que la reponse est incomplete : on garde le filet.
    return tiles.length === limit ? tiles : INSTAGRAM_FALLBACK;
  } catch {
    return INSTAGRAM_FALLBACK;
  }
}
