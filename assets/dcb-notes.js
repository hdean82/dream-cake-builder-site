// The baker's optional lines on a template website (Dec 28). Each design passes its own class prefix
// and its own spots, and styles them in its own stylesheet, so one design can't change another.
window.DCBNotes=(D,pre,spots,drop)=>{
 // A live page with no real cake photos shows none of our sample photos, the big one at the top included.
 if(D.noStock){const clear=()=>document.querySelectorAll('img[src*="/stock/"]').forEach(i=>((drop&&i.closest(drop))||i).remove());clear();new MutationObserver(clear).observe(document.body,{childList:true,subtree:true})}
 const reply=String(D.replyTime||'').trim().replace(/^(we\s+)?(usually\s+)?(reply\s+)?within\s+/i,'').replace(/[.!]+$/,'');
 const lines={start:[D.startLine],area:[D.pickArea],delivery:[D.delivery?D.dlvBall:''],flavors:[D.froNote,D.allergyNote],reply:[reply?'We usually reply within '+reply+'.':'']};
 Object.keys(spots).forEach(key=>{
  const text=(lines[key]||[]).map(t=>String(t||'').trim()).filter(Boolean);if(!text.length)return;
  const [sel,where]=spots[key];
  document.querySelectorAll(sel).forEach(el=>text.slice().reverse().forEach(t=>{
   const p=document.createElement('p');p.className=pre+'-note '+pre+'-note-'+key;p.textContent=t;
   el.insertAdjacentElement(where||'afterend',p)}))});
};
