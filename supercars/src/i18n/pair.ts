/** One piece of text in both languages. TypeScript fails the build if the Arabic side misses a key. */
export const pair = <T>(en: T, ar: NoInfer<T>): { readonly en: T; readonly ar: T } => ({ en, ar });

/** Arabic counts: 1, 2, a few (3–10) and many (11 and more) each take their own word. */
export function arCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const last = n % 100;
  return last >= 3 && last <= 10 ? `${n} ${few}` : `${n} ${many}`;
}
