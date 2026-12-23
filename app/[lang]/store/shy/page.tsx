import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Display, PageHead } from "../../components/editorial";
import { productJsonLd } from "@/lib/product-jsonld";
import { pageMeta } from "@/lib/seo";
import { SHY } from "../photo-products";
import ProductBox from "../ProductBox";
import p from "../pack-101/presets.module.css";
import s from "../street/street.module.css";

// Shy With A Camera : le guide street photo pour les timides. Page refaite le
// 23/12 sur le modele de celle de Street : ce qu'il y a dedans, deux vraies
// pages du guide, pour qui, le pack et les questions. Le site est en anglais
// seulement (middleware.ts renvoie /fr vers /en).
const GUMROAD_URL = "https://shop.thegirlwithacamera.com/l/shy";
const PRICE = SHY.price;
const PACK = { url: "https://shop.thegirlwithacamera.com/l/street-shy", price: "17 €", separate: "21 €" };

const INSIDE = [
  ["The mindset", "Why nobody is actually looking at you, and a two-minute test to prove it."],
  ["The camera and the settings", "What makes you invisible, and six settings to set once at home and then forget."],
  ["The techniques", "Photograph the scene instead of the face, let the photo come to you, and start in the places where cameras are expected."],
  ["The script", "What to do and what to say if someone notices you, step by step."],
  ["My ethical lines", "What I do not photograph, and the question I ask before I post a face."],
  ["The 30-day plan", "Fifteen minutes a day. The first week has no people in it at all."],
];

// Deux pages du guide, entieres et lisibles.
const PAGES = [
  { src: "/store/shy-page-mindset.jpg", alt: "A page of the guide: Nobody is looking at you" },
  { src: "/store/shy-page-scene.jpg", alt: "A page of the guide: Shoot the scene, not the face" },
];

const FAQ = [
  ["Do I need a Ricoh?", "No. I shoot with a Ricoh GR III, but the guide explains what to look for in any camera, and your phone counts."],
  ["Do I have to talk to people?", "No. Nothing in the guide asks you to talk to anyone. There is one sentence to learn, in case someone notices you."],
  ["Which language is it in?", "English, with a recap page in French."],
  ["How do I get it?", "Right after you pay, as a PDF to download and by email. Payment and delivery go through Gumroad."],
];

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    lang: "en",
    path: "/store/shy",
    title: "Street photography for shy people, the guide",
    description: SHY.description,
    image: "/store/shy.jpg",
  });
}

function Buy({ url, label }: { url: string; label: string }) {
  return (
    <a className={`gumroad-button ${p.buy}`} href={url} data-gumroad-overlay-checkout="true">
      {label}
    </a>
  );
}

export default function ShyPage() {
  return (
    <main>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="afterInteractive" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: productJsonLd(SHY) }} />
      <div className={p.container}>
        <PageHead
          eyebrow="The Girl With A Camera"
          title="Shy With *A Camera*"
          meta={["PDF guide", "12 pages", PRICE]}
          lede="The street photography guide for shy people. How I photograph strangers without talking to anyone, and how you can too."
        >
          <div>
            <Buy url={GUMROAD_URL} label={`Buy the guide · ${PRICE}`} />
            <p className={p.buyNote}>Instant download · in English, with a recap in French · personal use</p>
          </div>
        </PageHead>

        <section className={`${s.section} ${s.inside}`}>
          <div className={s.box}>
            <ProductBox front="/store/shy-box-front.jpg" spine="/store/shy-box-spine.jpg" alt="Shy With A Camera, the street photography guide" color="#7a1f2b" edge="#efe7d8" depth={0.13} />
          </div>
          <div>
            <Display size="m" as="h2">What is inside</Display>
            <dl className={s.list}>
              {INSIDE.map(([name, text]) => (
                <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">Two pages from the guide</Display>
          <div className={s.pages}>
            {PAGES.map((x) => (
              <a key={x.src} href={x.src} target="_blank" rel="noopener" aria-label={`${x.alt} (opens larger)`}>
                <img src={x.src} alt={x.alt} width={910} height={1287} loading="lazy" />
              </a>
            ))}
          </div>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">Who it is for</Display>
          <p className={s.text}>
            You want to photograph people in the street, and you put the camera back in your bag as soon as someone looks up.
            I am shy too. This is not a guide to become louder: it is how I work around it.
          </p>
        </section>

        <section id="pack" className={s.pack}>
          <div className={s.packBox}>
            <ProductBox front="/store/street-shy-pack-box-front.jpg" spine="/store/street-shy-pack-box-spine.jpg" alt="The Street + Shy pack" color="#7a1f2b" edge="#efe7d8" depth={0.18} />
          </div>
          <div>
            <Display size="m" as="h2">Shy With A Camera + *Street*</Display>
            <p className={s.text}>
              The guide to take the photos, and <Link href="/en/store/street">the preset</Link> I edit mine with. {PACK.price} together instead of {PACK.separate}.
            </p>
            <Buy url={PACK.url} label={`Buy both · ${PACK.price}`} />
          </div>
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
          <Buy url={GUMROAD_URL} label={`Buy the guide · ${PRICE}`} />
          <p className={p.buyNote}>A question? <Link href="/en/about#contact" style={{ color: "inherit" }}>Write me</Link></p>
        </div>
      </div>
    </main>
  );
}
