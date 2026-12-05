// Copy for the smaller site pages: search, account, gift cards, about,
// contact, draping studio, authenticity and silk care.
// TODO(client): confirm studio address, opening hours, phone and email.

import type { ArticleBlock } from "@/content/articles";

export const STUDIO = {
  name: "Ishira studio",
  address: ["Building 4, Dubai Design District", "Dubai, UAE"],
  hours: [
    { days: "Saturday to Thursday", time: "10 am – 8 pm" },
    { days: "Friday", time: "2 pm – 8 pm" },
  ],
  email: "hello@ishira.ae",
  phone: "+971 4 000 0000",
};

/* ---------- Search ---------- */

export const search = {
  title: "Search",
  intro: "Find sarees by name, colour, motif or occasion.",
  placeholder: "Try “peacock” or “red bridal”",
  popular: ["Peacock", "Bridal", "Red", "Soft silk", "Wedding", "Gifts"],
};

/* ---------- Gift cards ---------- */

export const giftCards = {
  title: "Gift cards",
  intro: "Let them choose their own saree. Sent by email, valid for two years.",
  amounts: [500, 1000, 2500, 5000],
  points: [
    "Sent by email on the day you choose",
    "Use online or at our Dubai studio",
    "Valid for two years",
  ],
};

/* ---------- About ---------- */

export const about = {
  title: "Our story",
  intro: "Handwoven Kanjivaram sarees from Kanchipuram, for women in the UAE.",
  hero: "/images/mural.jpg",
  body: [
    { type: "h2", text: "Why we started" },
    {
      type: "p",
      text: "Buying a real Kanjivaram in the UAE was hard. Most shops sold machine-made copies, and it was hard to know what you were paying for. We wanted to make it simple.",
    },
    {
      type: "p",
      text: "So we work directly with weaving families in Kanchipuram. Every saree is pure silk, has real zari and is woven by hand on a wooden loom.",
    },
    { type: "image", src: "/images/story-loom.jpg", alt: "A weaver at a wooden pit loom", caption: "A saree takes two to four weeks on the loom." },
    { type: "h2", text: "How we choose" },
    {
      type: "p",
      text: "We visit the weavers ourselves and pick each saree by hand. We check the silk, the zari and the border join before it leaves India.",
    },
    { type: "quote", text: "“We only sell sarees we would wear to our own family weddings.”" },
    { type: "h2", text: "Our studio in Dubai" },
    {
      type: "p",
      text: "Visit us in Dubai Design District to see the sarees in person, try a drape and get help choosing. You can also order online and we deliver across the UAE.",
    },
  ] satisfies ArticleBlock[],
  values: [
    { title: "Pure silk only", body: "Every saree has the Silk Mark tag." },
    { title: "Fair to weavers", body: "We pay weavers directly and on time." },
    { title: "Help when you need it", body: "Ask us on WhatsApp, or visit the studio." },
  ],
};

/* ---------- Contact ---------- */

export const contact = {
  title: "Contact us",
  intro: "Questions about a saree, an order or a visit? We reply within a day.",
  topics: ["A saree", "My order", "Returns", "Gift cards", "Something else"],
};

/* ---------- Draping studio ---------- */

export const studio = {
  title: "Draping studio",
  intro: "See the sarees in person and learn to drape them. Free, by appointment.",
  hero: "/images/journal/drape.jpg",
  steps: [
    { title: "See the sarees", body: "Feel the silk and see the colours in daylight." },
    { title: "Try a drape", body: "We drape the saree on you, in the style you like." },
    { title: "Get the blouse right", body: "We take your measurements if you want it tailored." },
  ],
  slots: ["11 am", "1 pm", "4 pm", "6 pm"],
  occasions: ["Wedding", "Eid", "Party or dinner", "Gift", "Just looking"],
};

/* ---------- Authenticity ---------- */

export const authenticityPage = {
  title: "Authenticity",
  intro: "How we make sure every saree is pure silk, real zari and handwoven.",
  silkMark: {
    title: "What the Silk Mark means",
    body: "The Silk Mark is a label from the Silk Mark Organisation of India. It is only given to pure natural silk. Every Ishira saree carries one, with its own number.",
  },
  loomCard: {
    title: "The detail card",
    body: "Each saree comes with a card that says where it was woven, how long it took and what it is made of.",
  },
  faq: [
    {
      q: "Is the zari real gold?",
      a: "Our zari is silk thread wrapped in pure silver and coated in gold. It is not solid gold, and no Kanjivaram is.",
    },
    {
      q: "How can I check a saree at home?",
      a: "Look for the Silk Mark tag, check the back of the border for a hand-joined edge, and feel the weight. A pure Kanjivaram is heavy.",
    },
    {
      q: "What if I think a saree isn't pure silk?",
      a: "Contact us. We will have it tested, and if it isn't pure silk we will refund you in full.",
    },
  ],
};

/* ---------- Silk care ---------- */

export const silkCare = {
  title: "Silk care guide",
  intro: "Simple ways to keep your Kanjivaram looking new for years.",
  hero: "/images/journal/care.jpg",
  body: [
    { type: "h2", text: "After you wear it" },
    {
      type: "p",
      text: "Hang the saree in the shade for a few hours to air it. Don't put it away while it is still warm or damp.",
    },
    { type: "h2", text: "Cleaning" },
    {
      type: "p",
      text: "Dry clean only, and tell the cleaner it has real zari. Never wash it in a machine, and never spray perfume directly on the silk.",
    },
    { type: "h2", text: "Storing" },
    {
      type: "p",
      text: "Wrap it in muslin or soft cotton, never plastic. Keep it out of direct sun, and put a cedar block or dried neem leaves nearby to keep moths away.",
    },
    { type: "quote", text: "“Refold your saree every few months so the zari doesn't crack.”" },
    { type: "h2", text: "In the UAE climate" },
    {
      type: "p",
      text: "Air-conditioning dries silk out and humidity can cause marks. Keep sarees in a cupboard away from the AC vent, and air them every few months.",
    },
    {
      type: "checklist",
      title: "Quick checklist",
      items: ["Dry clean only", "Store in muslin, not plastic", "Keep out of direct sun", "Refold every three months", "No perfume on the silk"],
    },
  ] satisfies ArticleBlock[],
  article: "/journal/caring-for-silk-in-the-uae-climate",
};
