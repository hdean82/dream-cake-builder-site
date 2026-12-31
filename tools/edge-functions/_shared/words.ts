// The Studio never says frosting (owner, Dec 31, Pass 10S and 10T). Piper is told so in her instructions, and this is the safety net on every answer she sends to the Studio.
// Words inside double quotes stay as they are: they are what a customer wants written on the cake.
const SWAP: [RegExp, string][] = [
  [/\bfrostings\b/gi, "icings"], [/\bfrosting\b/gi, "icing"], [/\bunfrosted\b/gi, "plain"], [/\bfrosted\b/gi, "iced"],
  [/\b(fill|stack|coat|chill|level|crumb coat|bake) and frost\b/gi, "$1 and ice"], [/\b(to|then|and then|you|can|before you|when you|after you) frost (?=(the|a|an|each|every|your|it|them|one|both|all)\b)/gi, "$1 ice "],
];
const same = (from: string, to: string) => /^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to;
export const noFrosting = (t: string): string => t.split(/("[^"\n]*"|\u201c[^\u201d\n]*\u201d)/).map((p, i) => i % 2 ? p : SWAP.reduce((s, [re, to], k) => k < 4
  ? s.replace(re, (m) => same(m, to)) : s.replace(re, to), p).replace(/\b([Aa]) (iced|icing)\b/g, "$1n $2")).join("");
// The same for a whole plan. Writing for the cake (message, text) and single words (the Studio's own keys, like "frosted") are never touched.
export const noFrostingIn = (v: any, key = ""): any => typeof v === "string" ? (/^(message|text)$/.test(key) || !/\s/.test(v.trim()) ? v : noFrosting(v))
  : Array.isArray(v) ? v.map((x) => typeof x === "string" && /^(look|understood|unmatched|approximated|handwork|notes|how|guessed)$/.test(key) ? noFrosting(x) : noFrostingIn(x, key))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, noFrostingIn(x, k)])) : v;
