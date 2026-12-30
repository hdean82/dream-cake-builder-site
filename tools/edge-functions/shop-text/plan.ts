// What texts are due right now, worked out from the saved order book. No sending and no database here, so tools/sim/texts can test every date.
import "../../../assets/dcb-texts.js";
export const T = (globalThis as any).DCBTexts;
const cents = (n: number) => Math.round(+((+n || 0) * 100).toFixed(6)) / 100;
export const money = (n: number) => { const c = cents(n); return "$" + c.toLocaleString("en-US", { minimumFractionDigits: c % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const longDay = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }) : "";
export const t12 = (t: string) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? `${(+m[1] % 12) || 12}:${m[2]} ${+m[1] < 12 ? "AM" : "PM"}` : ""; };
export function localNow(tz: string, at = new Date()) {
  let p; try { p = new Intl.DateTimeFormat("en-CA", { timeZone: tz || "America/Chicago", hour: "2-digit", minute: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(at); } catch { return localNow("America/Chicago", at); }
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { day: `${g("year")}-${g("month")}-${g("day")}`, hour: +g("hour"), clock: `${g("hour")}:${g("minute")}` };
}
export const OPEN = 9, CLOSE = 20, MORNING = 10; // texts go out 9 AM to 8 PM, reminders from 10 AM
// Same sums as withTax and schedRows in shop-notify (totals and schedCustom in shop.html).
export function owes(o: any, taxes: any[]) {
  let ss = 0, tt = 0; // subtotal and tax are each whole cents before they are added, the same as the Orders app
  for (const it of o.items || []) { const sub = (+it.price || 0) * (+it.qty || 1), rate = it.taxRate != null ? +it.taxRate || 0 : +((taxes || []).find((x) => x.id === it.tax)?.rate || 0); ss += sub; tt += sub * rate / 100; }
  const paid = cents((o.payments || []).reduce((a: number, p: any) => a + (+p.amount || 0), 0)); const total = cents(cents(ss) + cents(tt) + (o.handoff === "Delivered" ? cents(+o.fee || 0) : 0));
  return { total, paid, bal: cents(total - paid) };
}
function rows(o: any, total: number, paid: number) {
  let fixed = 0, rn = 0, room = total; const L = o.sched as any[];
  const am = L.map((x) => { if (x.kind === "rest") return null; const a = x.kind === "pct" ? Math.round(total * (+x.value || 0)) / 100 : (+x.value || 0); fixed += a; return a; });
  const restN = am.filter((a) => a == null).length, rest = Math.max(0, cents(total - fixed)), each = Math.floor(rest / Math.max(1, restN) * 100 + 1e-6) / 100; let cash = Math.max(0, paid);
  return L.map((x, i) => { let a = am[i] == null ? (++rn === restN ? cents(rest - each * (restN - 1)) : each) : cents(am[i] as number); a = cents(Math.min(a, Math.max(0, room))); room = cents(room - a); const got = cents(Math.max(0, Math.min(a, cash))); cash = cents(cash - got);
    return { id: String(x.id || i), due: String(x.due || ""), left: cents(a - got), remind: x.remind !== false }; });
}
export function person(o: any, d: any) {
  const c = (Array.isArray(d.customers) ? d.customers : []).find((x: any) => x && o.customerId && x.id === o.customerId), full = String(o.customer || "").trim(), f = String(c?.first || "").trim();
  return { id: c ? String(c.id) : "", who: full || [c?.first, c?.last].filter(Boolean).join(" "), first: f && (!full || full.toLowerCase().startsWith(f.toLowerCase())) ? f : full.split(/\s+/)[0], phone: T.phone(o.phone) || T.phone(c?.phone) || T.phone(c?.phone2) };
}
export type Due = { kind: string; order: any; dedupe: string; v: Record<string, string>; link?: "quote" | "confirm" };
export const baseVars = (o: any, d: any) => { const st = d.settings || {}, p = person(o, d); return { first: p.first, name: String(st.txt?.name || ""), bakery: String(st.biz || ""), date: longDay(o.date), time: t12(o.time), address: String(o.address || "").trim() }; };
// The reminders for one bakery on one day. Each has its own key with the date in it, so it goes once, and again only if the order moves to a new date.
export function dueToday(d: any, day: string): Due[] {
  const set = d.settings?.txt || {}, out: Due[] = [];
  for (const o of Array.isArray(d.orders) ? d.orders : []) {
    if (!o?.id || o.kind !== "Order" || !o.date || o.imported || o.sample || ["Cancelled", "Completed"].includes(o.status) || o.date < day) continue;
    const v = baseVars(o, d), add = (kind: string, key: string, x: Partial<Due> = {}, more: Record<string, string> = {}) => { if (T.on(set, kind)) out.push({ kind, order: o, dedupe: `${kind}:${o.id}:${key}`, v: { ...v, ...more }, ...x }); };
    const t = owes(o, d.taxes || []), target = addDays(day, 2);
    if (t.bal > 0.005) {
      if (o.plan === "c" && Array.isArray(o.sched) && o.sched.length) {
        let room = t.bal, sum = 0;
        for (const r of rows(o, t.total, t.paid)) { const left = Math.min(r.left, room); room = cents(room - left); sum = cents(sum + left); if (left > 0.005 && r.remind && r.due === target) { add("due", r.due, { link: "quote" }, { amount: money(sum), due: longDay(r.due) }); break; } }
      } else {
        const st = d.settings || {}, due = addDays(o.date, -(st.finalDays != null && st.finalDays !== "" ? +st.finalDays : 7));
        if (due === target) add("due", due, { link: "quote" }, { amount: money(t.bal), due: longDay(due) });
      }
    }
    if (o.handoff === "Delivered") { if (o.date === addDays(day, 7)) add("details", o.date, { link: "confirm" }); if (o.date === addDays(day, 1)) add("deliver", o.date); }
    else if (o.handoff !== "Shipped" && o.date === addDays(day, 1)) add("pickup", o.date);
  }
  return out;
}
