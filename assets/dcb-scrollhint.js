/* Scroll hints: any sideways-scrolling row (tabs, filters, chip rows, guide strips) gets a small arrow
   at the edge that has more, which also scrolls the row when tapped. Added Dec 12, 2026. */
(function(){
  if(window.__dcbSH)return;window.__dcbSH=1;
  const css=`.shx{position:sticky;z-index:3;flex:0 0 auto;align-self:stretch;display:flex;align-items:center;width:26px;min-width:26px;margin:0;padding:0;border:0;cursor:pointer;color:#a01e65;pointer-events:auto}
.shx svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.shx.r{right:0;margin-left:-26px;justify-content:flex-end;background:linear-gradient(90deg,rgba(255,255,255,0),var(--shbg,#fff) 70%)}
.shx.l{left:0;margin-right:-26px;justify-content:flex-start;background:linear-gradient(270deg,rgba(255,255,255,0),var(--shbg,#fff) 70%)}
.shx[hidden]{display:none!important}
.shx.r{order:9999}.shx.l{order:-9999}
@media print{.shx{display:none!important}}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d==="r"?"M9 6l6 6-6 6":"M15 6l-6 6 6 6"}"/></svg>`;
  const bgOf=el=>{for(let e=el;e&&e!==document.documentElement;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c&&c!=="rgba(0, 0, 0, 0)"&&c!=="transparent")return c}return "#fff"};
  const ownArrows=el=>{const p=el.parentElement;return !!(p&&[...p.children].some(c=>c!==el&&/(^|\s|-)(mtarr|arr|arrow|scrl|hscroll-btn)(\s|$|-)/i.test(c.className||"")))};
  const skip=el=>el.closest("textarea,pre,table,code,.ProseMirror,[data-noshx],svg,canvas")||/^(TABLE|TBODY|TR|PRE|TEXTAREA|SELECT)$/.test(el.tagName);
  const seen=new WeakSet();
  function upd(el){const l=el.querySelector(":scope>.shx.l"),r=el.querySelector(":scope>.shx.r");if(!l||!r)return;
    const max=el.scrollWidth-el.clientWidth;const more=max>6;
    l.hidden=!more||el.scrollLeft<=4;r.hidden=!more||el.scrollLeft>=max-4}
  function attach(el){
    if(!el.querySelector(":scope>.shx.r")){
      el.style.setProperty("--shbg",bgOf(el));
      const mk=d=>{const b=document.createElement("span");b.className="shx "+d;b.setAttribute("role","button");b.setAttribute("aria-label",d==="r"?"Scroll right for more":"Scroll back");b.tabIndex=-1;b.innerHTML=ic(d);
        b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();el.scrollBy({left:(d==="r"?1:-1)*Math.max(120,el.clientWidth*.7),behavior:"smooth"})});return b};
      el.insertBefore(mk("l"),el.firstChild);el.appendChild(mk("r"));
    }
    if(!seen.has(el)){seen.add(el);el.addEventListener("scroll",()=>upd(el),{passive:true})}
    upd(el);
  }
  function wrap(el){el.querySelectorAll(":scope>.shx").forEach(x=>x.remove());el.style.setProperty("flex-wrap","wrap","important");el.style.setProperty("overflow-x","visible","important");el.style.rowGap=el.style.rowGap||"4px";el.classList.add("shwrap")}
  function scan(){
    const all=document.querySelectorAll("body *");
    for(const el of all){
      if(el.classList.contains("shx")||!el.firstElementChild)continue;
      const w=el.clientWidth;if(!w||el.scrollWidth<=w+6){if(el.querySelector(":scope>.shx.r"))upd(el);continue}
      const cs=getComputedStyle(el);if(!/(auto|scroll)/.test(cs.overflowX))continue;
      if(el.clientHeight>180||!/flex|grid|block/.test(cs.display)||skip(el))continue;
      if(cs.display.includes("grid")&&cs.gridAutoFlow.indexOf("column")<0)continue;
      // Dec 15, owner: no sideways-scrolling rows of tabs, filters or buttons anywhere. Those rows wrap onto more lines instead.
      // Photo strips and carousels (rows with pictures) still scroll.
      if(cs.display.includes("flex")&&!el.hasAttribute("data-keepscroll")&&!el.querySelector(":scope>* img,:scope>img,:scope>* video,:scope>* canvas,:scope>figure")){wrap(el);continue}
      if(!ownArrows(el))attach(el);
    }
  }
  let t=null;const later=()=>{clearTimeout(t);t=setTimeout(scan,120)};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",later);else later();
  window.addEventListener("load",later);window.addEventListener("resize",later);
  new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&!n.classList?.contains("shx"))))later()}).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener("hashchange",later);
})();
