import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Display, PageHead } from "../../components/editorial";
import { pageMeta } from "@/lib/seo";
import s from "../pack-101/presets.module.css";
import { GUIDES } from "../guides";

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
  const buy = fr ? `Acheter · ${g.price}` : `Buy · ${g.price}`;
  const format = t.files ?? (fr ? `Guide PDF · ${g.pages} pages` : `PDF guide · ${g.pages} pages`);
  const note = fr ? "Téléchargement immédiat · en anglais · remboursement sous 7 jours" : "Instant download · in English · 7 day refund";
  const Buy = () => (
    <a className={`gumroad-button ${s.buy}`} href={url} data-gumroad-overlay-checkout="true">{buy}</a>
  );
  return (
    <main>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="afterInteractive" />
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
        <div className={s.outro}>
          <Buy />
          <Display size="m" as="p" italic>{fr ? "Une question avant d'acheter ?" : "A question before buying?"}</Display>
          <p className={s.buyNote}><a href={`/${lang}/about#contact`} style={{ color: "inherit" }}>{fr ? "Écris-moi" : "Write me"}</a></p>
        </div>
      </div>
    </main>
  );
}
