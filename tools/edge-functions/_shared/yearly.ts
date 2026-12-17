// Remind Me Next Year: finds customers whose yearly occasion (birthday, anniversary) is coming up,
// from a business's saved orders. The Orders app (shop.html, yearlyList) uses the same rules, so keep them matching.
// Pure function: no database calls. `d` is the business snapshot (orders, events, customers, settings, yearlyDone).
export type Yearly = { key: string; who: string; first: string; occasion: string; next: string; days: number; ageTxt: string };

const OCCASIONS = ["birthday", "anniversary"];
const doy = (md: string) => { const [m, d] = md.split("-").map(Number); return [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d; };
const gap = (a: string, b: string) => { const x = Math.abs(doy(a) - doy(b)); return Math.min(x, 365 - x); };

export function yearlyDue(d: any, today: string, ahead = 28): Yearly[] {
  if (d?.settings?.yearly === false) return [];
  const orders: any[] = Array.isArray(d?.orders) ? d.orders : [];
  const names = new Map<string, string>([...(d?.eventsGone || []), ...(d?.events || [])].map((e: any) => [e.id, String(e.name || "").trim()]));
  const cust = new Map<string, any>((d?.customers || []).map((c: any) => [c.id, c]));
  const done = d?.yearlyDone || {};
  const ty = +today.slice(0, 4);
  const groups: Record<string, any[]> = {};
  for (const o of orders) {
    if (o?.kind !== "Order" || o.status === "Cancelled" || !/^\d{4}-\d\d-\d\d$/.test(o.date || "")) continue;
    const ev = (names.get(o.eventId) || "").toLowerCase();
    if (!OCCASIONS.includes(ev)) continue;
    const cid = o.customerId || String(o.email || "").toLowerCase() || String(o.customer || "").toLowerCase();
    if (!cid) continue;
    const c = cust.get(o.customerId);
    if (c && (c.blacklisted || c.emailSkip?.yearly)) continue;
    (groups[cid + "|" + ev] ||= []).push(o);
  }
  const out: Yearly[] = [];
  for (const [gk, os] of Object.entries(groups)) {
    os.sort((a, b) => b.date.localeCompare(a.date));
    // Party dates drift a few days from year to year, so dates within 3 weeks of each other count as one occasion.
    const clusters: any[][] = [];
    for (const o of os) {
      const cl = clusters.find((c) => gap(c[0].date.slice(5), o.date.slice(5)) <= 21);
      if (cl) cl.push(o); else clusters.push([o]);
    }
    for (const cl of clusters) {
      const last = cl[0], md = last.date.slice(5) === "02-29" ? "02-28" : last.date.slice(5);
      let next = `${ty}-${md}`;
      if (next < today) next = `${ty + 1}-${md}`;
      const days = Math.round((Date.parse(next + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 864e5);
      if (days < 0 || days > ahead) continue;
      // Already booked for this one (any order of theirs for the occasion within 10 days of the date)?
      const near = (os).some((o) => Math.abs(Date.parse(o.date + "T12:00:00Z") - Date.parse(next + "T12:00:00Z")) <= 10 * 864e5);
      if (near) continue;
      const ny = +next.slice(0, 4), key = `${gk}|${md}|${ny}`;
      if (done[key]) continue;
      const ev = (names.get(last.eventId) || "Birthday");
      const text = [last.notes, last.prodNotes, ...(last.items || []).map((i: any) => i?.notes)].filter(Boolean).join(" ");
      const m = text.match(/\b(?:turns?|turning|age[d]?|number|#)\s*(\d{1,2})\b|\b(\d{1,2})(?:st|nd|rd|th)\s+(?:birthday|anniversary)\b/i);
      const a = m ? +(m[1] || m[2]) : 0;
      const age = a >= 1 && a <= 100 ? a + (ny - +last.date.slice(0, 4)) : 0;
      const who = String(last.customer || cust.get(last.customerId)?.name || "A customer").trim();
      out.push({ key, who, first: who.split(/\s+/)[0], occasion: ev, next, days, ageTxt: age ? (ev.toLowerCase() === "birthday" ? `turns ${age}` : `${age} years`) : "" });
    }
  }
  return out.sort((a, b) => a.days - b.days);
}

// For the morning push and the daily email: only nudge on a couple of days so it isn't repeated for a month.
export const nudgeDays = (x: Yearly) => x.days === 28 || x.days === 14;
export const prettyDate = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
