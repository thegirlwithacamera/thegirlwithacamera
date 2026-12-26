import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { PageHead } from "../components/editorial";
import s from "../journal/journal.module.css";

interface Props {
  params: Promise<{ lang: "en" }>;
}

export function generateStaticParams() {
  return (["en"] as const).map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    lang: "en",
    path: "/refunds",
    title: "Refunds and delivery",
    description: "How delivery and refunds work for the presets and guides sold on thegirlwithacamera.com.",
  });
}

// Remboursement et livraison (26/12/2026, 7 jours : choix de Sandrine).
// Exigée par Pinterest pour le catalogue, donc liée dans le pied de page.
export default async function RefundsPage({ params }: Props) {
  await params;
  return (
    <main className={s.main}>
      <PageHead back={{ href: "/en/store", label: "Store" }} title="Refunds and delivery" />
      <article className={s.body}>
        <section className="section">
          <div className="text">
            <p>Last updated: 26 December 2026.</p>
            <p>
              Everything in the store is made and sold by me, Sandrine Ceuppens, The Girl With A
              Camera, in Brussels, Belgium. Payment and delivery go through Gumroad.
            </p>

            <h2>Delivery</h2>
            <p>
              The presets and guides are digital files. You get them right after you pay, as a
              download and by email. Nothing is shipped, and there is no delivery cost.
            </p>

            <h2>Refunds within 7 days</h2>
            <p>
              If a preset or a guide is not for you, ask for a refund within 7 days of your purchase
              and I will refund you in full. As these are digital files, there is nothing to send back.
            </p>

            <h2>How to ask</h2>
            <p>
              Write to <a href="mailto:hello@thegirlwithacamera.com">hello@thegirlwithacamera.com</a>{" "}
              with the email address you used to pay and the name of the product. The refund goes back
              to the payment method you used. It can take up to 10 working days to show on your
              account, depending on your bank.
            </p>

            <h2>A problem with a file</h2>
            <p>
              If a file does not open or is not what was described, write to me, also after 7 days,
              and I will fix it or refund you. This policy does not limit the rights the law gives you.
            </p>
          </div>
        </section>
      </article>
      <p className={s.back}>
        <Link href="/en/store">← Back to the store</Link>
      </p>
    </main>
  );
}
