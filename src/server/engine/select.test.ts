import { describe, expect, it } from "vitest";
import { mergeSettings } from "../settings";
import { mentions, normalize, sameProduct } from "./match";
import { select, verifiedDiscount, type Criteria } from "./select";
import type { Product } from "./types";

const strict = mergeSettings({ requirements: { reviewCountPolicy: "strict" } });
const lenient = mergeSettings({});

const criteria: Criteria = {
  productTerms: [], accessoryTerms: [], brand: null, minPrice: null, maxPrice: null,
  mustHave: [], niceToHave: [], exclude: [],
};

let serial = 0;
function product(overrides: Partial<Product> = {}): Product {
  serial++;
  return {
    id: `T${serial}`, title: `Trapano modello ${serial}`, brand: "Marca", url: "https://www.amazon.it/dp/T",
    image: null, features: [], price: 100, currency: "EUR", reference: null, declaredDiscount: null,
    rating: 4.4, reviewCount: 200, ratingFilter: 4, inStock: true, promotion: null, seller: null,
    ...overrides,
  };
}
const was = (amount: number) => ({ reference: { amount, basis: "was" as const } });
const ids = (result: ReturnType<typeof select>) => result.picks.map((pick) => pick.id);

describe("requirements", () => {
  it("enforces every boundary exactly", () => {
    const kept = [product({ price: 2 }), product({ price: 9000 }), product({ rating: 4 }), product({ rating: 5 }), product({ reviewCount: 30 })];
    const dropped = [product({ price: 1.99 }), product({ price: 9000.01 }), product({ rating: 3.9 }), product({ reviewCount: 29 }), product({ inStock: false })];
    for (const item of kept) expect(ids(select([item], criteria, strict))).toEqual([item.id]);
    for (const item of dropped) expect(ids(select([item], criteria, strict))).toEqual([]);
  });

  it("never shows more than five, and shows fewer rather than lowering the bar", () => {
    expect(select(Array.from({ length: 9 }, () => product()), criteria, strict).picks).toHaveLength(5);
    const few = [product(), product(), product(), product({ rating: 3 }), product({ reviewCount: 2 })];
    expect(select(few, criteria, strict).picks).toHaveLength(3);
    expect(() => mergeSettings({ requirements: { maxResults: 6 } })).toThrow();
  });

  it("rejects an unknown review count under the strict policy only", () => {
    const item = product({ rating: null, reviewCount: null });
    expect(select([item], criteria, strict)).toMatchObject({ picks: [], rejected: { reviewsUnknown: 1 } });
    expect(ids(select([item], criteria, lenient))).toEqual([item.id]);
    // A count that is supplied and too low is rejected under both policies.
    expect(select([product({ reviewCount: 29 })], criteria, lenient).picks).toEqual([]);
  });

  it("rejects an unknown rating when the marketplace filter was looser than the rule", () => {
    expect(select([product({ rating: null, ratingFilter: 3 })], criteria, lenient).picks).toEqual([]);
  });
});

describe("relevance", () => {
  it("applies budget, required brand, requirements and exclusions", () => {
    const good = product({ title: "Trapano Bosch 18 V con percussione", brand: "Bosch", price: 140 });
    const items = [
      good,
      product({ title: "Trapano Bosch 18V percussione XL", brand: "Bosch", price: 151 }),
      product({ title: "Trapano Altro 18V percussione", brand: "Altro" }),
      product({ title: "Trapano Bosch 12V percussione", brand: "Bosch" }),
      product({ title: "Trapano Bosch 18V percussione usato in fiera", brand: "Bosch" }),
      product({ title: "Custodia per trapano Bosch 18V percussione", brand: "Bosch" }),
      product({ title: "Smerigliatrice Bosch 18V percussione", brand: "Bosch" }),
    ];
    const result = select(items, {
      ...criteria, productTerms: ["trapano"], accessoryTerms: ["custodia per"], maxPrice: 150,
      brand: { name: "Bosch", required: true },
      mustHave: [{ label: "18 V", terms: ["18 V"] }], exclude: [{ label: "fiera", terms: ["fiera"] }],
    }, strict);
    expect(ids(result)).toEqual([good.id]);
  });

  it("does not let a large discount beat a better match", () => {
    const match = product({ features: ["Adatto agli animali domestici"], price: 120 });
    const bargain = product({ price: 60, ...was(200) });
    const wish = { ...criteria, niceToHave: [{ label: "animali", terms: ["animali domestici"] }] };
    expect(ids(select([bargain, match], wish, strict))).toEqual([match.id, bargain.id]);
  });
});

describe("discounts", () => {
  it("accepts only discounts the two prices confirm", () => {
    expect(verifiedDiscount({ price: 70, declaredDiscount: 30, ...was(100) })).toBe(30);
    expect(verifiedDiscount({ price: 70, declaredDiscount: 60, ...was(100) })).toBeNull();
    expect(verifiedDiscount({ price: 100, declaredDiscount: 20, ...was(90) })).toBeNull();
    expect(verifiedDiscount({ price: 100, declaredDiscount: 50, reference: null })).toBeNull();
  });

  it("trusts a previous price more than a list price", () => {
    const list = product({ price: 70, reference: { amount: 100, basis: "list" } });
    const previous = product({ price: 70, ...was(100) });
    expect(ids(select([list, previous], criteria, strict))).toEqual([previous.id, list.id]);
  });

  it("claims no discount when there is none", () => {
    const [pick] = select([product()], criteria, strict).picks;
    expect(pick).toMatchObject({ discount: null, kind: null, reasons: [{ code: "relevant" }] });
  });
});

describe("offer kinds", () => {
  const peers = () => [product({ price: 200 }), product({ price: 210 }), product({ price: 220 }), product({ price: 190 })];

  it("flags an unusual price only with both a strong discount and comparable products", () => {
    const odd = product({ price: 50, ...was(200) });
    const kind = (items: Product[]) => select(items, criteria, strict).picks.find((pick) => pick.id === odd.id)?.kind;
    expect(kind([odd, ...peers()])).toBe("unusual_price");
    expect(kind([odd])).toBe("deal");
    const listOnly = product({ price: 50, reference: { amount: 200, basis: "list" } });
    expect(select([listOnly, ...peers()], criteria, strict).picks.find((pick) => pick.id === listOnly.id)?.kind).toBe("deal");
  });

  it("treats a very low price with nothing to explain it as an accessory", () => {
    const spare = product({ price: 12 });
    expect(ids(select([spare, ...peers()], criteria, strict))).not.toContain(spare.id);
  });

  it("marks timed offers", () => {
    const flash = product({ promotion: { lightning: true, endsAt: "2030-01-01T00:00:00Z", primeOnly: false } });
    expect(select([flash], criteria, strict).picks[0]?.kind).toBe("flash");
  });
});

describe("duplicates and text matching", () => {
  it("removes repeated ids and colour variants, keeps different models", () => {
    const base = { brand: "Acme", title: "Acme Cuffie Bluetooth senza fili cancellazione rumore 30 ore custodia inclusa nero" };
    const items = [
      product({ ...base, id: "A" }), product({ ...base, id: "A" }),
      product({ ...base, id: "B", title: base.title.replace("nero", "bianco") }),
      product({ ...base, id: "C", title: base.title.replace("30", "50") }),
    ];
    const result = select(items, criteria, strict);
    expect(ids(result)).toHaveLength(2);
    expect(result.rejected.duplicate).toBe(2);
    expect(sameProduct(items[0]!, items[3]!)).toBe(false);
  });

  it("matches whole words across spellings", () => {
    expect(mentions(normalize("RAM 16 GB, 1.500 W, caffè"), ["16GB"])).toBe(true);
    expect(mentions(normalize("RAM 16 GB, 1.500 W"), ["1500 W"])).toBe(true);
    expect(mentions(normalize("Macchina da caffè."), ["caffe"])).toBe(true);
    expect(mentions(normalize("SSD 116 GB"), ["16 GB"])).toBe(false);
  });
});
