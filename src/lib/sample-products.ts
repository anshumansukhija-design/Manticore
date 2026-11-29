export type SampleProduct = {
  id: string;
  slug: string;
  name: string;
  shop: string;
  price: number;
  rating: string;
  art: "ceramic" | "textile" | "desk" | "care";
  symbol: string;
};

export const featuredProducts: SampleProduct[] = [
  { id: "sample-1", slug: "handmade-stoneware-vase", name: "Handmade stoneware vase", shop: "Clay & Co. Studio", price: 1299, rating: "4.9", art: "ceramic", symbol: "◒" },
  { id: "sample-2", slug: "woven-everyday-tote", name: "Woven everyday tote", shop: "Threaded Stories", price: 899, rating: "4.8", art: "textile", symbol: "▱" },
  { id: "sample-3", slug: "minimal-desk-organiser", name: "Minimal desk organiser", shop: "Form & Function", price: 749, rating: "4.7", art: "desk", symbol: "▤" },
  { id: "sample-4", slug: "botanical-self-care-set", name: "Botanical self-care set", shop: "The Little Ritual", price: 1599, rating: "5.0", art: "care", symbol: "✿" },
];
