// Journal index — Figma 109:1968 "Ishira — Journal". Copy is taken from the Figma frame.
// TODO(client): stories will come from a CMS. Article bodies live in articles.ts.

export const journalIntro = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "Journal", href: "/journal" },
  ],
  title: "Journal",
  body: "Guides on silk care, draping and how sarees are made.",
};

export const journalCategories = [
  { id: "all", label: "All stories" },
  { id: "craft", label: "Craft" },
  { id: "care", label: "Care" },
  { id: "draping", label: "Draping" },
  { id: "gifting", label: "Gifting" },
  { id: "culture", label: "Culture" },
] as const;

export type JournalCategory = Exclude<(typeof journalCategories)[number]["id"], "all">;

export type Story = {
  slug: string;
  title: string;
  excerpt: string;
  category: JournalCategory;
  minutes: number;
  /** ISO date */
  date: string;
  image: string;
  imageAlt: string;
};

export const featuredStory: Story = {
  slug: "how-to-check-if-a-saree-is-handwoven",
  title: "How to check if a saree is handwoven",
  excerpt: "The quickest way to tell a handwoven Kanjivaram from a machine-made copy.",
  category: "craft",
  minutes: 6,
  date: "2026-11-12",
  image: "/images/journal/featured-korvai.jpg",
  imageAlt: "Close-up of a gold zari peacock border on red silk",
};

export const stories: Story[] = [
  {
    slug: "caring-for-silk-in-the-uae-climate",
    title: "Caring for silk in the UAE climate",
    excerpt: "How to store and refold silk in heat and humidity.",
    category: "care",
    minutes: 4,
    date: "2026-11-18",
    image: "/images/journal/care.jpg",
    imageAlt: "A folded silk saree in muslin with a bar of soap and dried leaves",
  },
  {
    slug: "five-easy-ways-to-drape-a-saree",
    title: "Five easy ways to drape a saree",
    excerpt: "From the classic style to a quick evening drape.",
    category: "draping",
    minutes: 7,
    date: "2026-10-28",
    image: "/images/journal/drape.jpg",
    imageAlt: "Hands pleating the pallu of a brown and gold saree",
  },
  {
    slug: "how-to-choose-a-saree-as-a-gift",
    title: "How to choose a saree as a gift",
    excerpt: "Tips on colour, weight and what to write on the card.",
    category: "gifting",
    minutes: 5,
    date: "2026-10-20",
    image: "/images/journal/gift.jpg",
    imageAlt: "A saree in a gift box with a handwritten card and jasmine",
  },
  {
    slug: "inside-a-kanchipuram-dye-house",
    title: "Inside a Kanchipuram dye house",
    excerpt: "How the silk gets its colour.",
    category: "craft",
    minutes: 6,
    date: "2026-10-12",
    image: "/images/weave/dyeing.jpg",
    imageAlt: "Skeins of silk drying in bright colours",
  },
  {
    slug: "what-saree-colour-names-mean",
    title: "What saree colour names mean",
    excerpt: "Arakku, manjal, pachai, neelam: the traditional names, explained.",
    category: "culture",
    minutes: 8,
    date: "2026-10-03",
    image: "/images/mural.jpg",
    imageAlt: "A red and gold mural of elephants and dancers",
  },
  {
    slug: "what-real-zari-is-made-of",
    title: "What real zari is made of",
    excerpt: "How to tell real zari from imitation.",
    category: "craft",
    minutes: 5,
    date: "2026-09-24",
    image: "/images/weave/zariwind.jpg",
    imageAlt: "Gold zari thread being wound onto a wooden spool",
  },
];

/** Stories shown before "More stories". */
export const STORIES_PAGE = 6;

export const journalNewsletter = {
  label: "Newsletter",
  title: "Get new stories by email",
  body: "New guides and arrivals, once a month.",
  placeholder: "Your email address",
  image: "/images/collections/occasion-bg.jpg",
};

export const categoryLabel = (id: JournalCategory) => journalCategories.find((c) => c.id === id)!.label;

export const formatStoryDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const allStories: Story[] = [featuredStory, ...stories];

export const getStory = (slug: string) => allStories.find((s) => s.slug === slug);
