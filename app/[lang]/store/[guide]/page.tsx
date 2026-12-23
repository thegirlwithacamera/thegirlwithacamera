import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Display, PageHead } from "../../components/editorial";
import { productJsonLd } from "@/lib/product-jsonld";
import { pageMeta } from "@/lib/seo";
import s from "../pack-101/presets.module.css";
import st from "../street/street.module.css";
import { GUIDES } from "../guides";

// Ajout du 23/12 : une seule page du guide, l'introduction (choix de Sandrine, 23/12 :
// ne pas reveler le contenu ; public/store/<slug>-page-1.jpg, 910 px, entiere), le pack qui le contient et les
// questions avant d'acheter. Les packs n'ont pas d'extrait.
const PACKS = ["beginner-pack", "build-pack"];
const IN_PACK: Record<string, string> = {
  "claude-101": "beginner-pack", "claude-ecosystem": "beginner-pack",
  "content-studio": "build-pack", "replace-manychat": "build-pack", "claude-studio": "build-pack",
  "replace-postiz": "build-pack", "live-media-kit": "build-pack",
};
const FAQ = [
  ["Do I need to know how to code?", "No. You describe what you want in normal words, and the guide gives you the exact prompts to give Claude."],
  ["Is it up to date?", "Yes. This is the December 2026 edition."],
  ["Which language is it in?", "English."],
  ["How do I get it?", "Right after you pay, as a download and by email. Payment and delivery go through Gumroad."],
];

// Pages des guides Claude (une seule page pour tous, les donnees sont dans guides.ts).
interface Props {
  params: Promise<{ lang: "fr" | "en"; guide: string }>;
}

export function generateStaticParams() {
  return GUIDES.flatMap((g) => [{ lang: "fr", guide: g.slug }, { lang: "en", guide: g.slug }]);
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, guide } = await params;
  const g = GUIDES.find((x) => x.slug === guide);
  if (!g) return {};
  return pageMeta({ lang, path: `/store/${g.slug}`, title: g.name, description: `${g.name}: ${g[lang].lede}`, image: `/store/${g.slug}.jpg` });
}

export default async function GuidePage({ params }: Props) {
  const { lang, guide } = await params;
  const g = GUIDES.find((x) => x.slug === guide);
  if (!g) notFound();
  const t = g[lang];
  const url = `https://shop.thegirlwithacamera.com/l/${g.slug}`;
  const fr = lang === "fr";
  const isPack = PACKS.includes(g.slug);
  const pack = GUIDES.find((x) => x.slug === IN_PACK[g.slug]);
  const buy = fr ? `Acheter · ${g.price}` : `Buy · ${g.price}`;
  const format = t.files ?? (fr ? `Guide PDF · ${g.pages} pages` : `PDF guide · ${g.pages} pages`);
  const note = fr ? "Téléchargement immédiat · en anglais" : "Instant download · in English";
  const Buy = () => (
    <a className={`gumroad-button ${s.buy}`} href={url} data-gumroad-overlay-checkout="true">{buy}</a>
  );
  return (
    <main>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="afterInteractive" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd({ path: `/store/${g.slug}`, name: g.name, description: g.en.lede, price: g.price, images: [`/store/${g.slug}.jpg`] }) }} />
      <div className={s.container}>
        <PageHead eyebrow={t.tagline} title={g.name} meta={[format, fr ? "En anglais" : "In English", g.price]} lede={t.lede}>
          <div>
            <Buy />
            <p className={s.buyNote}>{note}</p>
          </div>
        </PageHead>
        <div className={s.singleSlider}>
          <img src={`/store/${g.slug}.jpg`} alt={g.name} loading="lazy" style={{ width: "100%", display: "block" }} />
        </div>
        <section style={{ marginTop: "56px" }}>
          <Display size="m" as="h2">{fr ? "Dedans" : "Inside"}</Display>
          <ul className={s.insideList}>
            {t.inside.map((item) => (<li key={item}>{item}</li>))}
          </ul>
        </section>
        {!isPack && (
          <section className={st.section}>
            <Display size="m" as="h2">A page from the guide</Display>
            <div className={st.pages} style={{ gridTemplateColumns: "1fr", maxWidth: "420px" }}>
              {[1].map((n) => (
                <a key={n} href={`/store/${g.slug}-page-${n}.jpg`} target="_blank" rel="noopener" aria-label={`A page of ${g.name} (opens larger)`}>
                  <img src={`/store/${g.slug}-page-${n}.jpg`} alt={`A page of the guide ${g.name}`} width={910} height={1288} loading="lazy" />
                </a>
              ))}
            </div>
          </section>
        )}
        {pack && (
          <section className={st.section}>
            <Display size="m" as="h2">{`Also in the ${pack.name}`}</Display>
            <p className={st.text}>
              {pack.en.lede} {pack.price} for the pack, {pack.en.files?.split(" · ")[1]}. <a href={`/${lang}/store/${pack.slug}`}>See the {pack.name}</a>
            </p>
          </section>
        )}
        <section className={st.section}>
          <Display size="m" as="h2">Before you buy</Display>
          <dl className={st.list}>
            {FAQ.map(([q, a]) => (
              <div key={q}><dt>{q}</dt><dd>{a}</dd></div>
            ))}
          </dl>
        </section>
        <div className={s.outro}>
          <Buy />
          <Display size="m" as="p" italic>{fr ? "Une question avant d'acheter ?" : "A question before buying?"}</Display>
          <p className={s.buyNote}><a href={`/${lang}/about#contact`} style={{ color: "inherit" }}>{fr ? "Écris-moi" : "Write me"}</a></p>
        </div>
      </div>
    </main>
  );
}
