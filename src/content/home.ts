// Homepage copy and static data, taken verbatim from Figma frame 77:1611.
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
    { label: "Wishlist", href: "/account/wishlist" },
    { label: "Bag", href: "/bag" },
  ],
  taglineLeft: "Kanjivaram silk sarees",
  taglineRight: "Made in Kanchipuram · Delivered in the UAE",
};

export const hero = {
  label: "New arrivals",
  title: ["Handwoven", "silk sarees."],
  body: "Pure silk and real zari, made by hand in Kanchipuram. Delivered across the UAE.",
  cta: { label: "Shop sarees", href: "/shop" },
  image: "/images/hero.jpg",
};

export const materials = ["Kanchipuram", "Mulberry Silk", "Silver Zari", "Korvai", "Handloom"];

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
  rest: " We bring handwoven silk sarees from Kanchipuram to the UAE, chosen one by one.",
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
  title: ["How a saree", "is made"],
  body: "Four steps, all done by hand. This is what makes a Kanjivaram last.",
  chapters: [
    {
      numeral: "Step 1",
      title: "The Silk",
      body: "Pure mulberry silk, twisted into a strong thread. It gives the saree its weight and rich colour.",
      meta: "Mulberry silk · 3-ply yarn",
      image: "/images/story-silk.jpg",
    },
    {
      numeral: "Step 2",
      title: "The Zari",
      body: "Silk thread wrapped in silver and coated in gold. Real zari keeps its shine for years.",
      meta: "Silver and gold",
      image: "/images/story-zari.jpg",
    },
    {
      numeral: "Step 3",
      title: "The Border",
      body: "The body and border are woven apart, then joined by hand. The border never comes loose.",
      meta: "Hand-joined border",
      image: "/images/story-korvai.jpg",
    },
    {
      numeral: "Step 4",
      title: "The Loom",
      body: "Two weavers work one wooden loom for 2 to 4 weeks. Every pattern is woven, never printed.",
      meta: "14–28 days on the loom",
      image: "/images/story-loom.jpg",
    },
  ],
};

export const emirates = {
  label: "Visit us in Dubai",
  title: ["Made in Kanchipuram.", "Available in Dubai."],
  body: "Visit our Dubai studio to see the sarees in person. We can also help you drape one.",
  cta: { label: "Book a visit", href: "/draping-studio" },
  image: "/images/mural.jpg",
  care: [
    { n: "01", title: "Silk Mark Certified", body: "Every saree has a Silk Mark tag for pure silk." },
    { n: "02", title: "Handloom Woven", body: "Made on a handloom in Kanchipuram." },
    { n: "03", title: "Free UAE Delivery", body: "Free, insured delivery across the UAE." },
    { n: "04", title: "Draping in Dubai", body: "Get help draping your saree at our studio." },
  ],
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
  label: "Ishira",
  line: "Handwoven Kanjivaram sarees, delivered across the UAE.",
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
