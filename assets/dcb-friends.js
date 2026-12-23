// Piper and her friends: each pipes her own frosting once when she comes into view, then hops on it.
// They are never hidden while the page loads (that once left their spot empty). Slow connection, data saver or reduced motion: they simply stand there. Each copy gets its own file address so it starts from the first frame.
(function(){var A=[].slice.call(document.querySelectorAll('img.pal[data-k]')),n=navigator.connection;if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches||(n&&(n.saveData||/2g/.test(n.effectiveType||''))))return;
var got={};function get(k,t){var u='/assets/friends/3d/'+k+'_'+t+'.webp?v=3';return (got[u]=got[u]||fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()})).then(function(b){return URL.createObjectURL(b)})}
function show(i,u){var p=new Image();p.src=u;return p.decode().then(function(){i.src=u})}
function play(i,wait){var k=i.dataset.k;get(k,'pipe').then(function(u){setTimeout(function(){show(i,u).then(function(){setTimeout(function(){get(k,'idle').then(function(v){return show(i,v)}).catch(function(){})},4400)}).catch(function(){})},wait)}).catch(function(){})}
var o=new IntersectionObserver(function(es){es.filter(function(e){return e.isIntersecting}).forEach(function(e,j){o.unobserve(e.target);play(e.target,j*350)})},{threshold:.6});
A.forEach(function(i){o.observe(i)})})();

// The strip at the bottom of a page: its Ask Piper button.
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-askp]');if(b&&window.PiperHelp)PiperHelp.open('')});
