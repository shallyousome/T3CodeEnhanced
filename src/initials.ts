// ICU pinyin collation groups Han characters by their default reading.
const order = new Intl.Collator("zh-CN-u-co-pinyin");
const boundaries = Array.from("阿八嚓哒妸发旮哈讥咔垃妈拿噢啪期然撒塌挖昔压匝");
const letters = "abcdefghjklmnopqrstwxyz";
const cache = new Map<string, string>();
function initial(c: string) {
  const known = cache.get(c);
  if (known) return known;
  let lo = 0,
    hi = boundaries.length;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (order.compare(c, boundaries[mid]!) < 0) hi = mid;
    else lo = mid;
  }
  const value = letters[lo]!;
  cache.set(c, value);
  return value;
}
export function matchesInitials(name: string | null, query: string) {
  if (!name || !/^[a-z0-9]+$/.test(query) || !/\p{Script=Han}/u.test(name)) return false;
  return name
    .toLowerCase()
    .replace(/\p{Script=Han}/gu, initial)
    .replace(/[^a-z0-9]/g, "")
    .includes(query);
}
