/* Phone boxes put the dashes in as you type: 6015551234 → 601-555-1234 (Dec 17).
   Numbers that start with + (outside the US) and anything with letters are left alone. */
(function(){
  if(window.__dcbPhone)return;window.__dcbPhone=1;
  function fmt(v){var d=String(v).replace(/\D/g,"");if(d.length===11&&d[0]==="1")d=d.slice(1);if(d.length>10)return null;
    if(d.length<4)return d;if(d.length<7)return d.slice(0,3)+"-"+d.slice(3);return d.slice(0,3)+"-"+d.slice(3,6)+"-"+d.slice(6)}
  function ok(el){return el&&el.tagName==="INPUT"&&el.type==="tel"&&!/^\s*\+/.test(el.value)&&!/[a-z]/i.test(el.value)}
  document.addEventListener("input",function(e){var el=e.target;if(!ok(el))return;if(e.inputType&&/^delete/.test(e.inputType))return;
    var atEnd=el.selectionStart==null||el.selectionStart===el.value.length,f=fmt(el.value);if(f==null||f===el.value||!atEnd)return;
    el.value=f;try{el.setSelectionRange(f.length,f.length)}catch(_){}},true);
  document.addEventListener("blur",function(e){var el=e.target;if(!ok(el))return;var f=fmt(el.value);if(f!=null&&f!==el.value&&String(el.value).replace(/\D/g,"").length>=10){el.value=f;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}},true);
})();
