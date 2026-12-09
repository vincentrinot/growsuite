/** Grow photos featured by Mephisto, kept separate from workspace uploads. */
type BreederImage = { path: string; source: string; credit?: string };

export const breederImages: Partial<Record<string, BreederImage>> = {
  "Grape Walker, Texas Ranger": {
    path: "/breeder/grape-walker-texas-ranger.webp",
    source: "https://uk.mephistogenetics.com/blogs/news/mephmosa-a-brand-new-signature-series-strain",
    credit: "JBgrowing",
  },
  "The Bear Witch Project": {
    path: "/breeder/bear-witch-project.webp",
    source: "https://mephistogenetics.com/blogs/news/root-beer-a-brand-new-signature-series-strain",
    credit: "SilentJ17",
  },
  "MephistO'z": {
    path: "/breeder/mephistoz.webp",
    source: "https://eu.mephistogenetics.com/products/mephistoz",
  },
  "The Naked Gum": {
    path: "/breeder/naked-gum.webp",
    source: "https://uk.mephistogenetics.com/blogs/news/mephmosa-a-brand-new-signature-series-strain",
    credit: "TheMadrek",
  },
  "Evil Breath II": {
    path: "/breeder/evil-breath.webp",
    source: "https://mephistogenetics.com/blogs/news/root-beer-a-brand-new-signature-series-strain",
    credit: "JBgrowing",
  },
  "Rainbow Sundae 11": {
    path: "/breeder/rainbow-sundae-11.webp",
    source: "https://mephistogenetics.com/blogs/news/rainbow-sundae-11-a-brand-new-artisanal-drop",
    credit: "SilentJ17",
  },
  "Starsky & Hooch": {
    path: "/breeder/starsky-hooch.webp",
    source: "https://uk.mephistogenetics.com/blogs/news/mephmosa-a-brand-new-signature-series-strain",
    credit: "Ancient_Kangaroo_492/DK",
  },
  "Confetti Sundae": {
    path: "/breeder/confetti-sundae.webp",
    source: "https://mephistogenetics.com/blogs/news/rainbow-sundae-11-a-brand-new-artisanal-drop",
    credit: "Godmodeller",
  },
};

export function breederImageFor(name: string) {
  return breederImages[name];
}
