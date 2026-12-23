import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Display, PageHead } from "../../components/editorial";
import { productJsonLd } from "@/lib/product-jsonld";
import { pageMeta } from "@/lib/seo";
import BeforeAfter from "../pack-101/BeforeAfter";
import { SHY, STREET, STREET_SHY } from "../photo-products";
import ProductBox from "../ProductBox";
import p from "../pack-101/presets.module.css";
import s from "../street/street.module.css";

// Pack Street + Shy, sur le modele de la page Street. Il a sa page depuis le
// 23/12 pour entrer dans le catalogue Pinterest, qui veut une page par produit
// avec le meme prix. Le site est en anglais seulement (middleware.ts).

const SLIDERS = ["", "-2", "-3"] as const;

const FAQ = [
  ["Do I need a Ricoh?", "No. Street works on any photo you open in Lightroom, and the guide applies to any camera, your phone included."],
  ["Do I need to pay for Lightroom?", "No. The mobile version of Street works with the free Lightroom app."],
  ["Which language is it in?", "English. Shy With A Camera also has a recap page in French."],
  ["How do I get it?", "Right after you pay, as a download and by email. Payment and delivery go through Gumroad."],
];

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    lang: "en",
    path: STREET_SHY.path,
    title: "Street + Shy, the preset and the guide",
    description: STREET_SHY.description,
    image: STREET_SHY.images[0],
  });
}

function Buy() {
  return (
    <a className={`gumroad-button ${p.buy}`} href={STREET_SHY.url} data-gumroad-overlay-checkout="true">
      {`Buy both · ${STREET_SHY.price}`}
    </a>
  );
}

export default function StreetShyPage() {
  return (
    <main>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="afterInteractive" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(STREET_SHY) }} />
      <div className={p.container}>
        <PageHead
          eyebrow="The Girl With A Camera"
          title="Street + *Shy With A Camera*"
          meta={["1 Lightroom preset", "1 PDF guide", STREET_SHY.price]}
          lede="The guide to take the photos when you are shy, and the preset I edit mine with."
        >
          <div>
            <Buy />
            <p className={p.buyNote}>{STREET_SHY.separate} one by one · instant download · personal use</p>
          </div>
        </PageHead>

        <section className={`${s.section} ${s.inside}`}>
          <div className={s.box}>
            <ProductBox front="/store/street-shy-pack-box-front.jpg" spine="/store/street-shy-pack-box-spine.jpg" alt="The Street + Shy pack" color="#7a1f2b" edge="#efe7d8" depth={0.18} />
          </div>
          <div>
            <Display size="m" as="h2">What you get</Display>
            <dl className={s.list}>
              <div>
                <dt>Street</dt>
                <dd>
                  My signature Lightroom preset, for your computer and for the free mobile app, with a PDF guide to install it.{" "}
                  {STREET.price} on its own. <Link href={`/en${STREET.path}`}>See Street</Link>
                </dd>
              </div>
              <div>
                <dt>Shy With A Camera</dt>
                <dd>
                  My 12-page PDF guide to street photography for shy people.{" "}
                  {SHY.price} on its own. <Link href={`/en${SHY.path}`}>See the guide</Link>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">What Street does</Display>
          <p className={p.hint}>Drag the line: raw on the left, Street on the right.</p>
          <div className={p.streetSliders}>
            {SLIDERS.map((n) => (
              <BeforeAfter key={n} before={`/presets101/street${n}-before.jpg`} after={`/presets101/street${n}-after.jpg`} name="Street" beforeLabel="Before" />
            ))}
          </div>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">Who it is for</Display>
          <p className={s.text}>
            You want to photograph people in the street without talking to anyone, and you want your photos to look
            like a series once you are home. The guide helps you take them, the preset helps you finish them.
          </p>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">Before you buy</Display>
          <dl className={s.list}>
            {FAQ.map(([q, a]) => (
              <div key={q}><dt>{q}</dt><dd>{a}</dd></div>
            ))}
          </dl>
        </section>

        <div className={p.outro}>
          <Buy />
          <p className={p.buyNote}>A question? <Link href="/en/about#contact" style={{ color: "inherit" }}>Write me</Link></p>
        </div>
      </div>
    </main>
  );
}
