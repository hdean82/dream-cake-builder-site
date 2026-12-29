// Private calendar feed for a cake artist's orders, for Google, Apple or Outlook Calendar.
// GET /functions/v1/shop-calendar?t=<calendar token>  ->  text/calendar
// The token is a long random key only the artist has; they can replace it any time.
// Each fetch records calendar_seen_at so Orders can show the phone calendar as Connected.
// Money here must match totals() in shop.html: whole cents, and a booked order keeps the tax rate it was booked with.
import { createClient } from "npm:@supabase/supabase-js@2.118.0";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const esc = (v: unknown) => String(v ?? "").replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => "\\" + m).replace(/\r?\n/g, "\\n");
// Calendar lines may be 75 bytes at most. Split between whole characters so accents and emoji survive.
const enc = new TextEncoder();
const fold = (line: string) => { const out: string[] = []; let s = "", n = 0; for (const c of line) { const b = enc.encode(c).length; if (n + b > 74) { out.push(s); s = " "; n = 1; } s += c; n += b; } out.push(s); return out.join("\r\n"); };
const ymd = (iso: string) => iso.replace(/-/g, "");
function nextDay(iso: string) { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); }
const cents = (n: unknown) => Math.round(+((+(n as number) || 0) * 100).toFixed(6)) / 100;
const money = (n: number) => "$" + cents(n).toFixed(2);

function totals(o: any, taxes: any[]) {
  let sub = 0, tax = 0;
  for (const it of o.items || []) {
    const s = (+it.price || 0) * (+it.qty || 1);
    const rate = it.taxRate != null ? +it.taxRate || 0 : +(taxes.find((x: any) => x.id === it.tax)?.rate || 0);
    sub += s; tax += s * rate / 100;
  }
  const fee = o.handoff === "Delivered" ? cents(o.fee) : 0, total = cents(cents(sub) + cents(tax) + fee);
  const paid = cents((o.payments || []).reduce((a: number, p: any) => a + (+p.amount || 0), 0));
  return { total, bal: Math.max(0, cents(total - paid)) };
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const t = url.searchParams.get("t") || "";
  if (req.method !== "GET" || !UUID.test(t)) return new Response("Not found", { status: 404 });
  const b = await admin.from("shop_businesses").select("id,name,calendar_seen_at").eq("calendar_token", t).maybeSingle();
  if (b.error) return new Response("Try again soon", { status: 503 });
  if (!b.data) return new Response("Not found", { status: 404 });
  if (!b.data.calendar_seen_at || Date.now() - Date.parse(b.data.calendar_seen_at) > 30 * 60e3) await admin.from("shop_businesses").update({ calendar_seen_at: new Date().toISOString() }).eq("id", b.data.id);
  const snap = await admin.from("shop_snapshots").select("data").eq("business_id", b.data.id).maybeSingle();
  // An empty calendar would wipe every order off the phone, so a failed read asks the calendar app to try later instead.
  if (snap.error) return new Response("Try again soon", { status: 503 });
  const d: any = snap.data?.data || {};
  const st = d.settings || {};
  const full = st.calDetails === true; // Sim R2 S-13: phone numbers, delivery addresses and prep notes only when the artist asks
  const events: any[] = [...(Array.isArray(d.events) ? d.events : []), ...(Array.isArray(d.eventsGone) ? d.eventsGone : [])]; // deleted types stay known to old orders
  const taxes: any[] = Array.isArray(d.taxes) ? d.taxes : [];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines: string[] = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dream Cake Builder//Orders//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    fold("X-WR-CALNAME:" + esc((st.biz || b.data.name || "Cake") + " orders")), "X-PUBLISHED-TTL:PT1H", "REFRESH-INTERVAL;VALUE=DURATION:PT1H"];
  const cutoff = new Date(); cutoff.setMonth(cutoff.getMonth() - 3);
  const from = cutoff.toISOString().slice(0, 10);
  const todayUtc = new Date().toISOString().slice(0, 10);
  for (const o of Array.isArray(d.orders) ? d.orders : []) {
    if (!o?.id || !o.date || o.date < from || !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) continue;
    // Quotes the customer said no to, or that ran out, come off the phone calendar.
    if (o.kind === "Quote" && o.approval?.status !== "approved" && (o.approval?.status === "declined" || (+o.expiryDays > 0 && /^\d{4}-\d{2}-\d{2}$/.test(o.issued || "") && new Date(Date.parse(o.issued + "T12:00:00Z") + (+o.expiryDays + 1) * 864e5).toISOString().slice(0, 10) < todayUtc))) continue;
    const cancelled = o.status === "Cancelled";
    const what = ({ Collected: "Pickup", Delivered: "Delivery", Shipped: "Ship" } as Record<string, string>)[o.handoff] || "Pickup";
    const items = (o.items || []).filter((i: any) => !i.discount && !i.rush).map((i: any) => (i.notes || i.typeName || "Item") + (+i.qty > 1 ? ` × ${i.qty}` : "")).join(", ");
    const { total, bal } = totals(o, taxes);
    const ev = events.find((e) => e.id === o.eventId)?.name || "";
    const desc = [items, ev && `Occasion: ${ev}`, o.status && `Status: ${o.status}`, `Total ${money(total)} · Balance ${money(cancelled ? 0 : bal)}`,
      full && o.phone && `Phone: ${o.phone}`, full && o.prodNotes].filter(Boolean).join("\n");
    lines.push("BEGIN:VEVENT", `UID:${String(o.id).replace(/[^\w-]/g, "")}@dreamcakebuilder.com`, `DTSTAMP:${stamp}`);
    if (o.time && /^\d{2}:\d{2}$/.test(o.time)) {
      const [h, m] = o.time.split(":").map(Number); const end = h * 60 + m + 30;
      lines.push(`DTSTART:${ymd(o.date)}T${o.time.replace(":", "")}00`,
        end >= 1440 ? `DTEND:${ymd(o.date)}T235900` : `DTEND:${ymd(o.date)}T${String(Math.floor(end / 60)).padStart(2, "0")}${String(end % 60).padStart(2, "0")}00`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${ymd(o.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(o.date))}`);
    }
    lines.push(fold(`SUMMARY:${esc(`${cancelled ? "CANCELLED · " : o.kind === "Quote" ? "Quote · " : ""}${what}: ${o.customer || "Customer"} (#${o.no || ""})`)}`),
      fold(`DESCRIPTION:${esc(desc)}`));
    if (full && o.address && o.handoff !== "Collected") lines.push(fold(`LOCATION:${esc(o.address)}`));
    if (cancelled) lines.push("STATUS:CANCELLED"); else if (o.kind === "Quote") lines.push("STATUS:TENTATIVE"); else lines.push("STATUS:CONFIRMED");
    lines.push("END:VEVENT");
  }
  // Tastings and consultations booked online.
  const bk = await admin.from("shop_bookings").select("id,kind,day,at,mins,first_name,last_name,phone,note,how,status").eq("business_id", b.data.id).neq("status", "cancelled").gte("day", from).order("day").limit(1000);
  if (bk.error) return new Response("Try again soon", { status: 503 });
  for (const x of bk.data || []) {
    const [h, m] = String(x.at).split(":").map(Number), end = Math.min(1439, h * 60 + m + (+x.mins || 30)), p2 = (n: number) => String(n).padStart(2, "0");
    const name = st.book?.kinds?.[x.kind]?.name || (x.kind === "c" ? "Consultation" : "Tasting");
    lines.push("BEGIN:VEVENT", `UID:bk-${x.id}@dreamcakebuilder.com`, `DTSTAMP:${stamp}`, `DTSTART:${ymd(x.day)}T${p2(h)}${p2(m)}00`, `DTEND:${ymd(x.day)}T${p2(Math.floor(end / 60))}${p2(end % 60)}00`,
      fold(`SUMMARY:${esc(`${name}: ${x.first_name} ${x.last_name}`)}`),
      fold(`DESCRIPTION:${esc([x.how === "pickup" && "Take-home box pickup", x.how === "call" && "Phone or video call", x.status === "new" && "Needs confirming", full && x.phone && `Phone: ${x.phone}`, full && x.note].filter(Boolean).join("\n"))}`),
      x.status === "new" ? "STATUS:TENTATIVE" : "STATUS:CONFIRMED", "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "private, max-age=300", "Content-Disposition": 'inline; filename="orders.ics"', "X-Robots-Tag": "noindex" },
  });
});
