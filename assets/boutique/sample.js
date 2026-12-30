/* Boutique's design preview (the Test Client with &stock=1 only): swaps the Test Client's own words and photos for a
   made-up sample bakery. A real baker's page never loads this. */
(function () {
  var pic = function (n) { return '/assets/boutique/stock/' + n + '.webp'; };
  window.DCBBoutiqueSample = function (S, F, PO) {
    var C = Object.assign({}, S.site), form = Object.assign({}, F && F.form);
    var y = new Date(); y.setDate(y.getDate() + 60);
    Object.assign(C, {
      tagline: 'Soft, Pretty Cakes for the Days You Remember',
      intro: 'Welcome to Honey & Lace Cakes, a sample bakery. Tiered cakes, cupcakes and sweets, each made to suit your celebration.',
      about: 'Hi, I’m the baker behind Honey & Lace Cakes.\n\nI love a tender crumb, a bright filling and a finish that looks as sweet as it tastes. Every order is made with care, and I’m happy to help you choose.',
      ann: { t: 'Now Booking Spring Celebrations', go: 'order' },
      heroImg: pic('hero'), aboutImg: pic('baker-2'), social: {}, pages: [], shots: [], pre: null, area: '', town: '',
      faq: [
        { g: 'Ordering', q: 'How Far Ahead Should I Order?', a: 'Please ask at least 7 days ahead. Busy weekends go first.' },
        { g: 'Ordering', q: 'How Do I Place an Order?', a: 'Send your date, your guest count and anything that inspires you. You will get a quote back.' },
        { g: 'Good to Know', q: 'Do You Deliver?', a: 'Yes. Delivery is quoted separately.' },
        { g: 'Good to Know', q: 'What About Allergies?', a: 'Write every allergy on your request so we can talk it through before you book.' }],
      flavors: [{ t: 'Cake', u: 'tier', p: {}, items: ['Vanilla Bean', 'Chocolate', 'Strawberry', 'Lemon', 'Red Velvet'] }, { t: 'Filling', u: 'tier', p: {}, items: ['Raspberry', 'Salted Caramel', 'Lemon Curd', 'Vanilla Cream'] }],
      blocks: [{ b: '', k: 'steps', t: 'How Ordering Works', go: 'order', id: 'xsample', btn: 'Request a Cake', img: '', url: '', date: '', live: [], look: '', posts: [], until: '',
        items: [{ n: 'Tell Us Your Idea', r: 'Send your date, servings and theme.' }, { n: 'Get Your Quote', r: 'We reply with a price and any questions.' }, { n: 'Celebrate', r: 'Pick up your cake, or ask about delivery.' }] }],
      order: ['about', 'gallery', 'flavors', 'reviews', 'faq', 'xsample']
    });
    C.logoImg = ''; C.iconImg = ''; C.logoFoot = false;
    if (form.look) form.look = Object.assign({}, form.look, { logo: '' });
    Object.assign(form, { minDays: 7, slots: { days: [null, null, null, null, { from: '10:00', to: '16:00' }, { from: '10:00', to: '16:00' }, { from: '10:00', to: '16:00' }] }, logo: '', email: '', phone: '', pickup: '', bioLinks: [], menu: [
      { id: 'sample-1', name: 'Cupcake Dozen', desc: 'A dozen cupcakes finished to match your party.', img: [pic('cupcakes')], sizes: [{ n: 'Dozen', p: 0, s: 12 }] },
      { id: 'sample-2', name: 'Celebration Cake', desc: 'A two tier cake designed around your day.', img: [pic('cake-01')], sizes: [{ n: '4"+6"', p: 0, s: 20 }] }] });
    var shot = function (n, title, event) { return { path: pic(n), title: title, event: event }; };
    return {
      S: Object.assign({}, S, { business: 'Honey & Lace Cakes', site: C }),
      F: Object.assign({}, F, { business: 'Honey & Lace Cakes', form: form }),
      PF: { items: [shot('cake-02', 'Blush Garden Tiers', 'Weddings'), shot('cake-01', 'Ivory Celebration', 'Weddings'), shot('cake-04', 'Soft Spring Cake', 'Celebrations'), shot('cake-03', 'Chocolate Pearl Drip', 'Birthdays'), shot('honey', 'Honey Chamomile Cake', 'Celebrations'), shot('cupcakes', 'Party Cupcakes', 'Little Treats')] },
      RV: { active: true, reviews: [
        { name: 'Elena R.', cake: 'Birthday', rating: 5, at: '2026-12', body: 'So pretty we took photos before anyone cut it, and every slice was gone by the end.' },
        { name: 'Marcus W.', cake: 'Anniversary', rating: 5, at: '2026-12', body: 'It looked just like we hoped and tasted even better.' }] },
      PO: { policies: [], depositPct: 50, terms: 'A deposit holds your date once you accept your quote. Please ask for changes at least a week ahead.' }
    };
  };
})();
