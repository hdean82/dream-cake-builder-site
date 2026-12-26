/* Dream Cake Builder order form for any website.
   <script src="https://www.dreamcakebuilder.com/embed.js" data-shop="your-shop" data-type="full|popup|float" data-form="optional-form-key" async></script>
   The form, its look and the button words load live, so changes made in Order Form show up here by themselves.
   Optional: data-font, data-hfont (Google font names), data-accent, data-ink (#rrggbb) give the form the website's fonts and colors
   wherever the artist's own form look was left at the starting look. data-host="site" is set by our artist websites, which have their own title. */
(function () {
  var me = document.currentScript; if (!me) return;
  var shop = (me.getAttribute("data-shop") || "").replace(/[^a-z0-9-]/gi, "").toLowerCase(); if (!shop) return;
  var form = (me.getAttribute("data-form") || "").replace(/[^a-z0-9-]/gi, "").toLowerCase();
  var type = me.getAttribute("data-type") || "full";
  var date = (me.getAttribute("data-date") || "").match(/^\d{4}-\d{2}-\d{2}$/);
  var guests = (me.getAttribute("data-guests") || "").match(/^\d{1,4}$/);
  var occasion = (me.getAttribute("data-occasion") || "").match(/^(birthday|wedding|because)$/);
  var slice = (me.getAttribute("data-slice") || "").replace(/\s+/g, " ").trim();
  slice = Array.from(slice).slice(0, 240).join("");
  var like = Array.from((me.getAttribute("data-like") || "").replace(/\s+/g, " ").trim()).slice(0, 80).join("");
  var ref = (me.getAttribute("data-ref") || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32);
  var img = like && /^https:\/\/gcorvodfcxhumesttwvj\.supabase\.co\//.test(me.getAttribute("data-img") || "") ? me.getAttribute("data-img") : "";
  var fam = function (n) { var v = (me.getAttribute(n) || "").trim(); return /^[A-Za-z0-9 ]{1,40}$/.test(v) ? v : ""; }, hex = function (n) { var v = (me.getAttribute(n) || "").trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : ""; };
  var site = [["sfont", fam("data-font")], ["shfont", fam("data-hfont")], ["sacc", hex("data-accent")], ["sink", hex("data-ink")]].filter(function (x) { return x[1]; }).map(function (x) { return "&" + x[0] + "=" + encodeURIComponent(x[1]); }).join("") + (me.getAttribute("data-host") === "site" ? "&host=site" : "");
  var base = me.src.replace(/\/embed\.js.*$/, "");
  var src = base + "/request.html?shop=" + encodeURIComponent(shop) + (form ? "&form=" + encodeURIComponent(form) : "") + (date ? "&date=" + date[0] : "") + (guests ? "&guests=" + guests[0] : "") + (occasion ? "&occasion=" + occasion[0] : "") + (slice ? "&slice=" + encodeURIComponent(slice) : "") + (like ? "&like=" + encodeURIComponent(like) : "") + (ref ? "&ref=" + encodeURIComponent(ref) : "") + (img ? "&img=" + encodeURIComponent(img) : "") + (me.getAttribute("data-dark") === "1" ? "&dark=1" : "") + site + "&embed=1";
  var SB = "https://gcorvodfcxhumesttwvj.supabase.co", KEY = "sb_publishable_6ruYyVr__8c65Az5WCsiaA_jD9AcOgb";
  function frame(minH) { var f = document.createElement("iframe"); f.src = src; f.title = "Order form"; f.setAttribute("loading", "lazy"); f.style.cssText = "width:100%;min-height:" + minH + ";border:0;display:block"; return f; }
  function listen(f, box) {
    function m(e) { if (!e.data || e.source !== f.contentWindow) return; if (e.data.type === "dcb-form-height") f.style.height = e.data.h + "px";
      if (e.data.type === "dcb-form-top") { if (box) box.scrollTop = 0; else { var y = f.getBoundingClientRect().top + window.scrollY - 20; if (y < window.scrollY) window.scrollTo({ top: y, behavior: "smooth" }); } } }
    window.addEventListener("message", m); return function () { window.removeEventListener("message", m); };
  }
  if (type === "full") { var f = frame("420px"); me.parentNode.insertBefore(f, me); listen(f, null); return; }
  var btn = document.createElement("button"); btn.type = "button";
  btn.style.cssText = (type === "float" ? "position:fixed;right:18px;bottom:18px;z-index:2147483000;box-shadow:0 8px 24px rgba(0,0,0,.2);" : "") + "background:#c12c7e;color:#fff;border:0;border-radius:8px;padding:14px 22px;font:600 16px system-ui,sans-serif;cursor:pointer";
  btn.textContent = "\uD83C\uDF82 " + (me.getAttribute("data-text") || "Order a Cake");
  if (type === "float") document.body.appendChild(btn); else me.parentNode.insertBefore(btn, me);
  // Live button words and color from the artist's settings.
  fetch(SB + "/rest/v1/rpc/shop_form_info2", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_slug: shop, p_form: form }) })
    .then(function (r) { return r.ok ? r.json() : null; }).then(function (i) { if (!i || !i.form) return; var L = i.form.look || {};
      if (/^#[0-9a-f]{6}$/i.test(L.accent || "")) btn.style.background = L.accent;
      if (i.form.embedBtn && !me.getAttribute("data-text")) btn.textContent = "\uD83C\uDF82 " + i.form.embedBtn;
      else if (!me.getAttribute("data-text") && /^(cookies|cupcakes|treats)$/.test(i.make || "")) btn.textContent = "Order " + i.make.charAt(0).toUpperCase() + i.make.slice(1); }).catch(function () {});
  btn.onclick = function () {
    var w = document.createElement("div"); w.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(30,10,25,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px";
    var card = document.createElement("div"); card.style.cssText = "position:relative;background:#fff;border-radius:18px;width:min(720px,100%);margin:auto 0";
    var x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Close"); x.textContent = "\u2715"; x.style.cssText = "position:absolute;right:10px;top:8px;border:0;background:#fff;border-radius:50%;width:36px;height:36px;font-size:20px;cursor:pointer;z-index:2";
    var f = frame("80vh"); f.style.borderRadius = "18px"; card.appendChild(x); card.appendChild(f); w.appendChild(card); document.body.appendChild(w);
    var stop = listen(f, w); function close() { stop(); w.remove(); document.removeEventListener("keydown", esc); } function esc(e) { if (e.key === "Escape") close(); }
    x.onclick = close; w.onclick = function (e) { if (e.target === w) close(); }; document.addEventListener("keydown", esc);
  };
})();
