// The server's own check of a PDF style before a quote or invoice is made. The app sends the style it shows, but this decides.
// A style the artist's plan doesn't include is made in Business instead: their customer must still get the paper.
// The styles and their plans are in assets/invoice-templates.js, the same file Orders uses.
import "../../../assets/invoice-templates.js";

const templateFor = (globalThis as any).templateFor as (picked: unknown, tier: number) => string;

export async function exportLayout(admin: any, ownerId: string | null | undefined, picked: unknown): Promise<string> {
  let tier = 0;
  for (let i = 0; ownerId && i < 2; i++) { // asked twice, so one hiccup doesn't change a paying artist's style
    const r = await admin.rpc("dcb_tier_for", { p_user: ownerId }).then((x: any) => x, (error: unknown) => ({ error }));
    if (!r.error) { tier = Number(r.data) || 0; break; }
  }
  return templateFor(picked, tier);
}
export async function exportLayoutForShop(admin: any, businessId: string, picked: unknown): Promise<string> {
  const b = await admin.from("shop_businesses").select("owner_id").eq("id", businessId).maybeSingle();
  return exportLayout(admin, b.data?.owner_id, picked);
}
