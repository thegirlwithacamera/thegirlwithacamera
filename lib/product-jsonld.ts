import { site } from "./site";

// Fiche produit lisible par les moteurs (schema.org/Product). C'est ce que
// Pinterest lit pour afficher le prix et la disponibilité sur une épingle qui
// mène à la page (épingle produit). Un seul produit par page.
//
// Le prix vient du texte affiché sur la page ("9 €") : il ne se corrige
// qu'à un endroit.

interface ProductSeo {
  /** Chemin sans la langue, ex "/store/street". */
  path: string;
  name: string;
  description: string;
  /** Prix affiché, ex "9 €". */
  price: string;
  /** Chemins absolus depuis la racine du site. */
  images: string[];
}

/** "9 €" devient "9.00". */
export function priceAmount(price: string): string {
  const amount = price.match(/\d+(?:[.,]\d+)?/)?.[0].replace(",", ".");
  if (!amount) throw new Error(`Prix illisible : ${price}`);
  return Number(amount).toFixed(2);
}

export function productJsonLd({ path, name, description, price, images }: ProductSeo): string {
  const url = `${site.url}/en${path}`;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    url,
    // Même identifiant que g:id dans app/pinterest-feed.xml.
    sku: path.split("/").pop(),
    image: images.map((i) => `${site.url}${i}`),
    brand: { "@type": "Brand", name: site.tagline },
    offers: {
      "@type": "Offer",
      url,
      price: priceAmount(price),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      // Même règle que la page /refunds.
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        merchantReturnLink: `${site.url}/en/refunds`,
      },
    },
  });
}
