"use client";

import Link from "next/link";
import { useState } from "react";
import ProductBox from "./ProductBox";
import s from "./store.module.css";

// Grille de la boutique avec son filtre par type de produit (23/12). Un type
// sans produit n'apparaît pas. Sans JavaScript, tous les produits s'affichent.
export type ProductType = "preset" | "photo" | "claude" | "pack";
export interface StoreItem {
  key: string;
  href: string;
  name: string;
  meta: string;
  price: string;
  type: ProductType;
  // Une boîte, ou deux côte à côte pour un pack sans boîte à lui.
  boxes: { front: string; spine: string; color: string; edge: string; depth: number; delay: number }[];
}

const TYPES: { key: ProductType; label: string }[] = [
  { key: "preset", label: "Presets" },
  { key: "photo", label: "Photo guides" },
  { key: "claude", label: "Claude guides" },
  { key: "pack", label: "Packs" },
];

export default function StoreGrid({ items }: { items: StoreItem[] }) {
  const [type, setType] = useState<ProductType | null>(null);
  const shown = type ? items.filter((i) => i.type === type) : items;
  const filters = [{ key: null, label: "All" }, ...TYPES.filter((t) => items.some((i) => i.type === t.key))];

  return (
    <>
      <div className={s.filters} role="group" aria-label="Filter by type of product">
        {filters.map((f) => (
          <button key={f.label} type="button" className={s.filter} aria-pressed={type === f.key} onClick={() => setType(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className={s.grid}>
        {shown.map((p) => (
          <Link key={p.key} href={p.href} className={s.card}>
            <div className={p.boxes.length > 1 ? s.pair : s.single}>
              {p.boxes.map((b) => <ProductBox key={b.front} {...b} alt="" />)}
            </div>
            <span className={s.cardName}>{p.name}</span>
            <span className={s.cardMeta}>{p.meta}</span>
            <span className={s.cardPrice}>{p.price}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
