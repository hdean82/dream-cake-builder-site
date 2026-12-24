/* Bakery numbers: the check before the Pay button and before any free try (owner's policy, Dec 24).
   Same check for both. If something can't be checked, the answer is no, with a reason the baker can read.
   Never ask for, pass in or save an EIN. Only the date on the IRS letter is needed here.
   Tests: node tools/sim/texts/a2p.mjs */
import { canSend } from './wording-lock.js';

/* Days after the date on the IRS letter. A new EIN takes time to reach the lists they check: the IRS says up to 2 weeks,
   Twilio says it can be longer. 30 is our own pick, not a Twilio number. */
export const EIN_WAIT_DAYS = 30;

const DAY = 864e5, text = v => typeof v === 'string' ? v.normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim() : '';
const STATES = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR'.split(' '));
const cellOf = v => { const d = String(v ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? '+1' + d : ''; };
const longDay = t => new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/* form: { kind:'sole'|'ein', first, last, bakery, cell, address, legal, legalAgain, einDate:'2026-12-23' }
   facts, found by the server and never sent by the page:
     cell    { number, type }   what a number lookup said: 'mobile', 'voip', 'landline'
     address { typed, real }    what an address lookup said about exactly this address
     optin   true when the reviewer's link was opened and the box was there
     lock, print, bakeryId      see wording-lock.js */
export function gate(form, facts, now = Date.now()) {
  const f = form || {}, k = facts || {}, blocks = [], no = (box, code, message) => blocks.push({ box, code, message });
  const ein = f.kind === 'ein';
  if (!ein && f.kind !== 'sole') no('kind', 'kind_missing', 'Tell us if your bakery has an EIN.');
  if (!text(f.first)) no('first', 'first_missing', 'Type your first name.');
  if (!text(f.last)) no('last', 'last_missing', 'Type your last name.');
  if (!text(f.bakery)) no('bakery', 'bakery_missing', "Type your bakery's name.");

  const cell = cellOf(f.cell);
  if (!cell) no('cell', 'cell_wrong', 'Check your cell number. It needs 10 numbers.');
  else if (!k.cell || k.cell.number !== cell || !k.cell.type) no('cell', 'cell_unchecked', "We couldn't check your cell number. Try again in a minute.");
  else if (k.cell.type !== 'mobile') no('cell', 'cell_not_mobile', 'Use the cell number from your phone company. App numbers like Google Voice and home phones won\'t work.');

  const a = text(f.address), m = a.match(/^(.+?),?\s+([A-Za-z]{2}),?\s+(\d{5})(?:-\d{4})?$/);
  if (!m || !STATES.has(m[2].toUpperCase()) || !/\d/.test(m[1])) no('address', 'address_incomplete', 'Type your full address: street, city, state (like MS) and ZIP.');
  else if (!k.address || text(k.address.typed) !== a) no('address', 'address_unchecked', "We couldn't check your address. Try again in a minute.");
  else if (k.address.real !== true) no('address', 'address_not_found', "We couldn't find that address. Check the street, city and ZIP.");

  if (ein) {
    const name = text(f.legal), again = text(f.legalAgain);
    if (!name) no('legal', 'legal_missing', 'Type the name on your IRS letter.');
    else if (name !== again) no('legal', 'legal_differs', 'The two names don\'t match. Type the name exactly like your IRS letter both times.');
    const d = /^\d{4}-\d{2}-\d{2}$/.test(f.einDate || '') ? Date.parse(f.einDate + 'T00:00:00Z') : NaN;
    if (Number.isNaN(d) || new Date(d).toISOString().slice(0, 10) !== f.einDate || d > now + DAY) no('einDate', 'ein_date_missing', 'Type the date on your IRS letter.');
    else if (now < d + EIN_WAIT_DAYS * DAY) no('einDate', 'ein_new', `Your EIN is new, so they may not find it yet. Come back on ${longDay(d + EIN_WAIT_DAYS * DAY)}. You were not charged.`);
  }

  if (k.optin !== true) no(null, 'optin_hidden', 'Bakery numbers are not ready for your order form yet. You were not charged.');
  const w = canSend(k.lock, { bakeryId: k.bakeryId, print: k.print });
  if (!w.ok) no(null, w.code, w.message);
  return { ok: !blocks.length, blocks };
}
