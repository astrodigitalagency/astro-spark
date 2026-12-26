// Where the photos of a group stand on the Gallery page. The owner only gives a list, wide and tall mixed.

/** Large screens, as row numbers: first one wide photo over the full width when `lead`, then pairs, and three small ones when three are left. */
export function rows(wide: boolean[], lead = false) {
  const left = wide.map((_, i) => i);
  const out: number[][] = [];
  if (lead && wide[0]) out.push(left.splice(0, 1));
  while (left.length) out.push(left.splice(0, left.length === 3 ? 3 : 2));
  return out;
}

/** Phones: one wide photo, then two small ones, and so on. Wide photos get the full width first, tall ones stand in pairs. */
export function phone(wide: boolean[]) {
  const all = wide.map((_, i) => i);
  const byShape = [...all.filter((i) => wide[i]), ...all.filter((i) => !wide[i])];
  const full = byShape.slice(0, Math.ceil(wide.length / 3)).sort((a, b) => a - b);
  const small = all.filter((i) => !full.includes(i)).sort((a, b) => Number(wide[a]) - Number(wide[b]) || a - b);
  const out: { photo: number; full: boolean }[] = [];
  while (full.length || small.length) {
    if (full.length) out.push({ photo: full.shift()!, full: true });
    const pair = small.splice(0, 2);
    out.push(...pair.map((photo) => ({ photo, full: pair.length === 1 })));
  }
  return out;
}
