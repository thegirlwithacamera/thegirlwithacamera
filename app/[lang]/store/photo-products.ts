// Les deux produits photo. Source unique du nom, du prix et de la description :
// lue par leur page, par la fiche produit (lib/product-jsonld.ts) et par le
// flux Pinterest (app/pinterest-feed.xml).
export const STREET = {
  path: "/store/street",
  name: "Street, the Signature Preset",
  price: "9 €",
  description: "Street, my signature Lightroom preset, built on my in-camera Ricoh recipe. Desktop and free mobile app, with a PDF guide. See the before and after.",
  images: ["/store/street.jpg", "/presets101/street-after.jpg"],
};

export const SHY = {
  path: "/store/shy",
  name: "Shy With A Camera",
  price: "12 €",
  description: "Shy With A Camera: how I photograph strangers without talking to anyone. Settings, techniques, a script if someone notices, and a 30-day plan. PDF guide.",
  images: ["/store/shy.jpg"],
};
