import Link from "next/link";
import ProductBox from "../store/ProductBox";
import s from "./ShopCard.module.css";

// Encadré de fin d'article (23/12) : la boîte du produit, une phrase et un
// bouton, à la place de la ligne de texte. Choisi article par article avec
// `shop: street` ou `shop: shy` en haut du fichier .md.
const PRODUCTS = {
  street: {
    name: "Street",
    kicker: "My signature preset",
    text: "The look I shoot every day, built on my in-camera Ricoh recipe. For Lightroom, on desktop and on your phone.",
    cta: "See Street · 9 €",
    color: "#7a1f2b",
    edge: "#7a1f2b",
    depth: 0.18,
  },
  shy: {
    name: "Shy With A Camera",
    kicker: "My street photography guide",
    text: "Too shy to photograph strangers? So am I. This is how I do it without talking to anyone, and how you can too.",
    cta: "See the guide · 12 €",
    color: "#7a1f2b",
    edge: "#efe7d8",
    depth: 0.13,
  },
} as const;

export default function ShopCard({ product }: { product: keyof typeof PRODUCTS }) {
  const p = PRODUCTS[product];
  const href = `/en/store/${product}`;
  return (
    <aside className={s.card} aria-label={p.name}>
      <Link href={href} className={s.visual} tabIndex={-1} aria-hidden="true">
        <ProductBox front={`/store/${product}-box-front.jpg`} spine={`/store/${product}-box-spine.jpg`} alt="" color={p.color} edge={p.edge} depth={p.depth} />
      </Link>
      <div>
        <p className={s.kicker}>{p.kicker}</p>
        <h2 className={s.name}>{p.name}</h2>
        <p className={s.text}>{p.text}</p>
        <Link href={href} className={s.button}>{p.cta}</Link>
      </div>
    </aside>
  );
}
