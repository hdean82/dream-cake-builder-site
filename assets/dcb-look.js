/* The look of the public pages: Violet and Timeless (owner said it works, Dec 23, 2026). On for the pages in PAGES; ?look=old shows the old look once.
   Never list the Studio or a page an artist's customers see. Notes: tools/notes/new-look.md */
(function () {
  var LIVE = true, V = '3';
  var PAGES = ['pricing', 'site-templates', 'cake-pricing-calculator', 'help', 'contact', 'beta'];
  var page = location.pathname.replace(/\.html$/, '').replace(/\/$/, '').slice(1), ask = (/[?&]look=(violet|old)\b/.exec(location.search) || [])[1], on = LIVE;
  if (page === 'new-look') { location.replace('/'); return; } // the first try, turned down
  if (page === 'free-trial') page = 'beta';
  try { if (ask === 'violet') localStorage.setItem('dcbLook', 'violet'); else if (ask === 'old') localStorage.removeItem('dcbLook'); on = LIVE ? ask !== 'old' : localStorage.getItem('dcbLook') === 'violet'; } catch (e) { on = LIVE || ask === 'violet'; }
  if (!on || PAGES.indexOf(page) < 0) return;
  var r = document.documentElement; r.classList.add('vio'); r.setAttribute('data-p', page);
  document.write('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Source+Sans+3:wght@400;500;600&display=swap"><link rel="stylesheet" href="/assets/dcb-violet.css?v=' + V + '">');
})();
