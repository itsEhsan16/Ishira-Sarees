// Homepage copy and static data. Layout follows Figma frame 77:1611.
// Bestsellers will move to Supabase (`is_featured`) in Phase 3.

export const nav = {
  links: [
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/collections" },
    { label: "The Weave", href: "/the-weave" },
    { label: "Journal", href: "/journal" },
  ],
  actions: [
    { label: "Search", href: "/search" },
    { label: "Account", href: "/account" },
    { label: "Wishlist", href: "/account/wishlist" },
    { label: "Bag", href: "/bag" },
  ],
  taglineLeft: "Kanjivaram silk sarees",
  taglineRight: "Made in Kanchipuram · Delivered in the UAE",
};

export const hero = {
  label: "New arrivals",
  title: ["Handwoven", "silk sarees."],
  body: "Pure Kanjivaram silk from Kanchipuram, delivered across the UAE.",
  cta: { label: "Shop sarees", href: "/shop" },
  image: "/images/hero.jpg",
};

/** The four promises under the hero. Icons are the gold illustrations from The Weave. */
export const promises = [
  { title: "Silk Mark certified", body: "Every saree comes with its Silk Mark tag.", icon: { src: "/images/weave/icon-cocoon.png", w: 911, h: 658 } },
  { title: "Made by hand", body: "Woven on a handloom, not a machine.", icon: { src: "/images/weave/icon-loom.png", w: 859, h: 852 } },
  { title: "Free UAE delivery", body: "Insured delivery to every emirate.", icon: { src: "/images/product/illustration-folded-saree.png", w: 996, h: 795 } },
  { title: "Draping help", body: "Book a session at our Dubai studio.", icon: { src: "/images/weave/icon-korvai.png", w: 862, h: 957 } },
];

export const materials = ["Pure Silk", "Real Zari", "Handwoven", "Silk Mark", "UAE Delivery"];

export type Product = {
  slug: string;
  name: string;
  detail: string;
  priceAed: number;
  tag?: string;
  /** Main photo (folded flat-lay) */
  image: string;
  /** Shown on hover (draped on the mannequin) */
  hoverImage?: string;
  /** object-position for the main photo when it is cropped into the card */
  imagePosition?: string;
};

// Product photos live in /public/sareess (client shoot, 2 per saree).
// TODO(client): detail lines and AED prices are placeholders until the
// client sends the real descriptions and prices.
const saree = (file: string) => `/sareess/${encodeURIComponent(file)}`;

export const bestsellers: Product[] = [
  { slug: "mayuri", name: "Mayuri", detail: "Peacock green · Purple zari border", priceAed: 4850, tag: "Bestseller", image: saree("Mayuri1.jpeg"), hoverImage: saree("Mayuri2.jpeg") },
  { slug: "indraneela", name: "Indraneela", detail: "Lavender · Indigo border", priceAed: 5600, tag: "Handloom", image: saree("Indraneela1.jpeg"), hoverImage: saree("Indraneela2.jpeg") },
  { slug: "kanakavalli", name: "Kanakavalli", detail: "Mustard · Navy zari border", priceAed: 4400, tag: "New Weave", image: saree("Kanakavalli1.jpeg"), hoverImage: saree("Kanakavalli2.jpeg"), imagePosition: "62% 50%" },
  { slug: "paavala-megam", name: "Paavala Megam", detail: "Coral · Blue zari border", priceAed: 5200, tag: "Handloom", image: saree("Paavala Megam1.jpeg"), hoverImage: saree("Paavala Megam2.jpeg") },
  { slug: "rudra-aazhi", name: "Rudra Aazhi", detail: "Teal · Red zari border", priceAed: 4950, tag: "Handloom", image: saree("Rudra Aazhi1.jpeg"), hoverImage: saree("Rudra Aazhi2.jpeg") },
  { slug: "shyama", name: "Shyama", detail: "Black · Purple zari border", priceAed: 4650, tag: "New Weave", image: saree("Shyama1.jpeg"), hoverImage: saree("Shyama2.jpeg") },
  { slug: "kanakambari", name: "Kanakambari", detail: "Rust orange · Black zari border", priceAed: 3950, tag: "Handloom", image: saree("Kanakambari1.jpeg"), hoverImage: saree("Kanakambari2.jpeg") },
  { slug: "chandhana", name: "Chandhana", detail: "Sandalwood · Checked brown border", priceAed: 5400, tag: "Bestseller", image: saree("Chandhana1.jpeg"), hoverImage: saree("Chandhana2.jpeg") },
];

export const intro = {
  lead: "Welcome to Ishira.",
  rest: " Every saree begins as a thread of mulberry silk and a spool of real zari — and ends as an heirloom, woven by hand over weeks, meant to be worn for a lifetime and passed on.",
};

/** Homepage "Find your Kanjivaram": choices map to the shop's own filters. */
export const finder = {
  label: "Quick find",
  title: ["Find your", "Kanjivaram"],
  body: "Choose a price, a colour and a motif. We'll show you the sarees that match.",
  image: "/images/finder-bg.jpg",
  colours: [
    { name: "Red", hex: "#9e1022" },
    { name: "Pink", hex: "#d66aa6" },
    { name: "Purple", hex: "#5b2368" },
    { name: "Blue", hex: "#1b2f8f" },
    { name: "Green", hex: "#0f6a3c" },
    { name: "Yellow", hex: "#e0a417" },
    { name: "Orange", hex: "#d2561c" },
    { name: "Ivory", hex: "#efe6d2" },
    { name: "Black", hex: "#141014" },
  ],
  // `facet` is the shop's motif value; `tint` puts a gold illustration on a coloured tile
  motifs: [
    { facet: "Paisley", label: "Mango", image: "/images/collections/butti-mango.jpg" },
    { facet: "Peacock", label: "Peacock", image: "/images/collections/butti-peacock.jpg" },
    { facet: "Parrot", label: "Parrot", image: "/images/collections/butti-parrot.jpg" },
    { facet: "Swan", label: "Swan", image: "/images/motif-annam.png", tint: "radial-gradient(circle at 50% 40%, #7a1c3a, #3d0c1f)" },
    { facet: "Elephant", label: "Elephant", image: "/images/shop/illustration-elephant.png", tint: "radial-gradient(circle at 50% 40%, #2a5a3c, #0f2a1c)" },
    { facet: "Buttas", label: "Buttas", image: "/images/collections/butti-flower.jpg" },
  ],
};

export const collections = [
  { slug: "bridal", name: "Bridal", count: 24, image: "/images/collection-bridal.jpg" },
  { slug: "soft-silk", name: "Soft Silk", count: 18, image: "/images/collection-soft-silk.jpg" },
  { slug: "heritage-revival", name: "Heritage Revival", count: 12, image: "/images/collection-heritage.jpg" },
];

export const quote = {
  text: "“Every saree is woven by hand. No two are the same.”",
  source: "— Made in Kanchipuram",
};

export const weave = {
  label: "The Weave",
  title: ["The story of", "a Kanjivaram"],
  body: "Pure silk, real zari and weeks of work on a handloom. That is why a Kanjivaram lasts for years.",
  // one picture behind the whole section on desktop; phones show each step's own cut-out instead
  // (swap in "/images/weave/story-bg-nano.jpg" for the Nano Banana 3 version — its layout differs, so recheck text spots)
  // desktop only: zari spools laid over the empty velvet (cut from story-bg-3.jpg)
  spools: { src: "/images/weave/story-spools.png", width: 580, height: 400 },
  background: { src: "/images/weave/story-bg-2.png", alt: "Silk cocoons and silk yarn, a peacock saree and a handloom on plum velvet" },
  chapters: [
    {
      title: "The silk",
      body: "Thick mulberry silk, dyed in deep colours. It gives the saree its weight and drape.",
      image: { src: "/images/weave/story-silk.webp", width: 1400, height: 1034, alt: "White silk cocoons in a brass bowl beside red and gold silk yarn" },
    },
    {
      title: "The zari",
      body: "Silver thread coated in real gold. It keeps its shine for years.",
      image: { src: "/images/weave/story-zari.webp", width: 1400, height: 1079, alt: "Spools of gold and silver zari thread" },
    },
    {
      title: "The border",
      note: "Korvai",
      body: "The border is woven on its own, then joined to the saree by hand. It never comes loose.",
      image: { src: "/images/weave/story-korvai.webp", width: 1143, height: 1529, alt: "A maroon Kanjivaram with a gold peacock and a wide gold border" },
    },
    {
      title: "The loom",
      body: "Two weavers work on one saree for 2 to 4 weeks. Every pattern is woven, never printed.",
      image: { src: "/images/weave/story-loom.webp", width: 1400, height: 933, alt: "A weaver's hands passing the shuttle on a wooden handloom" },
    },
  ],
};

export const emirates = {
  label: "Dubai studio",
  title: ["Try before", "you buy."],
  body: "See the colours and feel the silk in person at our Dubai studio. We will help you drape it too.",
  cta: { label: "Book a visit", href: "/draping-studio" },
  image: "/images/mural.jpg",
  care: [
    { n: "01", title: "Silk Mark Certified", body: "Every saree comes with its Silk Mark tag." },
    { n: "02", title: "Made by Hand", body: "Woven on a handloom, not a machine." },
    { n: "03", title: "Free UAE Delivery", body: "Insured delivery to every emirate." },
    { n: "04", title: "Draping Help", body: "Book a draping session at our Dubai studio." },
  ],
};

// Journal picks on the homepage: the first story is the large card, the other two sit beside it.
export const guides = {
  label: "Journal",
  title: "Care and styling guides",
  link: { label: "Read all", href: "/journal" },
  slugs: ["caring-for-silk-in-the-uae-climate", "five-easy-ways-to-drape-a-saree", "how-to-choose-a-saree-as-a-gift"],
};

export const instagram = {
  label: "Follow @ishira.ae",
  href: "https://instagram.com/ishira.ae",
  tiles: [
    { src: "/images/ig-1.jpg" },
    { src: "/images/story-zari.jpg" },
    { src: "/images/ig-2.jpg" },
    { src: "/images/product-2.jpg" },
    { src: "/images/ig-3.jpg" },
  ],
  line: "Follow us for new arrivals.",
};

export const newsletter = {
  label: "Newsletter",
  title: "Get new arrivals first",
  body: "New sarees and offers, once a month.",
  placeholder: "Your email address",
  image: "/images/newsletter.jpg",
};

export const footer = {
  columns: [
    {
      title: "Shop",
      links: [
        { label: "All Sarees", href: "/shop" },
        { label: "Bridal", href: "/collections/bridal" },
        { label: "Soft Silk", href: "/collections/soft-silk" },
        { label: "Heritage Revival", href: "/collections/heritage-revival" },
        { label: "Gift Cards", href: "/gift-cards" },
      ],
    },
    {
      title: "Ishira",
      links: [
        { label: "Our Story", href: "/about" },
        { label: "The Weave", href: "/the-weave" },
        { label: "Journal", href: "/journal" },
        { label: "Draping Studio", href: "/draping-studio" },
      ],
    },
    {
      title: "Care",
      links: [
        { label: "Shipping in the UAE", href: "/policies/shipping" },
        { label: "Returns & Exchanges", href: "/policies/returns" },
        { label: "Silk Care Guide", href: "/silk-care" },
        { label: "Authenticity", href: "/authenticity" },
      ],
    },
    {
      title: "Contact",
      links: [
        { label: "Dubai Design District", href: "/contact" },
        { label: "hello@ishira.ae", href: "mailto:hello@ishira.ae" },
        { label: "+971 4 000 0000", href: "tel:+97140000000" },
        { label: "Instagram · Pinterest", href: "https://instagram.com/ishira.ae" },
      ],
    },
  ],
  bottom: ["© 2026 Ishira. All rights reserved.", "Prices in AED · VAT included"],
  legal: [
    { label: "Privacy", href: "/policies/privacy" },
    { label: "Terms", href: "/policies/terms" },
  ],
};
