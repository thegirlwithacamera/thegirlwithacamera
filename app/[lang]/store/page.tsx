import type { Metadata } from "next";
import Cover from "../components/Cover";
import { PageHead } from "../components/editorial";
import { pageMeta } from "@/lib/seo";
import StoreGrid, { type StoreItem } from "./StoreGrid";
import s from "./store.module.css";
import { CAT_COLOR, GUIDES } from "./guides";

// Boutique : chaque produit s'affiche par sa boite, le detail et l'achat
// vivent sur sa propre page. Refaite le 23/12 (Sandrine) : tout est centre,
// un filtre par type de produit, des questions qui se deplient. Le site est
// en anglais seulement (middleware.ts renvoie /fr vers /en).

const STREET_BOX = { front: "/store/street-box-front.jpg", spine: "/store/street-box-spine.jpg", color: "#7a1f2b", edge: "#7a1f2b", depth: 0.18, delay: 0 };
const SHY_BOX = { front: "/store/shy-box-front.jpg", spine: "/store/shy-box-spine.jpg", color: "#7a1f2b", edge: "#efe7d8", depth: 0.13, delay: -3.5 };
const PACK_BOX = { front: "/store/street-shy-pack-box-front.jpg", spine: "/store/street-shy-pack-box-spine.jpg", color: "#7a1f2b", edge: "#efe7d8", depth: 0.18, delay: -1.75 };

const ITEMS: StoreItem[] = [
  { key: "street", href: "/en/store/street", name: "Street", meta: "The signature preset", price: "9 €", type: "preset", box: STREET_BOX },
  { key: "shy", href: "/en/store/shy", name: "Shy With A Camera", meta: "The shy street guide", price: "12 €", type: "photo", box: SHY_BOX },
  { key: "street-shy", href: "/en/store/street-shy", name: "Street + Shy", meta: "The preset and the guide", price: "17 €", type: "pack", box: PACK_BOX },
  ...GUIDES.map((g, i): StoreItem => ({
    key: g.slug,
    href: `/en/store/${g.slug}`,
    name: g.name,
    meta: g.en.tagline,
    price: g.price,
    type: g.slug.endsWith("-pack") ? "pack" : "claude",
    box: { front: `/store/${g.slug}-box-front.jpg`, spine: `/store/${g.slug}-box-spine.jpg`, color: CAT_COLOR[g.cat], edge: "#efe7d8", depth: g.depth, delay: -(i % 4) * 1.75 },
  })),
];

const FAQ = [
  ["How do I get my purchase?", "Right after you pay, as a download and by email. Payment and delivery go through Gumroad."],
  ["Can I get a refund?", "Yes, within 7 days of your purchase. Write to hello@thegirlwithacamera.com with the email address you used to pay."],
  ["Which language are the guides in?", "English. Shy With A Camera also has a recap page in French."],
  ["What does Street work with?", "Lightroom and Lightroom Classic on your computer, and the free Lightroom app on your phone. The PDF guide that comes with it explains the install step by step."],
  ["Do I need to code for the Claude guides?", "No. Claude writes the code. The guides give you the exact requests to make, step by step."],
  ["What is in a pack?", "The same products as one by one, for less. Each pack lists what is inside."],
];

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    lang: "en",
    path: "/store",
    title: "Store",
    description: "Sandrine Ceuppens' store: Lightroom presets, guides and Claude guides for creators.",
    image: "/store/street.jpg",
  });
}

export default function StorePage() {
  return (
    <main>
      {/* Couverture comme About et Blog, avec une vitrine de Vienne en
          entier (demande de Sandrine, 23/12 : elle n'aimait pas l'ancienne). */}
      <Cover images={["/images/journal/vienna/shop-window.jpg"]} label="A man looking at books outside a shop in Vienna" title="Store" whole />
      <div className={s.container}>
        <PageHead as="h2" title="Presets and guides. *Made with the same care as my photos.*" />
        <StoreGrid items={ITEMS} />
        <section className={s.faq}>
          <h2 className={s.faqTitle}>Before you buy</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className={s.faqItem}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
      </div>
    </main>
  );
}
