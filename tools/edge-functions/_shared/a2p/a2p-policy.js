/* Bakery numbers: who pays when the phone companies say no (owner's policy, Dec 24). Pure rules: no network, no money, no database.
   The code meanings come from search summaries of Twilio's own pages (Dec 24), because twilio.com can't be opened from our builds.
   Check each one on the live page before anything real. A code that is not listed is never a guess: it goes to needs_review.
   Tests: node tools/sim/texts/a2p.mjs */

export const OUTCOME = Object.freeze({ BAKER: 'baker_pays', DREAM: 'dream_covers', REVIEW: 'needs_review' });

const BAKER = 'baker', DREAM = 'dream', REVIEW = 'review', GENERIC = 'generic';
const row = (side, why, more) => Object.freeze({ side, why, ...more });

/* box: which box on Fix It and Send It Again to mark. final: Twilio says it can't simply be sent again. */
export const CODES = Object.freeze({
  // The baker's own information
  30751: row(BAKER, 'The cell is not one the phone companies can text', { box: 'cell' }),
  30795: row(BAKER, 'The EIN or the name does not match IRS records', { box: 'legal' }),
  30915: row(BAKER, 'Signed up without an EIN, but the business has one', { box: 'kind' }),
  30918: row(BAKER, 'The name is not the exact name on the IRS letter', { box: 'legal' }),

  // Words, consent and pages Dream made
  30882: row(DREAM, 'Terms link missing or not good enough'),
  30886: row(DREAM, 'What the texts are for is not clear'),
  30887: row(DREAM, 'How to stop texts is not clear'),
  30889: row(DREAM, 'A phone number in a sample text'),
  30890: row(DREAM, 'The HELP answer is not complete'),
  30892: row(DREAM, 'A shared short link in a sample text'),
  30893: row(DREAM, 'The sample texts do not fit'),
  30896: row(DREAM, 'How customers say yes is not clear'),
  30908: row(DREAM, 'Privacy page missing or not good enough'),
  30909: row(DREAM, 'How customers say yes is not complete, or could not be checked'),
  30910: row(DREAM, 'The sign-up words are not all in English'),
  30911: row(DREAM, 'The same words were used in several places'),
  30912: row(DREAM, 'The words sound like personal texts'),
  30913: row(DREAM, 'One yes covers ads and order texts'),
  30914: row(DREAM, 'The title Dream wrote does not match the owner name'),
  30916: row(DREAM, 'Dream picked the wrong kind of texting'),
  30917: row(DREAM, 'Not every way to say yes is described'),
  30923: row(DREAM, 'Saying yes to texts looks required'),
  30924: row(DREAM, 'The words beside the box are missing something'),
  30925: row(DREAM, 'The box looks checked to start with'),
  30927: row(DREAM, 'The proof shows another company'),
  30931: row(DREAM, 'There is no clear way to say no'),

  // Known, but the code alone does not say whose fault it is
  30747: row(REVIEW, 'This address is on too many sign-ups'),
  30748: row(REVIEW, 'This phone number is on too many sign-ups'),
  30749: row(REVIEW, 'This email is on too many sign-ups'),
  30750: row(REVIEW, 'This cell is on too many sign-ups'),
  30752: row(REVIEW, 'The 24 hours to reply YES ran out. Sending that text again is free'),
  30753: row(REVIEW, 'The email was not accepted'),
  30796: row(REVIEW, 'The kind of business does not match'),
  30883: row(REVIEW, 'Content is not allowed', { final: true }),
  30884: row(REVIEW, 'Marked as spam or phishing', { final: true }),
  30885: row(REVIEW, 'Marked as high risk', { final: true }),
  30888: row(REVIEW, 'Needs an age check'),
  30891: row(REVIEW, 'The website does not open'),
  30894: row(REVIEW, 'The bakery information does not fit the words'),
  30897: row(REVIEW, 'Content is not allowed'),
  30900: row(REVIEW, 'This kind of texting is not open to this bakery'),
  30903: row(REVIEW, 'The no-EIN sign-up was not right, for one of several reasons'),
  30907: row(REVIEW, 'The website does not match the bakery'),
  30919: row(REVIEW, 'The website does not say enough about the bakery'),
  30920: row(REVIEW, 'The website is only a form'),
  30921: row(REVIEW, 'The website needs a sign-in'),
  30922: row(REVIEW, 'The website did not pass'),

  // These say only "no". Twilio says to use the more exact code when there is one.
  30794: row(GENERIC, 'General sign-up error'),
  30880: row(GENERIC, 'No reason given'),
  30899: row(GENERIC, 'A phone company said no'),
  30902: row(GENERIC, 'A phone company said no'),
});

/* Reasons with no Twilio code we could confirm. Only the owner picks one of these, while settling a review. */
export const OWNER_REASONS = Object.freeze({
  ein_wrong: row(BAKER, 'The EIN is wrong', { box: 'kind' }),
  irs_name_mismatch: row(BAKER, 'The name does not match the IRS letter', { box: 'legal' }),
  address_invalid: row(BAKER, 'The address is not a real mailing address', { box: 'address' }),
  cell_invalid: row(BAKER, 'The cell is not a real cell number', { box: 'cell' }),
  document_mismatch: row(BAKER, 'A paper they sent does not match', { box: 'legal' }),
  dream_wording: row(DREAM, 'Words Dream wrote'),
  dream_optin: row(DREAM, 'How the box or the yes was shown'),
});

/* monthly: go = the $9 goes on. pause = stopped, the lost days are given back. hold = don't take the next $9 until the owner settles it. */
const PLAN = {
  [OUTCOME.BAKER]: { payer: 'baker', payButton: true, monthly: 'go', title: 'Fix It and Send It Again' },
  [OUTCOME.DREAM]: { payer: 'dream', payButton: false, monthly: 'pause', title: 'This One Is on Us', text: "Nothing to fix and nothing to pay. We are fixing our part and will send it again. Your monthly payment is paused, and you get those days back." },
  [OUTCOME.REVIEW]: { payer: null, payButton: false, monthly: 'hold', title: 'We Are Looking Into It', text: "Nothing to pay right now. We are checking why they said no." },
};
const result = (outcome, reasons, more) => ({ outcome, ...PLAN[outcome], freezeWording: false, resendable: true, ...more, reasons });

const codeOf = c => { const v = c && typeof c === 'object' ? c.error_code ?? c.errorCode ?? c.code : c; return String(v ?? '').trim(); };

/* decide(["30795"]) or decide(Twilio's errors list) */
export function decide(codes) {
  const list = [...new Set((Array.isArray(codes) ? codes : [codes]).map(codeOf).filter(Boolean))].sort();
  const reasons = list.map(code => ({ code, ...(Object.hasOwn(CODES, code) ? CODES[code] : { side: 'unknown', why: 'Not on our list' }) }));
  const exact = reasons.filter(r => r.side !== GENERIC), has = side => exact.some(r => r.side === side);
  const baker = has(BAKER), dream = has(DREAM), unclear = has(REVIEW) || has('unknown') || !exact.length;
  const more = {
    freezeWording: dream, // our words are known to be bad, even when the baker's information is wrong too
    resendable: !reasons.some(r => r.final),
    boxes: [...new Set(exact.filter(r => r.side === BAKER).map(r => r.box))],
  };
  if (unclear) return result(OUTCOME.REVIEW, reasons, { ...more, because: exact.length ? 'unclear' : 'no_reason' });
  if (baker && dream) return result(OUTCOME.REVIEW, reasons, { ...more, because: 'both' });
  return result(baker ? OUTCOME.BAKER : OUTCOME.DREAM, reasons, more);
}

/* The owner settles a review with one of OWNER_REASONS. Nobody else can, and never by default. */
export function settle(reason, { byOwner } = {}) {
  if (byOwner !== true) throw new Error('Only the owner can settle a review.');
  if (!Object.hasOwn(OWNER_REASONS, reason)) throw new Error('Pick a reason from the list.');
  const r = OWNER_REASONS[reason], dream = r.side === DREAM;
  return result(dream ? OUTCOME.DREAM : OUTCOME.BAKER, [{ code: reason, ...r }], { freezeWording: dream, boxes: dream ? [] : [r.box] });
}
