// Journal article bodies — layout from Figma 109:2088 "Ishira — Journal · Article".
// "Caring for silk in the UAE climate" is the exact Figma copy. The other
// articles are short placeholder drafts in the same plain style.
// TODO(client): review / replace the placeholder articles before launch.

export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "checklist"; title: string; items: string[] };

export type Article = {
  /** italic standfirst under the title */
  lede: string;
  /** hero photo; defaults to the story's card image */
  hero?: string;
  body: ArticleBlock[];
  /** slugs for "Keep reading"; defaults to the next stories in the list */
  related?: string[];
};

export const articles: Record<string, Article> = {
  "caring-for-silk-in-the-uae-climate": {
    lede: "Heat, humidity and air-conditioning are hard on silk. Here's how to keep your saree in good shape.",
    body: [
      {
        type: "p",
        text: "Silk is a natural fibre. UAE summers, humid air and cold air-conditioning can all damage it. A little care at home helps a lot.",
      },
      { type: "h2", text: "Store it right" },
      {
        type: "p",
        text: "Never store silk in plastic. Wrap it in muslin or soft cotton and keep it out of direct sun. A cedar block or dried neem leaves keep moths away.",
      },
      { type: "quote", text: "“Refold your saree every few months so the zari doesn't crack.”" },
      { type: "h2", text: "Refold it often" },
      {
        type: "p",
        text: "Zari is metal wrapped around silk. It can crack if folded the same way for years. Every three months, air the saree for an hour and fold it a new way.",
      },
      {
        type: "image",
        src: "/images/weave/finishing.jpg",
        alt: "A saree being folded into tissue in a muslin-lined box",
        caption: "Every Ishira saree comes in tissue and a muslin-lined box. Keep both for storage.",
      },
      { type: "h2", text: "After you wear it" },
      {
        type: "p",
        text: "Air the saree on a padded hanger in the shade before you put it away. Dry clean only when needed, and ask for steam, not an iron, on the zari.",
      },
      {
        type: "checklist",
        title: "Quick care checklist",
        items: [
          "Store in muslin, never plastic",
          "Keep out of direct sun",
          "Refold every three months",
          "Air after wearing, in the shade",
          "Dry clean only, steam the zari",
        ],
      },
    ],
    related: ["five-easy-ways-to-drape-a-saree", "how-to-choose-a-saree-as-a-gift", "what-real-zari-is-made-of"],
  },

  "how-to-check-if-a-saree-is-handwoven": {
    lede: "Machine-made copies can look close. A few simple checks will tell you the difference.",
    body: [
      {
        type: "p",
        text: "A handwoven Kanjivaram takes weeks on a wooden loom. A power-loom copy takes hours. You can feel the difference once you know where to look.",
      },
      { type: "h2", text: "Look for the Silk Mark tag" },
      { type: "p", text: "The Silk Mark is a government tag for pure silk. Every Ishira saree has one. No tag, no guarantee." },
      { type: "h2", text: "Feel the border" },
      {
        type: "p",
        text: "In a Kanjivaram, the border is often woven apart and joined to the body by hand. Run a finger along the join. A small, even ridge is a good sign.",
      },
      { type: "quote", text: "“Small differences in the pattern mean a person wove it.”" },
      { type: "h2", text: "Turn it over" },
      {
        type: "p",
        text: "Look at the back of the pattern. Handwoven sarees can show tiny differences from motif to motif. Machine weaving is perfectly even.",
      },
      {
        type: "checklist",
        title: "Quick check",
        items: ["Silk Mark tag attached", "Hand-joined border you can feel", "Heavy in the hand", "Small differences in the pattern"],
      },
    ],
  },

  "five-easy-ways-to-drape-a-saree": {
    lede: "You don't need hours or help. Start with the classic drape, then try a new one for each occasion.",
    body: [
      { type: "p", text: "A Kanjivaram is heavier than most sarees, so it holds pleats well. Use a few safety pins and give yourself ten minutes." },
      { type: "h2", text: "1. The classic drape" },
      { type: "p", text: "Tuck, pleat the front, and take the pallu over the left shoulder. It works for every occasion." },
      { type: "h2", text: "2. Pinned pallu" },
      { type: "p", text: "Pleat the pallu and pin it at the shoulder. Neat and easy to move in, good for long weddings." },
      { type: "h2", text: "3. Open pallu" },
      { type: "p", text: "Let the pallu fall loose over the arm to show off the zari. Best for photos and receptions." },
      { type: "h2", text: "4. Belted drape" },
      { type: "p", text: "Add a slim belt at the waist over the pallu. It keeps a heavy saree in place and feels modern." },
      { type: "h2", text: "5. Quick evening drape" },
      { type: "p", text: "Fewer pleats and a short pallu over the shoulder. Ready in five minutes for a dinner out." },
      { type: "quote", text: "“Book a session at our Dubai studio and we'll show you each drape in person.”" },
    ],
  },

  "how-to-choose-a-saree-as-a-gift": {
    lede: "A saree is a gift people keep. A few simple choices make it the right one.",
    body: [
      { type: "p", text: "Think about where it will be worn first. That decides the weight, the colour and the budget." },
      { type: "h2", text: "Pick the colour" },
      { type: "p", text: "Reds and golds suit weddings. Softer pinks, greens and blues are easier to wear often. When unsure, choose a colour they already wear." },
      { type: "h2", text: "Pick the weight" },
      { type: "p", text: "Bridal silks are rich and heavy. Soft silks are light and easy for dinners, Eid and evenings." },
      { type: "h2", text: "Write the card" },
      { type: "p", text: "Keep it short and personal. Name the occasion and add one line about why you chose it." },
      {
        type: "checklist",
        title: "Gift checklist",
        items: ["Know the occasion", "Pick a colour they wear", "Choose bridal or soft silk", "Add gift wrap at checkout", "Write a short note"],
      },
    ],
  },

  "inside-a-kanchipuram-dye-house": {
    lede: "Before a saree is woven, its silk is dyed by hand in small batches.",
    body: [
      { type: "p", text: "Colour is the first decision in a Kanjivaram. The body and the border are dyed separately, often in contrasting colours." },
      { type: "h2", text: "Dyed by hand" },
      { type: "p", text: "The silk is dipped in hot dye baths in small batches, then rinsed and dried in the sun." },
      { type: "quote", text: "“No two batches are exactly the same colour.”" },
      { type: "h2", text: "Why it matters" },
      { type: "p", text: "Dyeing in small batches gives deep, even colour that lasts. It is also why each saree is a little different." },
      { type: "image", src: "/images/weave/dyeing.jpg", alt: "Skeins of dyed silk drying in the sun", caption: "Silk drying after dyeing, before it goes to the loom." },
    ],
  },

  "what-saree-colour-names-mean": {
    lede: "Arakku, manjal, pachai, neelam. Many Kanjivaram colours have Tamil names. Here's what they mean.",
    body: [
      { type: "p", text: "Weavers often name a colour after something you can see in daily life. Once you know the names, the sarees are easier to describe." },
      { type: "h2", text: "Arakku" },
      { type: "p", text: "A deep, rich red. The classic wedding colour." },
      { type: "h2", text: "Manjal" },
      { type: "p", text: "Turmeric yellow. Bright and warm, often worn for happy occasions." },
      { type: "h2", text: "Pachai" },
      { type: "p", text: "Green, from leaf green to deep bottle green." },
      { type: "h2", text: "Neelam" },
      { type: "p", text: "Blue, from soft sky blue to deep indigo." },
      {
        type: "checklist",
        title: "Quick guide",
        items: ["Arakku: deep red", "Manjal: turmeric yellow", "Pachai: green", "Neelam: blue"],
      },
    ],
  },

  "what-real-zari-is-made-of": {
    lede: "Real zari is silk thread wrapped in silver and coated in gold. Here's how to tell it from imitation.",
    body: [
      { type: "p", text: "Zari is the metallic thread in a saree's border and pallu. It is the most expensive part of a Kanjivaram." },
      { type: "h2", text: "Real zari" },
      { type: "p", text: "A silk core, wrapped in fine silver and coated in gold. It has a soft shine and keeps it for years." },
      { type: "h2", text: "Imitation zari" },
      { type: "p", text: "Copper or plastic thread with a gold-coloured coating. It looks bright at first but dulls and can turn dark." },
      { type: "quote", text: "“Real zari shines softly. Imitation zari looks too bright.”" },
      { type: "h2", text: "How to check" },
      { type: "p", text: "Look closely at a loose end. Real zari shows silk at the core. Ask the seller for the zari details; ours are on every saree's card." },
    ],
  },
};
