/* Bakery numbers: one set of words for every bakery (owner's policy, Dec 24).
   Bakers never write or change what goes to review. Our own bakery goes first. Approved words are locked.
   One no about our words freezes every new sign-up. Pure: each step takes the saved state and gives back the next one.
   The words customers see come from assets/dcb-texts.js, so a change there changes the fingerprint and stops sign-ups until the owner says yes.
   Tests: node tools/sim/texts/a2p.mjs */
import '../../../../assets/dcb-texts.js';
const T = globalThis.DCBTexts, SITE = 'https://www.dreamcakebuilder.com';

/* The reviewer's link: the bakery's real order form with the Text Me box showing, before texts are on. Nothing sends from it. */
export const reviewerLink = slug => `${SITE}/request?shop=${encodeURIComponent(slug)}&optin=1`;
/* What a sample text's link opens: a made-up quote, or a made-up delivery to check (assets/dcb-sample.js). */
export const sampleLink = (slug, kind) => `${SITE}/${kind === 'details' ? 'confirm' : 'quote'}?shop=${encodeURIComponent(slug)}&sample=1`;

/* Every word here is approved by the owner (Dec 24): the texts, the description and how customers say yes. Our own bakery still has to pass with them first.
   {bakery} and {optin} are the only parts that change. Five samples is the most they take, so they are mixed from all three styles. */
export function wording() {
  const sample = ([style, kind]) => ({ kind, text: `${T.SAY[style][kind]} ${T.STOPLINE}` });
  return {
    description: "{bakery} is a bakery that makes custom cakes and treats. It texts its own customers about an order they asked for: the quote, payments that are due, delivery details, a reminder before pickup or delivery, a note when the order is on the way or delivered, and answers to their questions. Only customers who said yes to texts, or who texted the bakery first, get these texts. No ads.",
    messageFlow: `Customers say yes on the bakery's own order form, which opens without signing in: {optin} . The form is on dreamcakebuilder.com, the order software the bakery uses. Under the phone number is a box named "Text Me About My Order". It starts unchecked. The customer checks it and sends the form. It is optional, and they can order without it. Beside the box it says: "${T.consent('{bakery}')}" A customer can also say yes by texting START to the bakery's number. Terms: ${SITE}/terms Privacy: ${SITE}/privacy#text-messages Mobile numbers and consent are not shared with third parties or affiliates for marketing.`,
    samples: [['sweet', 'quote'], ['simple', 'due'], ['fun', 'details'], ['sweet', 'pickup'], ['fun', 'deliver']].map(sample),
    texts: T.SAY, // every text in every style: part of the fingerprint, not sent as samples
    box: 'Text Me About My Order',
    consent: T.consent('{bakery}'),
  };
}

export async function fingerprint(w = wording()) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([w.description, w.messageFlow, w.samples, w.texts, w.box, w.consent])));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* What one bakery sends to review. Only its name and its link go in; anything else handed over is ignored. */
export function forBakery({ bakery, slug }, w = wording()) {
  const name = T.clean(bakery, 80).replace(/[{}\n]/g, ' ').trim();
  if (!name || !slug) throw new Error('The bakery needs a name and an order form link.');
  const put = s => s.replaceAll('{bakery}', () => name).replaceAll('{optin}', () => reviewerLink(slug));
  const v = { first: 'Jamie', name: 'Alex', bakery: name, date: 'Saturday, January 16', due: 'Friday, January 8', time: '2:00 PM', amount: '$120.00', address: '12 Garden Lane' };
  const samples = w.samples.map(s => T.put(s.text, { ...v, link: sampleLink(slug, s.kind) }));
  return { description: put(w.description), messageFlow: put(w.messageFlow), samples, box: w.box, consent: put(w.consent) };
}

/* ---------- the lock ---------- */
export const newLock = ownBakeryId => { if (!ownBakeryId) throw new Error('Say which bakery goes first.'); return { ownBakeryId, approved: null, trying: null, frozen: null, handled: [] }; };

/* New words start here. They need the owner's yes, and only our own bakery can send them. */
export function propose(lock, print, { ownerYes, fixed } = {}) {
  if (ownerYes !== true) throw new Error('New words need the owner to say yes.');
  if (!print) throw new Error('No words to try.');
  if (lock.frozen && !String(fixed || '').trim()) throw new Error('Say what was fixed first.');
  return { ...lock, trying: print };
}

/* The phone companies said yes to our own bakery with these words: lock them, and lift a freeze. */
export function passed(lock, print, bakeryId) {
  if (bakeryId !== lock.ownBakeryId) throw new Error('Only our own bakery can prove new words.');
  if (!print || print !== lock.trying) throw new Error('These are not the words being tried.');
  return { ...lock, approved: print, trying: null, frozen: null };
}

/* One no about our words stops every new sign-up. key keeps the same no, told to us twice, from freezing again after the fix.
   A late no about words we already replaced changes nothing. */
export function freeze(lock, { key, codes = [], print, at }) {
  if (!key) throw new Error('A freeze needs its key.');
  if (lock.handled.includes(key)) return lock;
  const handled = [...lock.handled, key];
  if (print && lock.approved && print !== lock.approved && print !== lock.trying) return { ...lock, handled };
  return { ...lock, handled, trying: null, frozen: lock.frozen || { at, codes, key } };
}

/* May this bakery send these words right now? Used before Pay and before any free try. */
export function canSend(lock, { bakeryId, print }) {
  const no = (code, message) => ({ ok: false, code, message });
  if (!lock || !lock.ownBakeryId || !bakeryId || !print) return no('not_ready', 'Bakery numbers are not open yet.');
  if (bakeryId === lock.ownBakeryId && print === lock.trying) return { ok: true };
  if (lock.frozen) return no('frozen', 'New bakery numbers are paused while we fix something on our side. You were not charged.');
  if (!lock.approved) return no('not_proven', 'Bakery numbers are not open yet.');
  if (print !== lock.approved) return no('words_changed', 'Bakery numbers are paused for a moment. You were not charged.');
  return { ok: true };
}
