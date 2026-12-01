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
    box: { front: "/store/street-box-front.jpg", spine: "/store/street-box-spine.jpg", color: "#7a1f2b", edge: "#7a1f2b", depth: 0.18, delay: 0 },
  },
  {
    slug: "shy",
    image: "/store/shy.jpg",
    name: "Shy With A Camera",
    meta: { fr: "Le guide street pour les timides · 12 €", en: "The shy street guide · 12 €" },
    alt: "Shy With A Camera, the street photography guide for shy people",
    box: { front: "/store/shy-box-front.jpg", spine: "/store/shy-box-spine.jpg", color: "#7a1f2b", edge: "#efe7d8", depth: 0.13, delay: -3.5 },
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
    trust: ["Téléchargement immédiat", "Remboursement sous 7 jours", "Guides en anglais"],
    faqTitle: "Avant d'acheter",
    faq: [
      ["Comment je reçois mon achat ?", "Tout de suite après le paiement, par téléchargement et par e-mail. Le paiement et la livraison passent par Gumroad."],
      ["Et si ça ne me convient pas ?", "Écris-moi dans les 7 jours et je te rembourse."],
      ["Street marche avec quoi ?", "Avec Lightroom Classic et avec Lightroom sur téléphone. Le guide PDF livré avec explique l'installation pas à pas."],
      ["Je dois savoir coder pour les guides Claude ?", "Non. Claude écrit le code. Les guides te donnent les demandes exactes à lui faire, étape par étape."],
      ["Quelle différence entre un pack et les guides à l'unité ?", "Un pack contient les mêmes guides, moins cher. La page de chaque pack indique ce qu'il contient et le prix des guides à l'unité."],
    ],
  },
  en: {
    title: "My presets and whatever comes next. *Made with the same care as my photos.*",
    trust: ["Instant download", "7 day refund", "Guides in English"],
    faqTitle: "Before you buy",
    faq: [
      ["How do I get my purchase?", "Right after you pay, as a download and by email. Payment and delivery go through Gumroad."],
      ["What if it is not for me?", "Write to me within 7 days and I refund you."],
      ["What does Street work with?", "Lightroom Classic and Lightroom on your phone. The PDF guide that comes with it explains the install step by step."],
      ["Do I need to code for the Claude guides?", "No. Claude writes the code. The guides give you the exact requests to make, step by step."],
      ["What is the difference between a pack and the single guides?", "A pack holds the same guides for less. Each pack page lists what is inside and what the guides cost one by one."],
    ],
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
        <ul className={s.trust}>
          {t.trust.map((x) => (<li key={x}>{x}</li>))}
        </ul>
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
        <section className={s.faq}>
          <h2 className={s.faqTitle}>{t.faqTitle}</h2>
          {t.faq.map(([q, a]) => (
            <div key={q} className={s.faqItem}>
              <h3>{q}</h3>
              <p>{a}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
