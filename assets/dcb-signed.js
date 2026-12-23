/* Signed Copy PDF: the locked record of what a customer signed (Dec 16, 2026).
   Used by quote.html (customer) and shop.html (artist). The PDF library and fonts load only when someone taps Download. */
(() => {
  const V = '1', BASE = '/assets/signed/';
  let lib = null, fonts = null;
  const loadLib = () => lib || (lib = new Promise((ok, no) => {
    if (window.jspdf) return ok(window.jspdf.jsPDF);
    const s = document.createElement('script'); s.src = BASE + 'jspdf.min.js?v=' + V;
    s.onload = () => window.jspdf ? ok(window.jspdf.jsPDF) : no(new Error('PDF tool unavailable')); s.onerror = () => no(new Error('Please check your connection and try again.'));
    document.head.appendChild(s);
  }).catch(e => { lib = null; throw e; }));
  const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };
  const loadFonts = () => fonts || (fonts = Promise.all(['Regular', 'Bold'].map(async w => { const r = await fetch(BASE + 'NotoSans-' + w + '.ttf?v=' + V); if (!r.ok) throw new Error('Please check your connection and try again.'); return b64(await r.arrayBuffer()); })).catch(e => { fonts = null; throw e; }));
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
  const when = iso => new Date(iso).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  async function make(c) {
    const [J, F] = await Promise.all([loadLib(), loadFonts()]), d = c.doc || {}, pdf = new J({ unit: 'pt', format: 'letter', compress: true });
    ['Regular', 'Bold'].forEach((w, i) => { pdf.addFileToVFS('N' + w + '.ttf', F[i]); pdf.addFont('N' + w + '.ttf', 'Noto', i ? 'bold' : 'normal'); });
    const W = 612, H = 792, M = 54, R = W - M, IN = W - M * 2, BOT = H - 58, hex = /^#[0-9a-f]{6}$/i.test(d.accent || '') && d.accent.toLowerCase() !== '#c12c7e' ? d.accent : '#6d4bb5'; let y = M;
    const font = (s, b, col) => { pdf.setFont('Noto', b ? 'bold' : 'normal'); pdf.setFontSize(s); pdf.setTextColor(col || '#2b1424'); };
    const need = h => { if (y + h > BOT) { pdf.addPage(); y = M; } };
    const text = (t, o = {}) => { const s = o.s || 10.5, lh = s * 1.42, x = o.x || M; font(s, o.b, o.c); pdf.splitTextToSize(clean(t), (o.w || IN - (x - M))).forEach(l => { need(lh); font(s, o.b, o.c); pdf.text(l, x, y + s); y += lh; }); };
    const rule = () => { need(14); pdf.setDrawColor('#ecdbe5'); pdf.setLineWidth(.7); pdf.line(M, y + 6, R, y + 6); y += 14; };
    const head = t => { need(44); y += 10; text(t, { s: 12.5, b: 1, c: hex }); y += 2; };
    const rich = h => lines(h).forEach(l => { if (!l.t) { y += 6; return; } if (l.b) need(46); /* a heading stays with its text */ if (l.li) { need(15); font(10.5); pdf.text(l.li, M + 4, y + 10.5); text(l.t, { x: M + 20, b: l.b }); } else text(l.t, { b: l.b }); });
    const pair = (k, v, b) => { if (!v) return; need(16); font(10.5, b); pdf.text(clean(k), R - 190, y + 10.5); pdf.text(clean(v), R, y + 10.5, { align: 'right' }); y += 16; };
    if (/^data:image\/(png|jpeg|webp);base64,/.test(d.logo || '')) { try { const p = pdf.getImageProperties(d.logo), k = Math.min(150 / p.width, 46 / p.height); pdf.addImage(d.logo, M, y, p.width * k, p.height * k); y += p.height * k + 8; } catch (e) { /* the copy still works without the logo */ } }
    const top = y; text(d.biz || '', { s: 16, b: 1, w: IN - 180 }); text(d.contact || '', { s: 9.5, c: '#6b5566', w: IN - 180 });
    font(13, 1, hex); pdf.text('Signed Copy', R, top + 14, { align: 'right' }); font(10, 0, '#6b5566'); pdf.text(clean((d.title || 'Quote') + ' #' + (d.no || '')), R, top + 30, { align: 'right' });
    y = Math.max(y, top + 38); rule();
    const del = /deliver/i.test(d.handoff || ''), info = [['For', d.customer], ['Event', d.event], [del ? 'Delivery Date' : /pick/i.test(d.handoff || '') ? 'Pickup Date' : 'Event Date', [d.date, d.time].filter(Boolean).join(' · ') || 'Date to be set'], [del ? 'Deliver To' : 'Pickup At', d.address], ['Design', d.design && [/^untitled/i.test(d.design.name || '') ? 'Studio design' : d.design.name || 'Studio design', d.design.rev && 'version ' + d.design.rev].filter(Boolean).join(', ')]];
    info.forEach(([k, v]) => { if (!v) return; need(16); const y0 = y; font(10.5, 0, '#6b5566'); pdf.text(k, M, y0 + 10.5); text(v, { x: M + 92 }); });
    if ((d.allergens || []).length) { y += 4; text('Allergy & Intolerance Alert: ' + d.allergens.join(', '), { b: 1, c: '#a3324f' }); }
    rule();
    (d.items || []).forEach(it => { need(34); const y0 = y; font(10.5, 1); pdf.text(clean(it.total || ''), R, y0 + 10.5, { align: 'right' }); text((it.title || 'Item') + (+it.qty > 1 ? ' × ' + it.qty : ''), { b: 1, w: IN - 100 }); (window.cakeLines ? window.cakeLines(it.lines) : it.lines || []).forEach(l => text(l, { s: 9.5, c: '#4d3846', x: M + 10, w: IN - 120 })); y += 4; });
    rule(); pair('Subtotal', d.sub); pair('Tax', d.tax); pair('Delivery', d.fee); pair('Total', d.total, 1); pair('Paid', d.paid); if (!d.full && /[1-9]/.test(d.dep || '')) pair(d.depLabel || 'Deposit', d.dep); pair('Balance Due', d.bal, 1);
    if (!(d.sched || []).length && d.balBy) text('Balance due by ' + new Date(d.balBy + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), { s: 9.5, c: '#4d3846' });
    if ((d.sched || []).length > ((d.sched || []).some(x => x.got != null) ? 0 : 1)) { head('Payment Schedule'); d.sched.forEach((x, i) => text(`${x.label}: $${((+x.amt || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${i === 0 && d.kind === 'quote' ? ', to book your date' : x.due ? ', by ' + new Date(x.due + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}`)); }
    if (d.notes) { head('Notes'); rich(d.notes); }
    if (d.contract && d.contract.h) { head(d.contract.n || 'Contract'); rich(d.contract.h); }
    (d.policies || []).forEach(p => { if (p && p.h) { head(p.t || 'Policy'); rich(p.h); } });
    if (d.terms) { head('Full Terms & Conditions'); rich(d.terms); }
    need(190); y += 14; rule(); text('Signature', { s: 12.5, b: 1, c: hex }); y += 4;
    if (/^data:image\/png;base64,/.test(c.signature || '')) { const p = pdf.getImageProperties(c.signature), k = Math.min(240 / p.width, 84 / p.height); pdf.addImage(c.signature, M, y, p.width * k, p.height * k); y += p.height * k + 4; }
    pdf.setDrawColor('#2b1424'); pdf.line(M, y, M + 260, y); y += 4;
    text(c.name || '', { b: 1 }); text('Signed electronically on ' + when(c.signed_at) + (c.style ? c.style.startsWith('typed') ? ' · Signature typed by the signer' : ' · Signature drawn by the signer' : '')); const pf = c.proof; if (pf && pf.email) text(pf.checked ? 'Email checked: a 6-digit code was sent to ' + pf.email + ' and entered on ' + when(pf.at) + ' before signing.' : 'Email on file: ' + pf.email + '. The code could not be sent that day, so it was not checked.'); y += 4;
    text('This copy was locked when it was signed. Later changes to the order, policies or contract wording do not change it. Photos are not part of this copy.', { s: 9, c: '#6b5566' });
    text('Copy ID: ' + String(c.seal || '').slice(0, 16).toUpperCase(), { s: 9, c: '#6b5566' });
    const n = pdf.getNumberOfPages(); for (let i = 1; i <= n; i++) { pdf.setPage(i); font(8.5, 0, '#8a7583'); pdf.text(clean(`${d.biz || ''} · Signed Copy · #${d.no || ''}`), M, H - 30); pdf.text(`Page ${i} of ${n}`, R, H - 30, { align: 'right' }); }
    pdf.setProperties({ title: `Signed Copy #${d.no || ''}` }); return pdf;
  }
  async function download(c) {
    const pdf = await make(c), a = document.createElement('a'); a.href = URL.createObjectURL(pdf.output('blob'));
    a.download = 'Signed-Copy-' + (String((c.doc || {}).no || 'order').replace(/[^\w-]+/g, '') || 'order') + '.pdf'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  window.DCBSigned = { make, download };
})();
