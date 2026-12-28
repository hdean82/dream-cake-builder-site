/* Signed Copy PDF: the locked record of what a customer signed (Dec 16, 2026).
   Used by quote.html (customer) and shop.html (artist). The PDF library and fonts load only when someone taps Download.
   Looks like the quote page: Playfair Display and Source Sans 3 (Latin letters; Noto Sans steps in for a line with any other letter), the artist's color, thin lines on white. */
(() => {
  const V = '1', BASE = '/assets/signed/';
  let lib = null; const got = {};
  const loadLib = () => lib || (lib = new Promise((ok, no) => {
    if (window.jspdf) return ok(window.jspdf.jsPDF);
    const s = document.createElement('script'); s.src = BASE + 'jspdf.min.js?v=' + V;
    s.onload = () => window.jspdf ? ok(window.jspdf.jsPDF) : no(new Error('PDF tool unavailable')); s.onerror = () => no(new Error('Please check your connection and try again.'));
    document.head.appendChild(s);
  }).catch(e => { lib = null; throw e; }));
  const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
  const FILES = { SansR: 'SourceSans3-Regular', SansB: 'SourceSans3-SemiBold', Disp: 'PlayfairDisplay-Medium', NotoR: 'NotoSans-Regular', NotoB: 'NotoSans-Bold' };
  const loadFont = k => got[k] || (got[k] = fetch(BASE + FILES[k] + '.ttf?v=' + V).then(async r => { if (!r.ok) throw new Error('Please check your connection and try again.'); return b64(await r.arrayBuffer()); }).catch(e => { delete got[k]; throw e; }));
  // A letter our two fonts don't have, such as Greek, Cyrillic or a Polish l.
  const other = t => /[^\n -~\u00a0-\u00b4\u00b6-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/.test(t);
  // The artist's color for words: darker when it is too pale to read on white, the same rule as accSet in quote.html.
  const readable = c => { const L = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); while (1.05 / (L(c) + .05) < 4.6) c = '#' + [1, 3, 5].map(i => Math.floor(parseInt(c.slice(i, i + 2), 16) * .94).toString(16).padStart(2, '0')).join(''); return c; };
  // The quote page started saying Deposit Due Today on Dec 24, 2026. A copy signed before that keeps the words that person saw.
  const NEWWORDS = Date.parse('2026-12-24T02:45:00Z');
  const cents = v => /^\s*[-−]/.test(String(v || '')) ? 0 : Math.round(parseFloat(String(v || '').replace(/[^0-9.]/g, '')) * 100) || 0;
  const usd = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // Emoji and other marks the font does not have are left out.
  const clean = s => String(s == null ? '' : s).replace(/[^\n -~ -ɏ̀-ͯͰ-ϿЀ-џḀ-ỿ‐-‧‰-›€™−]/g, '').replace(/[ \t]+/g, ' ');
  // Artist-written text to lines: {t, b: bold line, li: bullet or number}
  function lines(html) {
    const src = String(html || '');
    if (!/<[a-z]/i.test(src)) return clean(src).split('\n').map(t => ({ t: t.trim() }));
    const d = new DOMParser().parseFromString('<div>' + src + '</div>', 'text/html'), out = []; let cur = { t: '', bold: 0, all: 0 };
    const push = () => { const t = cur.t.trim(); if (t || (out.length && out[out.length - 1].t)) out.push({ t, b: cur.all > 0 && cur.bold >= cur.all, li: cur.li }); cur = { t: '', bold: 0, all: 0 }; };
    const walk = (n, bold) => n.childNodes.forEach(c => {
      if (c.nodeType === 3) { const t = clean(c.textContent.replace(/\n/g, ' ')); cur.t += t; const k = t.trim().length; cur.all += k; if (bold) cur.bold += k; return; }
      if (c.nodeType !== 1) return; const T = c.tagName;
      if (T === 'BR') { push(); return; }
      const block = /^(DIV|P|LI|UL|OL)$/.test(T); if (block && cur.t.trim()) push();
      if (T === 'LI') cur.li = c.parentElement && c.parentElement.tagName === 'OL' ? ([...c.parentElement.children].indexOf(c) + 1) + '.' : '•';
      walk(c, bold || T === 'B' || T === 'STRONG'); if (T === 'P' || T === 'DIV' || T === 'LI') push(); else if (block && cur.t.trim()) push();
    });
    walk(d.body.firstChild, false); if (cur.t.trim()) push();
    while (out.length && !out[out.length - 1].t) out.pop(); return out;
  }
  // The customer's own clock (tz, saved when they signed). A copy without one uses the clock of whoever opens it.
  const when = (iso, tz) => { const o = { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }; try { return new Date(iso).toLocaleString('en-US', { ...o, timeZone: tz || undefined }); } catch (e) { return new Date(iso).toLocaleString('en-US', o); } };
  // Cake photos go inside the copy (Dec 28). Each one is redrawn as a JPEG; one that will not load is left out and the copy still downloads.
  const picture = url => new Promise(done => { const im = new Image(); if (!/^data:/.test(url)) im.crossOrigin = 'anonymous'; const end = v => { clearTimeout(t); done(v); }, t = setTimeout(() => end(null), 15000);
    im.onload = () => { try { const k = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height); end({ u: cv.toDataURL('image/jpeg', .85), w: cv.width, h: cv.height }); } catch (e) { end(null); } };
    im.onerror = () => end(null); im.src = url; });
  async function make(c) {
    const d = c.doc || {}, all = clean(JSON.stringify([d, c.name, c.proof])), keys = ['SansR', 'SansB', 'Disp'].concat(other(all) ? ['NotoR', 'NotoB'] : []);
    const [J, ...F] = await Promise.all([loadLib(), ...keys.map(loadFont)]), pdf = new J({ unit: 'pt', format: 'letter', compress: true });
    keys.forEach((k, i) => { pdf.addFileToVFS(k + '.ttf', F[i]); pdf.addFont(k + '.ttf', k, 'normal'); });
    const INK = '#221d29', BLACK = '#000000', /* the lock note, Copy ID and page foot: solid black prints crisp */ MUTED = '#625c6b', LINE = '#ddd8e6', W = 612, H = 792, M = 54, TOP = 40, R = W - M, IN = W - M * 2, BOT = H - 64, isQ = d.kind === 'quote', nu = !(Date.parse(c.signed_at) < NEWWORDS);
    const hex = readable(/^#[0-9a-f]{6}$/i.test(d.accent || '') && d.accent.toLowerCase() !== '#c12c7e' ? d.accent : '#6d4bb5'); let y = TOP;
    // b: true for bold, 'd' for the display letters
    const font = (t, s, b, col) => { const o = other(t); pdf.setFont(o ? (b ? 'NotoB' : 'NotoR') : b === 'd' ? 'Disp' : b ? 'SansB' : 'SansR', 'normal'); pdf.setFontSize(o ? s * .92 : s); pdf.setTextColor(col || INK); };
    const put = (t, x, yy, s, b, col, o) => { t = clean(t); font(t, s, b, col); pdf.text(t, x, yy, o); };
    const wrap = (t, s, b, w) => { t = clean(t); font(t, s, b); return pdf.splitTextToSize(t, w); };
    const need = h => { if (y + h > BOT) { pdf.addPage(); y = TOP; } };
    const text = (t, o = {}) => { const s = o.s || 11, lh = s * (o.b === 'd' ? 1.2 : 1.36), x = o.x || M; wrap(t, s, o.b, o.w || IN - (x - M)).forEach(l => { need(lh); put(l, x, y + s, s, o.b, o.c); y += lh; }); };
    const line = (x = M, yy = y) => { pdf.setDrawColor(LINE); pdf.setLineWidth(.7); pdf.line(x, yy, R, yy); };
    const rule = () => { need(16); line(M, y + 7); y += 16; };
    const head = t => { need(54); y += 11; text(t, { s: 15, b: 'd' }); y += 3; };
    const rich = h => lines(h).forEach(l => { if (!l.t) { y += 6; return; } if (l.b) need(46); /* a heading stays with its text */ if (l.li) { need(15); put(l.li, M + 4, y + 11, 11); text(l.t, { x: M + 20, b: l.b }); } else text(l.t, { b: l.b }); });
    // the name of the bakery, and what this is
    if (/^data:image\/(png|jpeg|webp);base64,/.test(d.logo || '')) { try { const p = pdf.getImageProperties(d.logo), k = Math.min(150 / p.width, 46 / p.height); pdf.addImage(d.logo, M, y, p.width * k, p.height * k); y += p.height * k + 8; } catch (e) { /* the copy still works without the logo */ } }
    const top = y; text(d.biz || '', { s: 24, b: 'd', w: IN - 150 }); if (d.contact) { y += 2; text(d.contact, { s: 10.5, c: MUTED, w: IN - 150 }); }
    put(c.sample ? 'Sample Signed Copy' : 'Signed Copy', R, top + 19, 17, 'd', hex, { align: 'right' }); put((d.title || 'Quote') + ' #' + (d.no || ''), R, top + 34, 11, 0, MUTED, { align: 'right' });
    y = Math.max(y, top + 38); rule();
    // who, when and where, three across
    const del = /deliver/i.test(d.handoff || ''), shp = /ship/i.test(d.handoff || ''), pick = /pick/i.test(d.handoff || ''), info = [['For', d.customer], [del ? 'Delivery' : pick ? 'Pickup' : shp ? 'Ships' : 'Event Date', [d.date, d.time].filter(Boolean).join(' · ') || 'Date to be set'], [del ? 'Deliver To' : shp ? 'Ship To' : 'Pickup At', d.address], ['Event', d.event], ['Design', d.design && [/^untitled/i.test(d.design.name || '') ? 'Studio design' : d.design.name || 'Studio design', d.design.rev && 'version ' + d.design.rev].filter(Boolean).join(', ')]].filter(x => x[1]);
    const CW = [128, 212, 128], CX = [M, M + 146, M + 376]; for (let i = 0; i < info.length; i += 3) { const row = info.slice(i, i + 3).map(([k, v], j) => [k, wrap(v, 12, 1, CW[j])]), n = Math.max(...row.map(x => x[1].length)); need(16 + n * 16 + 4); row.forEach(([k, L], j) => { const x = CX[j]; put(k, x, y + 10.5, 10.5, 0, MUTED); L.forEach((l, m) => put(l, x, y + 26 + m * 16, 12, 1)); }); y += 16 + n * 16 + 6; }
    if ((d.allergens || []).length) { y += 2; text('Allergy Note: ' + (!d.alAsk && !d.allergens.some(function (a) { return /\b(contains?|has|have|with|may|traces?|please|ask|check|allerg\w*|if|only|not|but)\b/i.test(a); }) ? 'Made Without ' : '') + d.allergens.join(', ') + '. Made in a shared kitchen, so cross-contact is possible.', { b: 1, c: '#a3324f' }); }
    // what was ordered
    const QX = R - 150, PX = R - 74, cols = () => { need(60); line(M, y + 2); y += 6; put('Item', M, y + 11, 10.5, 0, MUTED); put('Qty', QX, y + 11, 10.5, 0, MUTED, { align: 'right' }); put('Price', PX, y + 11, 10.5, 0, MUTED, { align: 'right' }); put('Total', R, y + 11, 10.5, 0, MUTED, { align: 'right' }); y += 18; line(); y += 7; };
    cols(); (d.items || []).forEach(it => { need(34); const y0 = y; put(it.qty || '1', QX, y0 + 12, 12, 0, INK, { align: 'right' }); put(it.price || '', PX, y0 + 12, 12, 0, INK, { align: 'right' }); put(it.total || '', R, y0 + 12, 12, 0, INK, { align: 'right' }); text(it.title || 'Item', { s: 12, b: 1, w: QX - M - 36 });
      const k = window.cakeSplit ? window.cakeSplit(it.lines) : { loose: it.lines || [], rows: [] }; k.loose.forEach(l => text(l, { s: 10.5, c: MUTED, w: QX - M - 36 })); 
      // each tier in the words beside the cake drawing on the page (DCBCake.plan): 6" Vanilla — Raspberry filling
      let say = null; try { say = window.DCBCake && k.bl && DCBCake.plan(it.title || '', k.bl, null, 1); } catch (e) { /* the plain rows below */ }
      if (say) say.rows.forEach(r => { const rest = r.r.join(', '), a = clean(r.a) + (rest ? ' — ' : ''); font(a, 11, 1); const w = pdf.getTextWidth(a); if (w > 300) { text(a.replace(/ — $/, ''), { s: 11, b: 1 }); if (rest) text(rest, { s: 11, x: M + 14 }); return; } need(15); put(a, M, y + 11, 11, 1); if (rest) text(rest, { s: 11, x: M + w }); else y += 15; });
      else k.rows.forEach(b => { const hw = Math.min(120, Math.max(56, ...wrap(b.h, 10.5, 1, 120).map(l => pdf.getTextWidth(l) + 12))); need(16); put(b.h, M, y + 10.5, 10.5, 1); const y1 = y; text(b.l.join(' · '), { s: 10.5, c: MUTED, x: M + hw, w: IN - hw }); y = Math.max(y, y1 + 14.3); }); y += 6; });
    // the totals stay together, and add up the same way as on the page (totDraw in quote.html)
    const LX = R - 232, moves = Array.isArray(d.moves) ? d.moves : d.paid ? [['Paid', d.paid]] : [], bal = cents(d.bal), tot = cents(d.total), dep = d.full ? 0 : Math.min(bal, cents(d.dep));
    const pair = (k, v, b, over) => { if (!v) return; if (over) { line(LX, y + 1); y += 5; } put(k, LX, y + 12, 12, b); put(v, R, y + 12, 12, b, INK, { align: 'right' }); y += 18; }, big = (k, v) => { line(LX, y + 1); y += 6; put(k, LX, y + 15, 12, 1); put(v, R, y + 17, 19, 'd', INK, { align: 'right' }); y += 26; };
    need(130 + moves.length * 18); line(); y += 6; pair('Subtotal', d.sub); pair('Tax', d.tax); pair('Delivery', d.fee); pair('Total', d.total, 1, 1); moves.forEach(([k, v]) => pair(k, v));
    if (dep && nu) { big('Deposit Due Today', usd(dep)); pair('Remaining Balance (After Deposit)', usd(bal - dep)); }
    else { if (dep) pair(d.depLabel || 'Deposit', d.dep); big('Balance Due', d.bal); }
    if (!(d.sched || []).length && d.balBy) text('Balance due by ' + new Date(d.balBy + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), { s: 10.5, c: MUTED, x: LX });
    if ((d.sched || []).length > ((d.sched || []).some(x => x.got != null) ? 0 : 1)) { head('Payment Schedule'); d.sched.forEach((x, i) => text(`${x.label}: ${usd(+x.amt || 0)}${i === 0 && isQ ? ', to book your date' : x.due ? ', by ' + new Date(x.due + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}`)); }
    // the same words the page shows under inspiration photos, only when it showed them
    if (nu && !d.design && (d.images || []).some(x => !(d.cards || []).includes(x) && !(d.ai || []).includes(x))) { y += 6; need(48); text('Inspired By, Not Copied.', { s: 10.5, b: 1 }); text("Your cake is handmade, so it will be styled after these photos but won't be an exact twin. Colors, piping and tiny details can differ a little. That's the handmade magic, and every artist has their own hand.", { s: 10.5, c: MUTED }); }
    if (d.notes) { head('Notes'); rich(d.notes); }
    if (d.contract && d.contract.h) { head(d.contract.n || 'Contract'); rich(d.contract.h); }
    (d.policies || []).forEach(p => { if (p && p.h) { head(p.t || 'Policy'); rich(p.h); } });
    if (d.terms) { head('Full Terms & Conditions'); rich(d.terms); }
    if ((d.rentals || []).length) { head('Rental Items to Return'); d.rentals.forEach(r => text([r.t, r.due && 'Return by ' + r.due, r.dep && r.dep + ' refundable deposit'].filter(Boolean).join(' · '), {})); text('Rentals belong to ' + (d.biz || 'the baker') + '. Please bring them back clean. A rental deposit is separate from the order total and is returned when the rental comes back.' + (d.rentNote ? ' ' + d.rentNote : ''), { s: 10.5, c: MUTED }); }
    const pics = (await Promise.all((c.photos || []).slice(0, 8).map(picture))).filter(Boolean);
    if (pics.length) { const cw = (IN - 12) / 2, ch = 190; need(54 + ch); head(d.design ? 'Approved Cake Design and Photos' : 'Cake Photos'); for (let i = 0; i < pics.length; i += 2) { need(ch + 12); pics.slice(i, i + 2).forEach((p, j) => { const k = Math.min(cw / p.w, ch / p.h); pdf.addImage(p.u, 'JPEG', M + j * (cw + 12), y, p.w * k, p.h * k); }); y += ch + 12; } }
    // the signature on the left, when and how it was signed on the right, always together
    need(182); y += 8; rule(); text('Signature', { s: 15, b: 'd' }); y += 4; const y1 = y;
    if (/^data:image\/png;base64,/.test(c.signature || '')) { const p = pdf.getImageProperties(c.signature), k = Math.min(230 / p.width, 70 / p.height); pdf.addImage(c.signature, M, y, p.width * k, p.height * k); y += p.height * k + 3; } else y += 30;
    pdf.setDrawColor(hex); pdf.setLineWidth(.9); pdf.line(M, y, M + 230, y); y += 4; text(c.name || '', { s: 12, b: 1, w: 230 }); const y2 = y; y = y1;
    const say = t => text(t, { s: 10, x: M + 256 }), pf = c.proof; if (c.sample) text('Sample data. Nobody signed this.', { s: 10, b: 1, x: M + 256 }); say('Signed electronically on ' + when(c.signed_at, c.tz)); if (c.style) say(c.style.startsWith('typed') ? 'Signature typed by the signer' : 'Signature drawn by the signer');
    if (pf && pf.email) say(pf.checked ? 'Email checked: a 6-digit code was sent to ' + pf.email + ' and entered on ' + when(pf.at, c.tz) + ' before signing.' : 'Email on file: ' + pf.email + '. The code could not be sent that day, so it was not checked.');
    y = Math.max(y, y2) + 6;
    text('This copy was locked when it was signed. Later changes to the order, policies or contract wording do not change it.' + (pics.length ? ' Photos are the ones on the order as signed.' : ' Photos could not be added to this copy.'), { s: 11, c: BLACK });
    if (c.seal) text('Copy ID: ' + String(c.seal).slice(0, 16).toUpperCase(), { s: 11, c: BLACK });
    const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); put(`${d.biz || ''} · Signed Copy #${d.no || ''}`, M, H - 40, 11, 0, BLACK); put(`Page ${i} of ${n}`, R, H - 40, 11, 0, BLACK, { align: 'right' }); }
    pdf.setProperties({ title: `Signed Copy #${d.no || ''}` }); return pdf;
  }
  async function download(c) {
    const pdf = await make(c), a = document.createElement('a'); a.href = URL.createObjectURL(pdf.output('blob'));
    a.download = 'Signed-Copy-' + (String((c.doc || {}).no || 'order').replace(/[^\w-]+/g, '') || 'order') + '.pdf'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  window.DCBSigned = { make, download };
})();
