import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "../components/editorial";
import { pageMeta } from "@/lib/seo";
import ProductBox from "./ProductBox";
import s from "./store.module.css";
import { CAT_COLOR, GUIDES } from "./guides";

// Boutique : chaque produit s'affiche par son packshot, le detail (sliders,
// achat) vit sur sa propre page. Concue pour accueillir les prochains
// produits : ajouter une entree dans PRODUCTS suffit.

const PRODUCTS = [
  {
    slug: "street",
    image: "/store/street.jpg",
    name: "Street",
    meta: { fr: "Le preset signature · 9 €", en: "The signature preset · 9 €" },
    alt: "Street, the signature Lightroom preset",
    box: { front: "/store/street-box-front.jpg", spine: "/store/street-box-spine.jpg", color: "#b02c1e", edge: "#b02c1e", depth: 0.15, delay: 0 },
  },
  {
    slug: "shy",
    image: "/store/shy.jpg",
    name: "Shy With A Camera",
    meta: { fr: "Le guide street pour les timides · 12 €", en: "The shy street guide · 12 €" },
    alt: "Shy With A Camera, the street photography guide for shy people",
    box: { front: "/store/shy-box-front.jpg", spine: "/store/shy-box-spine.jpg", color: "#1c3a2c", edge: "#efe7d8", depth: 0.07, delay: -3.5 },
  },
];

const ALL = [
  ...PRODUCTS,
  ...GUIDES.map((g, i) => ({
    slug: g.slug,
    image: `/store/${g.slug}.jpg`,
    name: g.name,
    meta: { fr: `${g.fr.tagline} · ${g.price}`, en: `${g.en.tagline} · ${g.price}` },
    alt: g.name,
    box: { front: `/store/${g.slug}-box-front.jpg`, spine: `/store/${g.slug}-box-spine.jpg`, color: CAT_COLOR[g.cat], edge: "#efe7d8", depth: g.depth, delay: -(i % 4) * 1.75 },
  })),
];

interface Props {
  params: Promise<{ lang: "fr" | "en" }>;
}

const content = {
  fr: {
    title: "Mes presets et la suite. *Faits avec le même soin que mes photos.*",
  },
  en: {
    title: "My presets and whatever comes next. *Made with the same care as my photos.*",
  },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return pageMeta({
    lang,
    path: "/store",
    title: "Store",
    description:
      lang === "fr"
        ? "La boutique de Sandrine Ceuppens : presets Lightroom, guides et guides Claude pour créateurs."
        : "Sandrine Ceuppens' store: Lightroom presets, guides and Claude guides for creators.",
    image: "/store/street.jpg",
  });
}

export default async function StorePage({ params }: Props) {
  const { lang } = await params;
  const t = content[lang];

  return (
    <main>
      <section className={s.banner}>
        <img
          src="/presets101/street-after.jpg"
          alt="A street photo edited with Street, the signature preset"
        />
        <span className={s.bannerVeil} aria-hidden="true" />
        <p className={s.bannerWord}>The Store</p>
      </section>
      <div className={s.container}>
        <PageHead title={t.title} />
        <div className={s.grid}>
          {ALL.map((p) => (
            <Link key={p.slug} href={`/${lang}/store/${p.slug}`} className={s.card}>
              <ProductBox
                front={p.box.front}
                spine={p.box.spine}
                alt={p.alt}
                color={p.box.color}
                edge={p.box.edge}
                depth={p.box.depth}
                delay={p.box.delay}
              />
              <span className={s.cardName}>{p.name}</span>
              <span className={s.cardMeta}>{p.meta[lang]}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
