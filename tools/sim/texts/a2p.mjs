/* Bakery numbers: who pays, the check before paying, the money rules and the locked words. Nothing is charged, sent or saved: the store is made up.
   Run: node tools/sim/texts/a2p.mjs */
import fs from 'node:fs';
const A = '../../edge-functions/_shared/a2p/';
const { decide, settle, CODES, OWNER_REASONS } = await import(A + 'a2p-policy.js');
const W = await import(A + 'wording-lock.js'), { gate, EIN_WAIT_DAYS } = await import(A + 'pre-signup-gate.js'), B = await import(A + 'billing-decision.js');
let bad = 0, n = 0; const ok = (t, v, x) => { n++; if (!v) { bad++; console.log('FAIL', t, x === undefined ? '' : JSON.stringify(x)); } };
const throws = async (t, f, rx) => { try { await f(); ok(t, false, 'did not stop'); } catch (e) { ok(t, rx.test(e.message), e.message); } };
const DAY = 864e5, NOW = Date.parse('2027-02-10T15:00:00Z');

// ---------- who pays ----------
const side = s => Object.keys(CODES).filter(c => CODES[c].side === s);
for (const c of side('baker')) { const d = decide([c]); ok('baker pays ' + c, d.outcome === 'baker_pays' && d.payButton && !d.freezeWording && d.monthly === 'go' && d.boxes[0], d); }
for (const c of side('dream')) { const d = decide([c]); ok('on us ' + c, d.outcome === 'dream_covers' && !d.payButton && d.freezeWording && d.monthly === 'pause' && d.title === 'This One Is on Us', d); }
for (const c of [...side('review'), ...side('generic')]) { const d = decide([c]); ok('waits ' + c, d.outcome === 'needs_review' && d.payer === null && !d.payButton && !d.freezeWording && d.monthly === 'hold', d); }
{ const d = decide(['30795', '30896']); ok('both at fault waits, nobody is charged, words still freeze', d.outcome === 'needs_review' && d.because === 'both' && !d.payButton && d.payer === null && d.freezeWording, d); }
for (const x of [['99999'], ['30795', '99999'], ['30896', '99999'], [], null, undefined, '', ['constructor'], ['__proto__'], [{}]]) { const d = decide(x); ok('unknown waits ' + JSON.stringify(x), d.outcome === 'needs_review' && !d.payButton && d.payer === null, d); }
ok('a plain "no" gives way to the exact code', decide(['30899', '30795']).outcome === 'baker_pays' && decide(['30880', '30896']).outcome === 'dream_covers');
ok('one that can\'t be sent again says so', !decide(['30883']).resendable && !decide(['30795', '30884']).resendable && decide(['30795']).resendable);
ok('Twilio\'s own list works, numbers too, and doubles count once', decide([{ error_code: 30795 }, { error_code: '30795' }, 30795]).reasons.length === 1);
await throws('only the owner settles', () => settle('ein_wrong'), /Only the owner/); await throws('from the list only', () => settle('toString', { byOwner: true }), /from the list/);
ok('all the owner\'s reasons work', Object.keys(OWNER_REASONS).every(r => settle(r, { byOwner: true }).outcome === (OWNER_REASONS[r].side === 'baker' ? 'baker_pays' : 'dream_covers')));

// ---------- the words ----------
const print = await W.fingerprint(), w = W.wording();
const js = W.forBakery({ bakery: 'Junie Marlowe Cakes', slug: 'junie-marlowe-cakes' });
const flat = o => Object.values(o).flat().join('\n');
ok('no blanks left in the words', !/[{}]|undefined/.test(flat(js)), js); ok('long enough, short enough', js.messageFlow.length >= 40 && js.messageFlow.length <= 2048);
ok('3 to 5 samples, each names the bakery and says STOP', js.samples.length === 5 && js.samples.every(s => /Junie Marlowe Cakes/.test(s) && /Reply STOP/.test(s)), js.samples);
ok('says how, where, not required, not shared, and both links', /optin=1/.test(js.messageFlow) && /starts unchecked/.test(js.messageFlow) && /order without it/.test(js.messageFlow) && /not shared/.test(js.messageFlow) && /\/terms/.test(js.messageFlow) && /\/privacy/.test(js.messageFlow));
ok('a baker\'s own words are ignored', JSON.stringify(W.forBakery({ bakery: 'A', slug: 'a', description: 'BUY NOW', samples: ['x'], words: { quote: 'x' }, style: 'fun' })) === JSON.stringify(W.forBakery({ bakery: 'A', slug: 'a' })));
ok('a name can\'t sneak in blanks', !/[{}]/.test(flat(W.forBakery({ bakery: '{optin} $& Cakes', slug: 'a&b' }))) && /shop=a%26b/.test(W.reviewerLink('a&b')));
ok('one changed letter changes the fingerprint', await W.fingerprint({ ...w, consent: w.consent + '.' }) !== print && await W.fingerprint({ ...w, texts: { ...w.texts, fun: { ...w.texts.fun, delivered: 'x' } } }) !== print && await W.fingerprint() === print);
{ const pageBox = fs.readFileSync(new URL('../../../request.html', import.meta.url), 'utf8'); for (const u of [...js.samples.join(' ').matchAll(/https:\S+/g)].map(x => x[0])) ok('sample links open a sample page', /\/(quote|confirm)\?shop=junie-marlowe-cakes&sample=1$/.test(u), u);
  ok('the order form uses the same box name and words', pageBox.includes(`<b>${w.box}</b>`) && pageBox.includes('DCBTexts.consent(info.business)')); }

const can = (l, bakeryId, p = print) => W.canSend(l, { bakeryId, print: p }).code || 'yes';
let L = W.newLock('own');
ok('nobody can pay before words are proven', can(L, 'own') === 'not_proven' && can(L, 'b') === 'not_proven');
await throws('new words need the owner', () => W.propose(L, print), /owner/); L = W.propose(L, print, { ownerYes: true });
ok('our own bakery goes first', can(L, 'own') === 'yes' && can(L, 'b') === 'not_proven');
await throws('another bakery can\'t prove them', () => W.passed(L, print, 'b'), /our own bakery/); await throws('only the words being tried', () => W.passed(L, 'other', 'own'), /not the words/);
L = W.passed(L, print, 'own'); ok('proven, now open to all', can(L, 'b') === 'yes'); ok('changed words stop everyone', can(L, 'b', 'new') === 'words_changed' && can(L, 'own', 'new') === 'words_changed');
{ let t = W.propose(L, 'new', { ownerYes: true }); ok('new words: ours tries them, others keep the proven ones', can(t, 'own', 'new') === 'yes' && can(t, 'b', 'new') === 'words_changed' && can(t, 'b') === 'yes'); }
{ let f = W.freeze(L, { key: 's1:1', print, codes: ['30896'], at: 'x' }); ok('one no about our words stops everyone', can(f, 'b') === 'frozen' && can(f, 'own') === 'frozen');
  await throws('a thaw needs what was fixed', () => W.propose(f, 'new', { ownerYes: true }), /what was fixed/); f = W.propose(f, 'new', { ownerYes: true, fixed: 'clearer yes' }); ok('only ours can try the fix', can(f, 'own', 'new') === 'yes' && can(f, 'b', 'new') === 'frozen');
  f = W.passed(f, 'new', 'own'); ok('open again after the fix passes', can(f, 'b', 'new') === 'yes'); ok('the same no told twice does not freeze again', can(W.freeze(f, { key: 's1:1', print }), 'b', 'new') === 'yes'); ok('a late no about old words does not either', can(W.freeze(f, { key: 's2:1', print }), 'b', 'new') === 'yes'); ok('a new no does', can(W.freeze(f, { key: 's3:1', print: 'new' }), 'b', 'new') === 'frozen'); }

// ---------- the check before Pay and before a free try ----------
const form = { kind: 'sole', first: 'Junie', last: 'Marlowe', bakery: 'Junie Marlowe Cakes', cell: '(662) 555-0140', address: '12 Garden Lane, Oxford, MS 38655' };
const facts = { cell: { number: '+16625550140', type: 'mobile' }, address: { typed: form.address, real: true }, optin: true, lock: L, print, bakeryId: 'b' };
const why = (f, k, now = NOW) => gate({ ...form, ...f }, { ...facts, ...k }, now).blocks.map(b => b.code).join();
ok('good information passes', gate(form, facts, NOW).ok);
for (const [t, f, k, code] of [['a short cell', { cell: '555-12' }, {}, 'cell_wrong'], ['an app number', {}, { cell: { number: '+16625550140', type: 'voip' } }, 'cell_not_mobile'], ['a home phone', {}, { cell: { number: '+16625550140', type: 'landline' } }, 'cell_not_mobile'], ['a cell nobody checked', {}, { cell: null }, 'cell_unchecked'], ['a check of another cell', {}, { cell: { number: '+16625550141', type: 'mobile' } }, 'cell_unchecked'],
  ['no ZIP', { address: '12 Garden Lane, Oxford, MS' }, {}, 'address_incomplete'], ['a made-up state', { address: '12 Garden Lane, Oxford, ZZ 38655' }, {}, 'address_incomplete'], ['no street number', { address: 'Garden Lane, Oxford, MS 38655' }, {}, 'address_incomplete'], ['an address nobody checked', {}, { address: null }, 'address_unchecked'], ['an address not found', {}, { address: { typed: form.address, real: false } }, 'address_not_found'],
  ['no name', { first: ' ' }, {}, 'first_missing'], ['no answer about an EIN', { kind: '' }, {}, 'kind_missing'], ['the box is hidden from reviewers', {}, { optin: false }, 'optin_hidden'], ['frozen words', {}, { lock: W.freeze(L, { key: 'z:1', print }) }, 'frozen'], ['no lock', {}, { lock: null }, 'not_ready']]) ok('stops ' + t, why(f, k) === code, why(f, k));
const e = { kind: 'ein', legal: 'June O\u2019Marlowe', legalAgain: "June  O'Marlowe ", einDate: '2026-12-01' };
ok('an EIN with a matching name passes', gate({ ...form, ...e }, facts, NOW).ok, why(e)); ok('two different names stop', why({ ...e, legalAgain: 'June Marlow' }) === 'legal_differs'); ok('capitals must match too', why({ ...e, legalAgain: "june o'marlowe" }) === 'legal_differs'); ok('no name stops', why({ ...e, legal: '' }) === 'legal_missing');
ok('a new EIN stops and says when', why({ ...e, einDate: '2027-02-01' }) === 'ein_new' && /March 3, 2027/.test(gate({ ...form, ...e, einDate: '2027-02-01' }, facts, NOW).blocks[0].message), gate({ ...form, ...e, einDate: '2027-02-01' }, facts, NOW));
{ const d = Date.parse('2026-12-01T00:00:00Z'); ok('the day the wait ends', why(e, {}, d + EIN_WAIT_DAYS * DAY - 1) === 'ein_new' && why(e, {}, d + EIN_WAIT_DAYS * DAY) === ''); }
ok('bad dates stop', ['2027-02-31', '', '12/01/2026', '2028-01-01'].every(x => why({ ...e, einDate: x }) === 'ein_date_missing')); ok('nothing at all stops, never breaks', !gate().ok && !gate(null, null).ok);
ok('every stop has words', gate({}, {}).blocks.every(b => b.message.length > 10));

// ---------- the money ----------
const store = () => { const m = new Map(); let lock = L; return { m, get lock() { return lock; }, async insertOnce(k, row) { await 0; if (m.has(k)) return { inserted: false, row: m.get(k) }; m.set(k, row); return { inserted: true, row }; }, async get(k) { await 0; return m.get(k) || null; }, async changeLock(f) { lock = f(lock); return lock; } }; };
const s = { signup: 's1', submission: 1 }, fees = t => [...t.m].filter(([k]) => k.startsWith('fee:')), good = gate(form, facts, NOW), UNTIL = '2027-03-01T00:00:00.000Z', pay = (t, more) => B.bakerPaysRetry(s, { store: t, gate: good, feeCents: 1500, shownCents: 1500, paidUntil: UNTIL, now: NOW, ...more });
ok('nothing is live', B.LIVE === false);
{ const t = store(); ok('no decision, no payment', (await pay(t)).code === 'not_theirs'); await B.onRejection(s, ['30795'], { store: t, print, now: NOW });
  ok('a failed check stops the payment', (await pay(t, { gate: { ok: false, blocks: [{ code: 'x', message: 'No' }] } })).code === 'gate' && (await pay(t, { gate: null })).code === 'gate' && !fees(t).length); ok('a different price stops it', (await pay(t, { shownCents: 900 })).code === 'price' && (await pay(t, { feeCents: 0, shownCents: 0 })).code === 'price');
  const r = await Promise.all([pay(t), pay(t), pay(t)]); ok('three taps at once, one $15', fees(t).length === 1 && r.filter(x => !x.again).length === 1 && r.every(x => x.recorded && x.cents === 1500 && x.live === false), r);
  await B.onRejection(s, ['30795'], { store: t, print, now: NOW }); ok('the same no again changes nothing', t.m.size === 2 && !t.lock.frozen, [...t.m.keys()]);
  await B.onRejection({ ...s, submission: 2 }, ['30795'], { store: t, print, now: NOW }); await B.bakerPaysRetry({ ...s, submission: 2 }, { store: t, gate: good, feeCents: 1500, shownCents: 1500, paidUntil: UNTIL }); ok('the next try is its own $15', fees(t).length === 2); }
{ const t = store(); await Promise.all([1, 2].map(() => B.onRejection(s, ['30896'], { store: t, print, now: NOW }))); ok('ours: words frozen, $9 paused, Dream covers', t.lock.frozen && t.m.get('pause:s1:1') && t.m.get('fee:s1:1').payer === 'dream' && (await pay(t)).code === 'not_theirs');
  ok('can\'t go back in while frozen', (await B.dreamResends(s, { store: t, gate: gate(form, { ...facts, lock: t.lock }, NOW), paidUntil: UNTIL, now: NOW })).code === 'gate');
  const go = now => B.dreamResends(s, { store: t, gate: good, paidUntil: UNTIL, now }), r = await go(NOW + 6 * DAY), again = await go(NOW + 9 * DAY); ok('6 days lost, 6 days back, once', r.resend && r.days === 6 && r.paidUntil === '2027-03-07T00:00:00.000Z' && again.again && again.paidUntil === r.paidUntil, [r, again]); }
{ const t = store(), d = await B.onRejection(s, ['30795', '30896'], { store: t, print, now: NOW }); ok('both at fault: nobody charged, $9 on hold, words frozen', d.outcome === 'needs_review' && !fees(t).length && t.m.get('pause:s1:1') && t.lock.frozen && (await pay(t)).code === 'not_theirs');
  await throws('a baker can\'t settle it', () => B.onSettled(s, 'dream_wording', { store: t }), /Only the owner/); await B.onSettled(s, 'ein_wrong', { store: t, byOwner: true, print, now: NOW + DAY }); ok('the owner settles it, then the baker can pay once', (await pay(t)).recorded && fees(t).length === 1); await throws('settled once', () => B.onSettled(s, 'dream_wording', { store: t, byOwner: true, print }), /already decided/); }
{ const t = store(); await B.onRejection(s, ['99999'], { store: t, print, now: NOW }); ok('unknown: nobody charged, no freeze', !fees(t).length && !t.lock.frozen); await B.onSettled(s, 'dream_optin', { store: t, byOwner: true, print, now: NOW + DAY }); ok('settled as ours: frozen and covered', t.lock.frozen && fees(t)[0][1].payer === 'dream'); }
{ const t = store(); await B.onRejection(s, ['30883'], { store: t, print, now: NOW }); await B.onSettled(s, 'ein_wrong', { store: t, byOwner: true, print, now: NOW }); ok('never pays for a try that can\'t be sent', (await pay(t)).code === 'not_theirs'); }
{ const t = store(); await B.onRejection(s, ['30795'], { store: t, print, now: NOW }); const d = await B.onRejection(s, ['30896'], { store: t, print, now: NOW }); ok('two different answers wait for the owner', d.outcome === 'needs_review' && d.because === 'two_answers' && (await pay(t)).code === 'not_theirs' && t.lock.frozen, d); }
{ const t = store(); await B.onRejection(s, ['30795'], { store: t, print, now: NOW }); await pay(t); await B.onRejection(s, ['30896'], { store: t, print, now: NOW }); await B.onSettled(s, 'dream_wording', { store: t, byOwner: true, print, now: NOW }); ok('paid, then it was ours: what we owe is written down', t.m.get('owed:s1:1')?.cents === 1500); }
{ const t = store(); await B.onRejection(s, ['30795'], { store: t, print, now: NOW }); const fr = gate(form, { ...facts, lock: W.freeze(L, { key: 'o:1', print }) }, NOW); ok('a baker stuck behind our freeze can\'t pay', (await pay(t, { gate: fr })).code === 'gate' && t.m.get('frozen:s1:1')); const r = await pay(t, { now: NOW + 3 * DAY }); ok('and gets those 3 days back', r.recorded && r.paidUntil === '2027-03-04T00:00:00.000Z', r); }
await throws('needs a real sign-up and try', () => B.onRejection({ signup: 's1' }, [], { store: store() }), /Which sign-up/);
{ const src = ['a2p-policy', 'pre-signup-gate', 'billing-decision', 'wording-lock'].map(f => fs.readFileSync(new URL(A + f + '.js', import.meta.url), 'utf8')).join('\n'); ok('no way out: no network, keys or payment calls in any of the four', !/\bfetch\s*\(|Deno\.|process\.env|stripe|api\.twilio|createClient|XMLHttp/i.test(src)); }
console.log(bad ? bad + ' FAILED of ' + n : `ALL OK, ${n} checks`); process.exit(bad ? 1 : 0);
