/* Download Everything (Dec 28): one zip with a bakery's records. Works on any plan, or none, so nobody is locked out of their own history.
   Reads only the signed-in owner's data (rpc shop_my_data) and their own photos. Used by /my-data, the Account page and Orders. */
(() => {
  const SB = 'https://gcorvodfcxhumesttwvj.supabase.co', KEY = 'sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb';
  const enc = new TextEncoder();
  const num = v => (+v || 0), cents = n => Math.round(+(num(n) * 100).toFixed(6)) / 100;
  const list = v => Array.isArray(v) ? v : [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cell = v => { v = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const csv = rows => rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
  const words = k => k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase());
  // Lists inside one box (like a menu item's sizes) written in plain words: "Dozen, $36, serves 12; Half, $20".
  const plain = v => Array.isArray(v) ? v.map(plain).filter(x => x !== '').join('; ') : v && typeof v === 'object'
    ? Object.entries(v).filter(([k, x]) => x !== '' && x != null && !/^(id|sid)$|Id$|img|image|photo|pic/i.test(k)).map(([k, x]) => k === 'name' || k === 'label' || k === 't' ? plain(x) : k === 'price' ? '$' + plain(x) : k === 'serves' ? 'serves ' + plain(x) : words(k) + ': ' + plain(x)).join(', ')
    : v == null ? '' : v;
  // Any list of records as a table, one column per field (ids and pictures left out).
  const table = rows => { rows = list(rows).filter(r => r && typeof r === 'object'); const keys = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(k => !/^(id|sid)$|Id$|img|image|photo|pic/i.test(k)); return [keys.map(words), ...rows.map(r => keys.map(k => plain(r[k])))]; };

  // The same adding up Orders does: items, the tax each was booked with, and the delivery fee on delivered orders.
  function totals(d, o) {
    const rate = it => it.taxRate != null ? num(it.taxRate) : num((list(d.taxes).find(t => t.id === it.tax) || {}).rate);
    const sub = cents(list(o.items).reduce((a, i) => a + num(i.price) * (num(i.qty) || 1), 0));
    const tax = cents(list(o.items).reduce((a, i) => a + num(i.price) * (num(i.qty) || 1) * rate(i) / 100, 0));
    const fee = o.handoff === 'Delivered' ? cents(o.fee) : 0, total = cents(sub + tax + fee);
    const paid = cents(list(o.payments).reduce((a, p) => a + num(p.amount), 0));
    return { sub, tax, fee, total, paid, bal: cents(total - paid) };
  }
  const itemName = it => it.discount ? (it.discount.label || 'Discount') : [num(it.qty) > 1 ? num(it.qty) + ' x' : '', it.tiers && it.tiers.length ? it.tiers.length + '-tier' : '', it.typeName || it.name || 'Item'].filter(Boolean).join(' ')
    + (() => { const v = (it.tiers && it.tiers.length ? it.tiers : [it]).map(t => Object.values(t.opts || {}).filter(Boolean).join(' ')).filter(Boolean).join(' / '); return v ? ' (' + v + ')' : ''; })();

  function sheets(d) {
    const ev = id => (list(d.events).concat(list(d.eventsGone)).find(e => e.id === id) || {}).name || '';
    const orders = list(d.orders);
    const ing = id => (list(d.ingredients).find(g => g.id === id) || {}).name || '';
    return {
      'Orders': [['Order #', 'Type', 'Status', 'Event date', 'Time', 'Customer', 'Email', 'Phone', 'Occasion', 'Pickup or delivery', 'Address', 'Items', 'Subtotal', 'Sales tax', 'Delivery', 'Total', 'Paid', 'Balance', 'Notes'],
        ...orders.map(o => { const t = totals(d, o); return [o.no, o.kind, o.status, o.date, o.time, o.customer, o.email, o.phone, ev(o.eventId), o.handoff, o.address, list(o.items).map(itemName).join('; '), t.sub, t.tax, t.fee, t.total, t.paid, t.bal, o.notes]; })],
      'Payments': [['Date', 'Order #', 'Customer', 'Method', 'Amount', 'Note'], ...orders.flatMap(o => list(o.payments).map(p => [p.date, o.no, o.customer, p.method, num(p.amount), p.note]))],
      'Customers': [['Name', 'First Name', 'Last Name', 'Email', 'Phone', 'Address', 'Notes'], ...list(d.customers).map(c => [c.name, c.first, c.last, c.email, c.phone, c.address, c.notes])],
      'Expenses': [['Date', 'Category', 'Paid to', 'Amount', 'Note'], ...list(d.expenses).map(e => [e.date, e.category, e.supplier, num(e.amount), e.note])],
      'Mileage': table(d.trips),
      'Other Income': table(d.otherIncome),
      'Menu': table(Array.isArray(d.menu) ? d.menu : (d.menu && d.menu.items) || []),
      'Recipes': [['Name', 'Category', 'Makes', 'Ingredients', 'Steps'], ...list(d.recipes).map(r => [r.name, r.category, r.yield, list(r.lines).map(l => [l.amount, l.unit, ing(l.ingId)].filter(Boolean).join(' ')).join('; '), r.steps])],
      'Supplies': table(d.ingredients),
      'Suppliers': table(d.suppliers)
    };
  }

  // A signed contract as a page that opens in any browser and prints.
  // Contract wording is saved with simple formatting. Keep the plain formatting tags (no attributes) and drop everything else.
  const rich = s => String(s).replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '').split(/(<[^<>]*>)/).map((x, i) => { if (!(i % 2)) return x.replace(/</g, '&lt;').replace(/>/g, '&gt;'); const m = /^<(\/?)(b|i|u|em|strong|div|br|p|ul|ol|li|h[1-6])\b[^<>]*>$/i.exec(x); return m ? `<${m[1]}${m[2].toLowerCase()}>` : ''; }).join('');
  const show = v => v == null || v === '' ? '' : Array.isArray(v) ? v.map(show).join('') : typeof v === 'object' ? Object.entries(v).map(([k, x]) => /^(title|name|n|t)$/.test(k) && typeof x === 'string' ? `<h3>${esc(x)}</h3>` : /^(id|k|key|on)$/.test(k) || typeof x === 'boolean' ? '' : show(x)).join('') : /<\/?[a-z][^<>]*>/i.test(v) ? `<div>${rich(v)}</div>` : `<p style="white-space:pre-wrap">${esc(v)}</p>`;
  function contractPage(c) {
    const x = c.doc || {}, money = v => '$' + num(v).toFixed(2), sig = /^data:image\//.test(c.signature || '') ? `<img src="${esc(c.signature)}" alt="Signature" style="max-width:280px">` : `<p style="font:italic 28px cursive">${esc(c.signature || c.signer_name)}</p>`;
    return `<!doctype html><html><head><meta charset="utf-8"><title>Signed order ${esc(x.no)}</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:720px;margin:28px auto;padding:0 18px;color:#222}h1,h2{font-family:Georgia,serif}td{padding:5px 12px 5px 0;border-bottom:1px solid #ddd;vertical-align:top}</style></head><body>
<h1>Signed order #${esc(x.no)}</h1><p>${esc(x.customer && x.customer.name || x.customer || c.signer_name)} · ${esc(x.date)} ${esc(x.time)}</p>
<table>${list(x.items).map(i => `<tr><td>${esc(i.qty)} x ${esc(i.title)}<br><small>${esc(list(i.lines).join(' · '))}</small></td><td>${money(i.total)}</td></tr>`).join('')}<tr><td>Total</td><td>${money(x.total)}</td></tr></table>
<h2>Contract</h2>${show(x.contract)}${show(x.terms)}${show(x.policies)}<h2>Signature</h2>${sig}<p>Signed by ${esc(c.signer_name)} on ${esc(new Date(c.signed_at).toLocaleString())}<br><small>Seal: ${esc(c.seal)}</small></p></body></html>`;
  }

  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const parts = [], central = []; let off = 0;
    const now = new Date(), tm = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF, dt = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
    files.forEach(([name, data]) => {
      const nm = enc.encode(name); if (typeof data === 'string') data = enc.encode('\ufeff' + data); const c = crc(data), h = new DataView(new ArrayBuffer(30)), cd = new DataView(new ArrayBuffer(46));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [10, tm, 2], [12, dt, 2], [14, c, 4], [18, data.length, 4], [22, data.length, 4], [26, nm.length, 2]].forEach(([at, v, n]) => n === 4 ? h.setUint32(at, v, true) : h.setUint16(at, v, true));
      parts.push(new Uint8Array(h.buffer), nm, data);
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [12, tm, 2], [14, dt, 2], [16, c, 4], [20, data.length, 4], [24, data.length, 4], [28, nm.length, 2], [42, off, 4]].forEach(([at, v, n]) => n === 4 ? cd.setUint32(at, v, true) : cd.setUint16(at, v, true));
      central.push(new Uint8Array(cd.buffer), nm); off += 30 + nm.length + data.length;
    });
    const size = central.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }

  async function token() { const s = window.DCBAuth && await DCBAuth.session(); return s && s.access_token; }
  async function load() {
    const t = await token(); if (!t) throw new Error('Please sign in first.');
    const r = await fetch(SB + '/rest/v1/rpc/shop_my_data', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error('Your records didn’t load. Please try again.');
    const j = await r.json(); if (!j || (!j.data && !list(j.signed).length)) throw new Error('There are no saved records on this account yet.');
    j.data = j.data || {}; return j;
  }

  async function photos(j, say) {
    const found = new Set();
    (function walk(v) { if (typeof v === 'string') { if (v.startsWith('sb:') || /^data:image\/(png|jpe?g|webp|gif);base64,/.test(v)) found.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); })([j.data, list(j.signed).map(c => c.doc)]);
    const all = [...found], files = [], t = await token(); let missed = 0, urls = {};
    const paths = all.filter(x => x.startsWith('sb:')).map(x => x.slice(3));
    for (let i = 0; i < paths.length; i += 100) {
      try { const r = await fetch(SB + '/storage/v1/object/sign/shop-files', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 3600, paths: paths.slice(i, i + 100) }) });
        (await r.json()).forEach(x => { if (x.signedURL) urls[x.path] = SB + '/storage/v1' + x.signedURL; }); } catch (e) {}
    }
    for (let i = 0; i < all.length; i++) {
      say(`Gathering photos, ${i + 1} of ${all.length}…`);
      const x = all[i];
      try {
        const url = x.startsWith('sb:') ? urls[x.slice(3)] : x; if (!url) throw 0;
        const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw 0;
        const name = x.startsWith('sb:') ? x.slice(3).split('/').slice(1).join(' - ') : `picture ${i + 1}.${x.slice(11, x.indexOf(';')).replace('jpeg', 'jpg')}`;
        files.push(['Photos/' + name.replace(/[^\w .-]+/g, '-'), new Uint8Array(await r.arrayBuffer())]);
      } catch (e) { missed++; }
    }
    return { files, missed };
  }

  async function download(say = () => {}) {
    say('Gathering your records…');
    const j = await load(), d = j.data, files = [];
    Object.entries(sheets(d)).forEach(([n, rows]) => files.push([n + '.csv', csv(rows)]));
    const seen = {};
    list(j.signed).forEach(c => { const base = `Signed Contracts/Order ${String((c.doc || {}).no || c.order_ref).replace(/[^\w-]+/g, '-')}`; const n = seen[base] = (seen[base] || 0) + 1; files.push([base + (n > 1 ? ` (${n})` : '') + '.html', contractPage(c)]); });
    const p = await photos(j, say); files.push(...p.files);
    files.push(['Restore File.json', JSON.stringify({ app: 'dream-cake-shop', v: 1, at: new Date().toISOString(), data: d })]);
    files.push(['Read Me.txt', `Your Dream Cake Builder records${j.business ? ' for ' + j.business : ''}\r\nDownloaded ${new Date().toLocaleDateString()}\r\n\r\nThe .csv files open in Excel, Numbers or Google Sheets.\r\nSigned Contracts: open each page in any web browser.\r\nPhotos: your order, portfolio and receipt pictures.\r\nRestore File.json: brings it all back into Dream Cake Builder.\r\n${p.missed ? `\r\n${p.missed} photo(s) could not be downloaded. Please try again, or message us.\r\n` : ''}`]);
    say('Building your download…');
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip(files)); a.download = `Dream Cake Builder Records ${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
    say(p.missed ? `Downloaded. ${p.missed} photo(s) didn’t come through; try once more.` : 'Downloaded. Check your Downloads folder.');
    return files.length;
  }

  // Any button with data-mydata downloads everything and reports on itself.
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('[data-mydata]'); if (!b || b.disabled) return; e.preventDefault();
    let out = b.parentElement.querySelector('.mydata-say'); if (!out) { out = document.createElement('p'); out.className = 'mydata-say'; out.setAttribute('role', 'status'); out.style.cssText = 'flex:1 0 100%;margin:8px 0 0;font-size:15px'; b.after(out); }
    b.disabled = true;
    try { await download(t => out.textContent = t); } catch (err) { const m = String(err && err.message || ''); out.textContent = /^(Please sign in first|Your records didn’t load|There are no saved records)/.test(m) ? m : 'That didn’t work. Check your internet connection and try again.'; }
    b.disabled = false;
  });
  window.DCBMyData = { download, load, sheets, zip };
})();
