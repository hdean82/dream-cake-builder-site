/* Bakery numbers: what the money does after a no (owner's policy, Dec 24). SERVER ONLY, never in a page.
   PRACTICE: this only writes down what should happen. It has no way to charge, refund, email or text. LIVE stays false until the owner says so.
   Safe to run twice: every line has its own key, and the store must refuse a key it already has.

   store, given by the caller:
     insertOnce(key, row) -> { inserted, row }   one step in the database (a unique key), and gives back the row that is saved
     get(key) -> row or null
     changeLock(fn) -> the new lock              reads, changes and saves the wording lock in one step
   Tests: node tools/sim/texts/a2p.mjs */
import { decide, settle, OUTCOME } from './a2p-policy.js';
import { freeze } from './wording-lock.js';

export const LIVE = false;

const id = s => { if (!/^[\w-]{1,80}$/.test(String(s?.signup ?? '')) || !Number.isInteger(s?.submission) || s.submission < 1) throw new Error('Which sign-up and which try?'); return `${s.signup}:${s.submission}`; };
const iso = t => new Date(t).toISOString();

/* The answer that stands for this try: the owner's, or else the first one. Two different answers for one try wait for the owner. */
async function standing(store, k) {
  const owner = await store.get('settled:' + k); if (owner) return owner;
  const first = await store.get('decision:' + k); if (!first) return null;
  const other = await store.get('conflict:' + k);
  return other ? { ...first, ...decide([]), because: 'two_answers', resendable: first.resendable && other.resendable, freezeWording: first.freezeWording || other.freezeWording } : first;
}

/* The $9 starts again. What they lost while waiting on us goes on the end of their paid month. */
async function giveDaysBack(store, from, key, paidUntil, now) {
  const p = await store.get(from); if (!p) return null;
  const end = Date.parse(paidUntil), lost = Math.max(0, now - Date.parse(p.from)); if (Number.isNaN(end)) throw new Error('When is the month paid until?');
  return (await store.insertOnce(key, { type: 'monthly_resume', to: iso(now), giveBack: true, days: Math.round(lost / 864e4) / 10, paidUntil: iso(end + lost), live: LIVE })).row;
}

async function apply(store, k, d, { print, now }) {
  if (d.freezeWording) await store.changeLock(l => freeze(l, { key: k, codes: d.reasons.map(r => r.code), print, at: iso(now) }));
  if (d.monthly !== 'go') await store.insertOnce('pause:' + k, { type: 'monthly_pause', from: iso(now), live: LIVE });
  if (d.outcome !== OUTCOME.DREAM) return;
  const { row } = await store.insertOnce('fee:' + k, { type: 'retry_fee', payer: 'dream', live: LIVE, at: iso(now) });
  // they paid before we learned it was our fault: written down for the owner, never paid back by itself
  if (row.payer === 'baker') await store.insertOnce('owed:' + k, { type: 'owed_to_baker', cents: row.cents, live: LIVE, at: iso(now) });
}

/* The phone companies said no. Call it as often as they tell us. */
export async function onRejection(s, codes, { store, print, now = Date.now() }) {
  const k = id(s), d = decide(codes), row = { type: 'decision', ...d, at: iso(now), live: LIVE };
  const { inserted, row: saved } = await store.insertOnce('decision:' + k, row);
  const same = inserted || JSON.stringify(saved.reasons.map(r => r.code)) === JSON.stringify(d.reasons.map(r => r.code));
  if (!same && (saved.outcome !== d.outcome || saved.resendable !== d.resendable)) await store.insertOnce('conflict:' + k, { ...row, type: 'conflict' });
  const now_ = await standing(store, k);
  await apply(store, k, { ...now_, freezeWording: d.freezeWording || now_.freezeWording, reasons: d.reasons }, { print, now });
  return now_;
}

/* The owner settles a try that was needs_review. Once: a second, different answer is refused. */
export async function onSettled(s, reason, { store, byOwner, print, now = Date.now() }) {
  const k = id(s), was = await standing(store, k);
  if (!was) throw new Error('There is no decision for this try.');
  const d = { ...settle(reason, { byOwner }), resendable: was.resendable };
  if (was.outcome !== OUTCOME.REVIEW && was.reasons[0]?.code !== reason) throw new Error('This try is already decided.');
  const { row } = await store.insertOnce('settled:' + k, { type: 'settled', ...d, at: iso(now), live: LIVE });
  if (row.reasons[0].code !== reason) throw new Error('This try is already decided.');
  await apply(store, k, d, { print, now });
  if (d.outcome === OUTCOME.BAKER) await store.insertOnce('resume:' + k, { type: 'monthly_resume', to: iso(now), giveBack: false, live: LIVE });
  return d;
}

/* Our words are frozen, so a baker who fixed their own part still can't send it. Their $9 stops too. */
export async function pauseWhileFrozen(s, { store, now = Date.now() }) {
  const k = id(s), d = await standing(store, k);
  if (d?.outcome !== OUTCOME.BAKER || await store.get('fee:' + k)) return false;
  await store.insertOnce('frozen:' + k, { type: 'monthly_pause', from: iso(now), live: LIVE }); return true;
}

/* The baker tapped Pay for another try. gate is the answer from pre-signup-gate.js, made just now on the server. */
export async function bakerPaysRetry(s, { store, gate, feeCents, shownCents, paidUntil, now = Date.now() }) {
  const k = id(s), no = (code, message, more) => ({ recorded: false, code, message, ...more });
  const d = await standing(store, k);
  if (!d || d.outcome !== OUTCOME.BAKER || !d.resendable) return no('not_theirs', 'Nothing to pay right now.');
  if (gate?.blocks?.some(b => b.code === 'frozen')) await pauseWhileFrozen(s, { store, now });
  if (!gate || gate.ok !== true) return no('gate', gate?.blocks?.[0]?.message || 'Check your information first.', { blocks: gate?.blocks || [] });
  if (!Number.isInteger(feeCents) || feeCents <= 0 || feeCents !== shownCents) return no('price', 'The price changed. Refresh and try again.');
  const key = 'fee:' + k, { inserted, row } = await store.insertOnce(key, { type: 'retry_fee', payer: 'baker', cents: feeCents, live: LIVE, at: iso(now) });
  if (row.payer !== 'baker') return no('not_theirs', 'Nothing to pay right now.');
  const back = await giveDaysBack(store, 'frozen:' + k, 'unfrozen:' + k, paidUntil, now);
  return { recorded: true, again: !inserted, key, cents: row.cents, paidUntil: back ? back.paidUntil : paidUntil, live: LIVE };
}

/* Dream sends it back in, free. The $9 starts again, and the days they lost go on the end of their paid month. */
export async function dreamResends(s, { store, gate, paidUntil, now = Date.now() }) {
  const k = id(s), d = await standing(store, k), no = (code, message, more) => ({ resend: false, code, message, ...more });
  if (!d || d.outcome !== OUTCOME.DREAM || !d.resendable) return no('not_ours', 'This try is not ours to send.');
  if (!gate || gate.ok !== true) return no('gate', gate?.blocks?.[0]?.message || 'Check the information first.', { blocks: gate?.blocks || [] });
  const again = !!await store.get('resume:' + k), row = await giveDaysBack(store, 'pause:' + k, 'resume:' + k, paidUntil, now);
  if (!row) throw new Error('The pause was never written down.');
  return { resend: true, again, paidUntil: row.paidUntil, days: row.days, live: LIVE };
}
