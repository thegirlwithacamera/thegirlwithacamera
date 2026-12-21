import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JOURNAL_SERIES, postsInSeries, tileCaption } from "@/lib/journal";
import { pageMeta } from "@/lib/seo";
import { PageHead } from "../../../components/editorial";
import Tile from "../../Tile";
import s from "../../journal.module.css";

interface Props {
  params: Promise<{ lang: "en"; series: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(JOURNAL_SERIES)
    .filter((k) => postsInSeries(k).length > 0)
    .map((series) => ({ lang: "en", series }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { series } = await params;
  const conf = JOURNAL_SERIES[series];
  if (!conf) return {};
  // Titre et description pour Google (21/12) : les lieux ou appareils de la
  // catégorie, lus dans les articles, donc à jour à chaque publication.
  const posts = postsInSeries(series);
  const travel = posts.every((p) => p.section === "travel");
  const intro = travel ? `${conf.label} travel guides by photographer Sandrine Ceuppens` : `${conf.label}: articles by photographer Sandrine Ceuppens`;
  let description = `${intro}: ${posts[0]?.tile ?? conf.label}`;
  for (const p of posts.slice(1)) {
    if (`${description}, ${p.tile}.`.length > 155) break;
    description += `, ${p.tile}`;
  }
  return pageMeta({
    lang: "en",
    path: `/journal/category/${series}`,
    title: travel ? `${conf.label} travel guides` : `${conf.label} · Journal`,
    description: `${description}.`,
    image: conf.cover,
  });
}

// Page d'une destination du journal (16/09) : ses articles en tuiles
// carrées, dans l'ordre fixé dans lib/journal.ts.
export default async function SeriesPage({ params }: Props) {
  const { series } = await params;
  const conf = JOURNAL_SERIES[series];
  const posts = postsInSeries(series);
  if (!conf || posts.length === 0) notFound();

  return (
    <main className={s.main}>
      <PageHead back={{ href: "/en/journal", label: "Journal" }} title={conf.label} />
      <div className={s.tiles}>
        {posts.map((p) => (
          <Tile key={p.slug} href={`/en/journal/${p.slug}`} cover={p.cover} label={p.tile} caption={tileCaption(p)} />
        ))}
      </div>
      <p className={s.back}><Link href="/en/journal">← All stories</Link></p>
    </main>
  );
}
