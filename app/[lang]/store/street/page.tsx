import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Display, PageHead } from "../../components/editorial";
import { pageMeta } from "@/lib/seo";
import BeforeAfter from "../pack-101/BeforeAfter";
import ProductBox from "../ProductBox";
import p from "../pack-101/presets.module.css";
import s from "./street.module.css";

// Street : le preset signature, seul preset en vente. Page refaite le 23/12 :
// les avant/apres d'abord, puis ce que contient l'achat, l'installation, pour
// quelles photos, le pack avec Shy et les questions. Le site est en anglais
// seulement (middleware.ts renvoie /fr vers /en).
const GUMROAD_URL = "https://shop.thegirlwithacamera.com/l/street";
const PRICE = "9 €";
const PACK = { url: "https://shop.thegirlwithacamera.com/l/street-shy", price: "17 €", separate: "21 €" };

// Avant / apres : trois photos Ricoh (jour, nuit, crepuscule), RAW neutre puis Street.
const SLIDERS = ["", "-2", "-3"] as const;

const INSIDE = [
  ["The desktop preset", "One .xmp file for Lightroom and Lightroom Classic."],
  ["The mobile version", "A DNG that works with the free Lightroom app. No subscription needed."],
  ["The PDF guide", "The install, step by step, and my tips to adjust it."],
];

const INSTALL = [
  { title: "On your phone", steps: ["Open the DNG in the free Lightroom app.", "Tap the three dots, then Create Preset.", "Name it Street. It is now in your presets."] },
  { title: "On your computer", steps: ["Open the Presets panel in Lightroom or Lightroom Classic.", "Choose Import Presets and pick the .xmp file.", "Click Street on any photo."] },
];

const FAQ = [
  ["Do I need a Ricoh?", "No. Street is built on my Ricoh recipe, but it is a Lightroom preset: you can apply it to any photo you open in Lightroom."],
  ["Will it look exactly like your photos?", "It gives you the same starting point. The light in your photo changes the result, so adjust the exposure and the white balance to taste."],
  ["How do I get it?", "Right after you pay, as a download and by email. Payment and delivery go through Gumroad."],
  ["What if it is not for me?", "Write to me within 7 days and I refund you."],
];

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    lang: "en",
    path: "/store/street",
    title: "Street, a Lightroom preset for street photos",
    description: "Street, my signature Lightroom preset, built on my in-camera Ricoh recipe. Desktop and free mobile app, with a PDF guide. See the before and after.",
    image: "/presets101/street-after.jpg",
  });
}

function Buy({ url, label }: { url: string; label: string }) {
  return (
    <a className={`gumroad-button ${p.buy}`} href={url} data-gumroad-overlay-checkout="true">
      {label}
    </a>
  );
}

export default function StreetPage() {
  return (
    <main>
      <Script src="https://gumroad.com/js/gumroad.js" strategy="afterInteractive" />
      <div className={p.container}>
        <PageHead
          eyebrow="The Girl With A Camera"
          title="Street"
          meta={["1 Lightroom preset", "Desktop & mobile", PRICE]}
          lede="The look I shoot every day, built on my in-camera recipe. Deep contrast, rich colour, strong reds, quiet yellows."
        >
          <div>
            <Buy url={GUMROAD_URL} label={`Buy Street · ${PRICE}`} />
            <p className={p.buyNote}>Instant download · PDF guide · 7 day refund</p>
          </div>
        </PageHead>

        <p className={p.hint}>Drag the line: raw on the left, Street on the right.</p>
        <div className={p.streetSliders}>
          {SLIDERS.map((n) => (
            <BeforeAfter key={n} before={`/presets101/street${n}-before.jpg`} after={`/presets101/street${n}-after.jpg`} name="Street" beforeLabel="Before" />
          ))}
        </div>

        <section className={`${s.section} ${s.inside}`}>
          <div className={s.box}>
            <ProductBox front="/store/street-box-front.jpg" spine="/store/street-box-spine.jpg" alt="Street, the signature Lightroom preset" color="#7a1f2b" depth={0.18} />
          </div>
          <div>
            <Display size="m" as="h2">What you get</Display>
            <dl className={s.list}>
              {INSIDE.map(([name, text]) => (
                <div key={name}><dt>{name}</dt><dd>{text}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">Which photos it is for</Display>
          <p className={s.text}>
            Cities, by day, at dusk and at night: the three photos above are one of each. I use it from Lake Como to Tokyo.
            Apply it first, then adjust the exposure and the white balance to taste.
          </p>
        </section>

        <section className={s.section}>
          <Display size="m" as="h2">How to install it</Display>
          <div className={s.install}>
            {INSTALL.map((i) => (
              <div key={i.title}>
                <h3>{i.title}</h3>
                <ol>{i.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              </div>
            ))}
          </div>
        </section>

        <section className={s.pack}>
          <div className={s.packBoxes}>
            <ProductBox front="/store/street-box-front.jpg" spine="/store/street-box-spine.jpg" alt="Street" color="#7a1f2b" depth={0.18} />
            <ProductBox front="/store/shy-box-front.jpg" spine="/store/shy-box-spine.jpg" alt="Shy With A Camera" color="#7a1f2b" edge="#efe7d8" depth={0.13} delay={-3.5} />
          </div>
          <div>
            <Display size="m" as="h2">Street + *Shy With A Camera*</Display>
            <p className={s.text}>The preset, and the guide to take the photos when you are shy. {PACK.price} together instead of {PACK.separate}.</p>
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
          <Buy url={GUMROAD_URL} label={`Buy Street · ${PRICE}`} />
          <p className={p.buyNote}>A question? <Link href="/en/about#contact" style={{ color: "inherit" }}>Write me</Link></p>
        </div>
      </div>
    </main>
  );
}
