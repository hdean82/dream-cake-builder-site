// The baker's optional lines on a template website (Dec 28). Each design passes its own class prefix
// and its own spots, and styles them in its own stylesheet, so one design can't change another.
window.DCBNoteLines=(D,key)=>{
 const reply=String(D.replyTime||'').trim().replace(/^(we\s+)?(usually\s+)?(reply\s+)?within\s+/i,'').replace(/[.!]+$/,'');
 const lines={start:[D.startLine],area:[D.pickArea],delivery:[D.delivery?D.dlvBall:''],flavors:[D.froNote,D.allergyNote],reply:[reply?'We usually reply within '+reply+'.':'']};
 return (lines[key]||[]).map(t=>String(t||'').trim()).filter(Boolean);
};
// The same lines as ready-made HTML, for designs that write them straight into their page.
window.DCBNote=(D,pre,key)=>window.DCBNoteLines(D,key).map(t=>'<p class="'+pre+'-note '+pre+'-note-'+key+'">'+t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>').join('');
// What a website calendar says about a date inside the notice time. The same words as the order form (request.html soonText).
window.DCBSoon=lead=>{
 const o=window.DCB_SOON||{},mail=String(o.email||'').trim(),days=lead===1?'day':'days';
 const text=o.ask?'Need a cake sooner? Ask if we have a rush opening (rush fee may apply).':'Orders need at least '+lead+' '+(lead===1?'day\u2019s':'days\u2019')+' notice (no rush orders under '+lead+' '+days+' through this form).';
 const link=o.ask&&/^[^\s@<>"?&]+@[^\s@<>"?&]+$/.test(mail)?' <a href="mailto:'+mail.replace(/&/g,'&amp;')+'?subject='+encodeURIComponent('Rush Cake Question')+'">Send a Quick Rush Question</a>':'';
 return {ask:!!o.ask,text,html:text+link};
};
window.DCBNotes=(D,pre,spots,drop)=>{
 // A live page with no real cake photos shows none of our sample photos, the big one at the top included.
 if(D.noStock){const clear=()=>document.querySelectorAll('img[src*="/stock/"]').forEach(i=>((drop&&i.closest(drop))||i).remove());clear();new MutationObserver(clear).observe(document.body,{childList:true,subtree:true})}
 Object.keys(spots).forEach(key=>{
  const text=window.DCBNoteLines(D,key);if(!text.length)return;
  /* A design may name a second spot for when the first one isn't on the page (no flavors, hours or location yet). */
  const [first,at,fb,fbAt]=spots[key],main=document.querySelector(first),sel=main?first:fb,where=main?at:fbAt;
  if(sel)document.querySelectorAll(sel).forEach(el=>text.slice().reverse().forEach(t=>{
   const p=document.createElement('p');p.className=pre+'-note '+pre+'-note-'+key;p.textContent=t;
   el.insertAdjacentElement(where||'afterend',p)}))});
};
