// "The Weave" page — Figma 107:1964. Copy is taken from the Figma frame.

export const weaveHero = {
  label: "The Weave",
  title: ["How a Kanjivaram", "is made"],
  tagline: "Seven steps, all done by hand",
  scroll: "Scroll to begin",
  image: "/images/collections/occasion-bg.jpg",
};

export const weaveIntro = {
  lead: "Nothing is printed.",
  rest: " Every pattern you see is woven by hand on a wooden loom, over weeks.",
  stats: [
    { value: "7", label: "steps, from silk to delivery" },
    { value: "14–28", label: "days on the loom" },
    { value: "2", label: "weavers working each loom" },
    { value: "3", label: "shuttles to weave the korvai" },
  ],
};

export type WeaveChapter = {
  numeral: string;
  title: string;
  body: string;
  icon: { src: string; w: number; h: number };
  image: { src: string; w: number; h: number; alt: string };
  /** image on the right instead of the left */
  imageRight?: boolean;
  /** optional small square photo under the text (Chapter IV) */
  inset?: string;
};

export const weaveChapters: WeaveChapter[] = [
  {
    numeral: "Step 1",
    title: "The silk",
    body: "Mulberry silk is twisted into a strong, thick thread. This gives the saree its weight and colour.",
    icon: { src: "/images/weave/icon-cocoon.png", w: 911, h: 658 },
    image: { src: "/images/story-silk.jpg", w: 620, h: 760, alt: "Silk cocoons beside skeins of red and gold silk" },
  },
  {
    numeral: "Step 2",
    title: "Dyeing",
    body: "The silk is dyed by hand in small batches and dried in the sun. Body and border get different colours.",
    icon: { src: "/images/weave/icon-dye.png", w: 740, h: 645 },
    image: { src: "/images/weave/dyeing.jpg", w: 760, h: 520, alt: "Silk being dyed by hand in copper vats" },
    imageRight: true,
  },
  {
    numeral: "Step 3",
    title: "Preparing the threads",
    body: "Thousands of threads are stretched, combed and counted before they go on the loom.",
    icon: { src: "/images/weave/icon-warp.png", w: 960, h: 949 },
    image: { src: "/images/weave/warp.jpg", w: 760, h: 520, alt: "Warp threads stretched out along a lane" },
  },
  {
    numeral: "Step 4",
    title: "The zari",
    body: "Silk thread is wrapped in silver and coated in gold. Real zari keeps its shine for years.",
    icon: { src: "/images/weave/icon-zari.png", w: 692, h: 884 },
    image: { src: "/images/weave/zariwind.jpg", w: 560, h: 780, alt: "Zari being wound by hand onto a wooden spool" },
    imageRight: true,
    inset: "/images/story-zari.jpg",
  },
  {
    numeral: "Step 5",
    title: "Joining the border",
    body: "The body and border are woven apart, then joined by hand. You can feel a small ridge where they meet.",
    icon: { src: "/images/weave/icon-korvai.png", w: 862, h: 957 },
    image: { src: "/images/story-korvai.jpg", w: 620, h: 760, alt: "A korvai border meeting the body of the saree" },
  },
  {
    numeral: "Step 6",
    title: "The loom",
    body: "Two weavers work one wooden loom for 2 to 4 weeks. Every pattern is woven, not printed.",
    icon: { src: "/images/weave/icon-loom.png", w: 859, h: 852 },
    image: { src: "/images/story-loom.jpg", w: 760, h: 520, alt: "A weaver’s hands at a wooden pit loom" },
    imageRight: true,
  },
  {
    numeral: "Step 7",
    title: "Finishing",
    body: "Each saree is checked, given its Silk Mark tag and packed for delivery.",
    icon: { src: "/images/product/illustration-folded-saree.png", w: 996, h: 795 },
    image: { src: "/images/weave/finishing.jpg", w: 760, h: 520, alt: "A finished saree folded into tissue in a box" },
  },
];

/** The pull quote sits between chapters IV and V, as in the Figma. */
export const QUOTE_AFTER = 4;

export const weaveQuote = {
  lines: ["“Every saree is woven by hand.", "No two are the same.”"],
  source: "The weavers of Kanchipuram",
};

export const anatomy = {
  label: "The anatomy",
  title: "Body, border, pallu",
  body: "Every saree has three parts, woven separately.",
  image: "/images/product/anatomy.jpg",
  // marker positions as % of the 1360 × 680 image frame in Figma
  parts: [
    { n: 1, name: "The body", body: "The main part, often with small gold dots.", x: 29, y: 24 },
    { n: 2, name: "The border", body: "The edge, with patterns like peacocks or checks.", x: 14.8, y: 68 },
    { n: 3, name: "The pallu", body: "The end worn over the shoulder, with the most gold.", x: 70.7, y: 46.3 },
  ],
};

export const authenticity = {
  label: "How to know it’s real",
  title: "How to spot a real Kanjivaram",
  signs: [
    { n: "01", title: "The Silk Mark tag", body: "A government tag for pure silk. Every Ishira saree has one." },
    { n: "02", title: "The joined border", body: "Feel where the border meets the body. A small, even ridge means it was joined by hand." },
    { n: "03", title: "The weight", body: "A real Kanjivaram feels heavy, usually 700–950 g." },
    { n: "04", title: "The detail card", body: "Ours list where it was made, how long it took and what it is made of." },
  ],
};

export const weaveCta = {
  label: "Shop",
  title: ["Every saree we sell", "is made this way."],
  body: "Pure silk, real zari, handwoven. Delivered across the UAE.",
  cta: { label: "Shop sarees", href: "/shop" },
  sarees: [
    { slug: "karuppu-mayil", image: "/images/shop/karuppu-mayil.jpg", name: "Karuppu Mayil" },
    { slug: "mayil-kattam", image: "/images/product-1.jpg", name: "Mayil Kattam" },
    { slug: "pon-thogai", image: "/images/shop/pon-thogai.jpg", name: "Pon Thogai" },
  ],
};
