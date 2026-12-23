/* Answers written once and shown on Home, poster pages, Your own car and How it works.
 * Keep them short and true for the prototype. */

export interface FaqItem {
  readonly q: string;
  readonly a: string;
}

const FAQ = {
  material: { q: "What is the poster made of?", a: "A 7 mm MDF board with the artwork printed on it, with a black or a white background." },
  sizes: { q: "Which size should I choose?", a: "40 × 60 cm is right for most walls: it reads well from across the room. 20 × 30 and 30 × 40 cm suit a desk, a shelf or a hallway. 50 × 70 cm is for a big wall." },
  ownCar: { q: "My car is not in the list. Can I still get it?", a: "Yes. Open “Your own car”, type the brand, the full model name, the year and the colour, and we make the same poster for it, at the same price." },
  figures: { q: "Who fills in the engine, power and speed?", a: "We do. We look up the real figures of your exact car and check them before we print." },
  howLong: { q: "How long does delivery take?", a: "Every poster is made to order, checked, printed and shipped with tracking. Plan on 7–10 business days in total (placeholder estimate for the prototype)." },
  gift: { q: "Can I send it as a gift?", a: "Yes. Tick “This order is a gift” at checkout: we leave the prices off the packing slip and you can add a short note." },
  track: { q: "Can I track my order without an account?", a: "Yes. Enter your order number on the Track order page. No account is needed." },
  realStore: { q: "Is this a real store?", a: "Not yet. This is a prototype: checkout is a demonstration, no payment is taken and nothing is shipped." },
} as const satisfies Record<string, FaqItem>;

export const HOME_FAQ: readonly FaqItem[] = [FAQ.sizes, FAQ.ownCar, FAQ.howLong, FAQ.gift, FAQ.realStore];
/** For a ready-made poster's page. */
export const POSTER_FAQ: readonly FaqItem[] = [FAQ.material, FAQ.sizes, FAQ.howLong, FAQ.gift];
export const OWN_CAR_FAQ: readonly FaqItem[] = [FAQ.figures, FAQ.material, FAQ.howLong, FAQ.realStore];
export const HOW_FAQ: readonly FaqItem[] = [FAQ.material, FAQ.ownCar, FAQ.track, FAQ.gift, FAQ.realStore];
