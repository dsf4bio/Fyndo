const UNITS = "gb|tb|mb|mah|ah|wh|w|v|kg|g|l|ml|cm|mm|m|hz|khz|db|mp|bar|pa|kpa|rpm|pollici|litri|watt|volt";

/** Same spelling for the same thing: "16 GB" = "16gb", "1.500 W" = "1500w", "caffè" = "caffe". */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/(\d)\.(\d{3})(?!\d)/g, "$1$2")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
    .replace(/[^a-z0-9.]+/g, " ")
    .replace(new RegExp(`(\\d) (${UNITS})(?= |$)`, "g"), "$1$2")
    .trim();
}

/** Whole-word search on text already normalized. */
export function mentions(normalizedText: string, terms: string[]): boolean {
  return terms.some((term) => {
    const needle = normalize(term);
    return needle !== "" && ` ${normalizedText} `.includes(` ${needle} `);
  });
}

/** Same brand and nearly the same title, with identical numbers: a colour variant or a repeated listing. */
export function sameProduct(a: { title: string; brand: string | null }, b: { title: string; brand: string | null }) {
  if (a.brand !== b.brand) return false;
  const wordsA = new Set(normalize(a.title).split(" "));
  const wordsB = new Set(normalize(b.title).split(" "));
  const different = [...wordsA.symmetricDifference(wordsB)];
  if (different.some((word) => /\d/.test(word))) return false;
  return wordsA.intersection(wordsB).size / wordsA.union(wordsB).size >= 0.8;
}
