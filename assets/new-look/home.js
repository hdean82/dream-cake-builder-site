// New home page (preview at /new-look): the two-sided sample order, the slider and the fold-out board.
function dcbWipe(c){const r=c.querySelector('input[type=range]');if(!r||c._w)return;c._w=1;let stop=false;const set=v=>{c.style.setProperty('--p',v+'%');c.style.setProperty('--v',v);c.querySelector('.wtag.l').style.opacity=v<16?0:1;c.querySelector('.wtag.r').style.opacity=v>84?0:1};r.addEventListener('input',()=>{stop=true;set(+r.value)});set(50);r.addEventListener('keydown',e=>{if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();scrollBy(0,(e.key==='PageDown'?1:-1)*innerHeight*.85)}});
 c._sweep=()=>{if(stop||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const t0=performance.now(),D=2600;const step=t=>{if(stop)return;const u=Math.min(1,(t-t0)/D),v=50+34*Math.sin(u*2*Math.PI)*(1-u*.25);r.value=v;set(v);if(u<1)requestAnimationFrame(step);else{r.value=50;set(50)}};requestAnimationFrame(step)};
 if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting&&!c.closest('[hidden]'))){io.disconnect();setTimeout(c._sweep,350)}},{threshold:.6});io.observe(c)}}
document.querySelectorAll('.pair.wipe').forEach(dcbWipe);
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const demo = $('.demo'), stage = $('.stage'); if (!demo) return;
  const small = matchMedia('(max-width:820px)');
  const STEPS = [
    { say: '<b>Emma just sent a request.</b> Send her the quote.', side: 'you', p: 'orders', status: 'New Request', dep: '$210 when she says yes', cal: "Emma's date is open.", go: 'Send the Quote', owed: '$340', month: '$1,195', in: '$855', pr: '$543' },
    { say: "<b>One link went to Emma.</b> Now be the customer: approve the cake on the phone.", side: 'them', p: 'orders', status: 'Quote Sent', dep: 'Waiting for her yes', cal: "Emma's date is open.", owed: '$340', month: '$1,195', in: '$855', pr: '$543' },
    { say: '<b>Emma said yes and paid.</b> The calendar, books and bake sheet filled themselves in. Tap around.', side: 'you', p: 'orders', status: 'Booked', dep: '$210 paid', cal: 'Mar 13: Emma, pickup 2:00 PM.', go: 'Skip to a Few Days Before', owed: '$550', month: '$1,615', in: '$1,065', pr: '$753' },
    { say: '<b>The reminder sent itself.</b> Emma knows when to come and what is left to pay.', side: 'them', p: 'orders', status: 'Booked', dep: '$210 paid', cal: 'Mar 13: Emma, pickup 2:00 PM.', go: 'Start Over', owed: '$550', month: '$1,615', in: '$1,065', pr: '$753' }
  ];
  let at = 0;
  const side = s => { stage.dataset.side = s; $$('.dmside button').forEach(b => { const on = b.dataset.side === s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
  const pane = p => { $$('.pane').forEach(x => x.hidden = x.dataset.p !== p); $$('.dmenu button').forEach(b => { const on = b.dataset.s === p; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); };
  const put = (k, v) => $$(`[data-v="${k}"]`).forEach(e => { if (e.textContent !== v) { e.textContent = v; if (at) { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } } });
  function step(n, first) {
    at = n; const s = STEPS[n];
    $('#dmSay').innerHTML = s.say; pane(s.p); side(s.side);
    ['status', 'dep', 'cal', 'owed', 'month', 'in', 'pr'].forEach(k => put(k, s[k]));
    $('[data-v=status]').className = ['pink', 'sky', 'mint', 'mint'][n];
    const g = $('.scr .go'); g.hidden = !s.go; g.textContent = s.go || ''; g.dataset.go = (n + 1) % 4;
    $('.bake').hidden = n < 2; $('[data-d="13"]').classList.toggle('bk', n > 1);
    $('[data-v=inbar]').style.setProperty('--w', n > 1 ? '77%' : '62%'); $('[data-v=prbar]').style.setProperty('--w', n > 1 ? '55%' : '40%');
    $$('.pp').forEach(x => x.hidden = +x.dataset.pp !== n);
    if (!first && small.matches) { const y = $('.dmhead').getBoundingClientRect().top; if (y < 60) scrollBy({ top: y - 76, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }
  demo.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) step(+b.dataset.go); else if (b.dataset.s) pane(b.dataset.s); else if (b.dataset.side) side(b.dataset.side); });
  step(0, true);
  // the board: all open on computers, tap to open on phones
  const wide = matchMedia('(min-width:821px)'), A = $$('.area'), fit = () => A.forEach(a => a.open = wide.matches);
  A.forEach(a => a.querySelector('summary').addEventListener('click', e => { if (wide.matches) e.preventDefault(); })); fit(); wide.addEventListener('change', fit);
})();
