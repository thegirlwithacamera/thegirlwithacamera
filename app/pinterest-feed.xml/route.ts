import { GUIDES } from "../[lang]/store/guides";
import { SHY, STREET, STREET_SHY } from "../[lang]/store/photo-products";
import { priceAmount } from "@/lib/product-jsonld";
import { site } from "@/lib/site";

// Flux du catalogue Pinterest (RSS 2.0, espace de noms g:). Pinterest le relit
// chaque jour : un produit ou un prix changé dans la boutique suit tout seul.
// Pinterest refuse un prix différent de celui de la page : un produit n'entre
// ici que s'il a sa propre page.

export const dynamic = "force-static";

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const products = [
    { ...STREET, id: "street", type: "Lightroom presets" },
    { ...SHY, id: "shy", type: "Photography guides" },
    { ...STREET_SHY, id: "street-shy", type: "Photography packs" },
    ...GUIDES.map((g) => ({
      id: g.slug,
      type: "Claude guides for creators",
      path: `/store/${g.slug}`,
      name: g.name,
      price: g.price,
      description: `${g.en.tagline}. ${g.en.lede}`,
      images: [`/store/${g.slug}.jpg`],
    })),
  ];

  const items = products.map((p) => `    <item>
      <g:id>${p.id}</g:id>
      <title>${esc(p.name)}</title>
      <description>${esc(p.description)}</description>
      <link>${site.url}/en${p.path}</link>
      <g:image_link>${site.url}${p.images[0]}</g:image_link>${p.images.slice(1).map((i) => `
      <g:additional_image_link>${site.url}${i}</g:additional_image_link>`).join("")}
      <g:price>${priceAmount(p.price)} EUR</g:price>
      <g:availability>in stock</g:availability>
      <g:condition>new</g:condition>
      <g:brand>${esc(site.tagline)}</g:brand>
      <g:product_type>${esc(p.type)}</g:product_type>
    </item>`).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${esc(site.tagline)}</title>
    <link>${site.url}/en/store</link>
    <description>Presets and guides</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
