/* Sample bakeries for design previews (owner, Dec 26). Used ONLY on the Test Client with &stock=1; a real baker's page never loads this.
   Everything here is made up, and the footer says so. */
(function () {
  var P = {
    atelier: {
      portrait: '/assets/atelier/stock/baker.webp',
      name: 'Maison Vellum', baker: 'Claire Beaumont', ini: 'MV', kicker: 'Cake Atelier',
      tagline: 'Quietly Exquisite Cakes for Meaningful Days',
      intro: 'Maison Vellum is a small cake atelier for weddings, anniversaries and long-table dinners. Each cake is drawn first, then built by hand, one celebration at a time.',
      about: 'I trained in pastry kitchens before opening Maison Vellum, and I still sketch every cake on paper before I bake it.\n\nI like restraint: a good crumb, a bright filling, and flowers that look as if they were picked that morning.',
      ann: 'Now Booking Spring 2027 Weddings and Garden Parties',
      area: 'By Appointment on Linden Row', place: 'The Atelier on Linden Row', hours: 'Pickup Thursday to Saturday, 10:00 AM to 5:00 PM',
      flav: [['Cake', ['Vanilla Bean', 'Brown Butter', 'Earl Grey', 'Dark Chocolate', 'Lemon Olive Oil', 'Almond']], ['Filling', ['Raspberry Preserve', 'Passion Fruit Curd', 'Salted Caramel', 'Vanilla Diplomat', 'Blackcurrant']]],
      reviews: [
        { name: 'Elena R.', cake: 'Wedding · Three Tiers', body: 'Claire listened to one rambling description of our garden and drew exactly the cake we had in mind. Guests photographed it before they photographed us.' },
        { name: 'Jonah and Priya', cake: 'Anniversary Dinner', body: 'Understated, beautiful and every slice tasted even better than it looked.' },
        { name: 'Margaret T.', cake: '70th Birthday', body: 'My mother asked who made it three times. That is the highest praise in our family.' }],
      faq: [
        ['How Far Ahead Should I Order?', 'Please ask at least 7 days ahead. Weddings are happiest with a few months.'],
        ['How Do We Choose the Design?', 'Send your date, guest count and anything that inspires you. You will receive a sketch with your quote.'],
        ['Do You Deliver?', 'Yes, within the area. Delivery is quoted separately once we know the venue.'],
        ['What About Allergies?', 'Note every allergy on your request, including for guests, so we can talk it through before you book.'],
        ['How Is My Date Held?', 'Your date is yours once you accept the quote and pay any deposit.']],
      titles: ['The Long Table', 'Blush Rose Garden', 'Chocolate Pearl Drip', 'Ivory Garden Cake', 'Pressed Violet Tiers', 'Linen and Roses']
    },
    confetti: {
      name: 'Sprinkle & Co.', baker: 'Maya Lin', ini: 'S&C', kicker: 'Party Cake Studio',
      tagline: 'Big Happy Cakes for Loud Little Moments',
      intro: 'Sprinkle & Co. makes bright, joyful cakes for birthdays, graduations and every excuse to celebrate. Pick your size, your flavors and your date.',
      about: 'Hi, I’m Maya. I started Sprinkle & Co. after my nephew asked for a cake “with all the colors,” and I have been saying yes ever since.\n\nIf it can be piped, dripped or showered in sprinkles, I am in.',
      serv: [{ n: '4"', s: 8 }, { n: '6"', s: 12 }, { n: '8"', s: 24 }],
      ann: '🎓 Graduation Season Is Filling Up. Save Your Date!',
      area: 'Fresh From Marigold Market', place: 'Marigold Market Kitchen', hours: 'Pickup Thursday to Saturday, 11:00 AM to 6:00 PM',
      flav: [['Cake', ['Funfetti', 'Birthday Vanilla', 'Chocolate Fudge', 'Strawberry Shortcake', 'Cookies and Cream', 'Orange Creamsicle']], ['Filling', ['Strawberry Jam', 'Cookie Crumble', 'Fudge Ripple', 'Lemon Curd', 'Marshmallow']]],
      reviews: [
        { name: 'Dani M.', cake: '5th Birthday', body: 'The whole party gasped. Then there was total silence because everyone was eating.' },
        { name: 'Marcus W.', cake: 'Graduation', body: 'Our school colors, spot on, and it survived a very excited family.' },
        { name: 'Ana and Leo', cake: 'Baby Shower', body: 'Cheerful without being too much. Maya made picking flavors the fun part.' },
        { name: 'Ruth K.', cake: 'Office Party', body: 'People who “don’t eat cake” went back for seconds.' }],
      faq: [
        ['How Early Should I Ask?', 'At least 7 days ahead. Busy weekends go first.'],
        ['Can You Match My Party Theme?', 'Yes! Send your colors, theme or invitation and we will plan around it.'],
        ['Do You Deliver?', 'Yes. Delivery is quoted separately.'],
        ['What About Allergies?', 'Tell us about every allergy on your request, including for your guests.'],
        ['What Happens After I Send My Request?', 'You will get questions or a quote back. Your date is held once you accept and pay any deposit.']]
    }
    ,
    botanical: {
      portrait: '/assets/botanical/stock/baker.webp',
      name: 'Thyme & Tier', baker: 'Nadia Patel', ini: 'T&T', kicker: 'Garden Cake Studio',
      tagline: 'Cakes That Grow Out of the Season',
      intro: 'Thyme & Tier makes garden-inspired cakes for weddings, long lunches and milestone days, with edible flowers, fresh herbs and fruit at its best.',
      about: 'I’m Nadia. I grew up shelling peas and picking mint for my mother’s kitchen.\n\nI still start every cake with what is in season, then press, pipe and place it by hand.',
      ann: 'Now Taking Spring Wedding Requests', area: 'Larkspur Lane Glasshouse', place: 'Larkspur Lane Glasshouse', hours: 'Pickup Thursday to Saturday, 10:00 AM to 4:00 PM',
      flav: [['Cake', ['Lemon Thyme', 'Vanilla Bean', 'Pistachio Rose', 'Honey Lavender', 'Dark Chocolate']], ['Filling', ['Blackberry Jam', 'Lemon Curd', 'Vanilla Cream', 'Raspberry Preserve', 'Honey Mascarpone']]],
      reviews: [
        { name: 'Priya S.', cake: 'Garden Wedding', body: 'It looked like it had grown right out of the table. Guests asked if the flowers were real.' },
        { name: 'Owen and Mara', cake: '30th Anniversary', body: 'The lemon thyme was the thing everyone talked about on the way home.' },
        { name: 'Lila F.', cake: 'Spring Brunch', body: 'Fresh, not too sweet, and almost too pretty to cut.' }],
      faq: [
        ['How Far Ahead Should I Ask?', 'At least 7 days. Weddings are happiest with a few months.'],
        ['Are the Flowers Safe to Eat?', 'Tell us if you want only edible blooms. Nadia confirms every flower with you before your date.'],
        ['Can I Taste First?', 'Choose the Tasting Box and send your request. Nadia will tell you what can be tasted and when.'],
        ['Do You Deliver?', 'Yes, nearby. Delivery is quoted separately.'],
        ['What About Allergies?', 'Write every allergy on your request, including for your guests, so it can be talked through before you book.'],
        ['When Is My Date Held?', 'Once you accept the quote and pay any deposit.']]
    },
    pantry: {
      portrait: '/assets/pantry/stock/baker.webp',
      name: 'Oat & Crumb', baker: 'Hannah Miller', ini: 'O&C', kicker: 'Small Batch Bakery',
      tagline: 'Honest Cakes, Baked From the Pantry Shelf',
      intro: 'Oat & Crumb bakes seasonal cakes with brown butter, good fruit and whole spices, in small batches for people who like to taste what is in them.',
      about: 'I’m Hannah. I learned to bake from my grandmother’s card box.\n\nNow I bake with the season: a few cakes, made well.',
      ann: 'Fig and Pear Season Is Here', area: 'Clover Street Kitchen', place: 'Clover Street Kitchen', hours: 'Pickup Thursday to Saturday, 9:00 AM to 2:00 PM',
      flav: [['Cake', ['Brown Butter', 'Honey Oat', 'Spiced Carrot', 'Dark Chocolate', 'Lemon Buttermilk']], ['Filling', ['Fig Preserves', 'Salted Caramel', 'Raspberry Jam', 'Lemon Curd', 'Vanilla Cream']]],
      pairs: [
        { name: 'Brown Butter and Fig', cake: 'Brown Butter', fill: 'Fig Preserves', pic: 'figs', fit: '4"+6", about 20 servings', note: 'Toasty and jammy, for a long dinner in early fall.' },
        { name: 'Spiced Pear Caramel', cake: 'Spiced Carrot', fill: 'Salted Caramel', pic: 'pears', fit: '8", about 20 servings', note: 'Warm spice and a little salt, with pears on top.' },
        { name: 'Honey Chamomile', cake: 'Honey Oat', fill: 'Vanilla Cream', pic: 'honey', fit: '6", about 12 servings', note: 'Soft and gently sweet, for a small table.' }],
      reviews: [
        { name: 'Nora B.', cake: 'Harvest Supper', body: 'It tasted like someone’s best family recipe. We scraped the board.' },
        { name: 'Theo and Sam', cake: 'Small Wedding', body: 'Hannah helped us narrow it to two flavors, then made both of them sing.' },
        { name: 'June P.', cake: '40th Birthday', body: 'Not too sweet, very pretty, and gone before the coffee was.' }],
      faq: [
        ['How Far Ahead Should I Ask?', 'At least 7 days. Weekends in wedding season fill sooner.'],
        ['Can I Taste First?', 'Pick your flavors on the Flavors page and send them over. Hannah will tell you what can be tasted and when.'],
        ['Do You Deliver?', 'Yes, nearby. Delivery is quoted separately.'],
        ['What About Allergies?', 'Write every allergy on your request, including for your guests, so it can be talked through before you book.'],
        ['When Is My Date Held?', 'Once you accept the quote and pay any deposit.']]
    }
  };
  window.DCB_PERSONAS = P;
  /* The website: swaps the Test Client's own words for the sample bakery's. Settings such as delivery and accepting stay. */
  window.DCBPersona = function (look, D) {
    var p = P[look]; if (!p) return D;
    var keys = ['name', 'baker', 'ini', 'kicker', 'tagline', 'intro', 'about', 'ann', 'area', 'place', 'hours', 'titles', 'portrait'];
    keys.forEach(function (k) { D[k] = p[k]; });
    D.pairs = p.pairs || []; if (p.serv) D.serv = p.serv; D.kicker = p.kicker; D.ini = p.ini; D.flav = p.flav.map(function (g) { return { t: g[0], u: 'tier', items: g[1], p: {} }; });
    D.reviews = p.reviews.map(function (r) { return Object.assign({ rating: 5 }, r); });
    D.faq = p.faq.map(function (f) { return { q: f[0], a: f[1] }; });
    D.logo = ''; D.phone = ''; D.email = ''; D.social = []; D.diet = {}; D.minDays = 0; D.full = []; D.brand = true; D.policies = ''; D.persona = true; D.accepting = true; D.delivery = true;
    /* Oat & Crumb and Thyme & Tier hand cakes over Thursday to Saturday only, so the other days are closed. */
    if (look === 'pantry' || look === 'botanical') { D.closed = []; for (var i = 0; i < 180; i++) { var d = new Date(); d.setDate(d.getDate() + i); if (d.getDay() < 4) D.closed.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); } }
    D.links = [['Ordering', '#faq'], ['Allergies', '#faq'], ['Delivery', '#faq']];
    D.reqUrl += '&stock=1';
    document.title = p.name + ' · Custom Cakes';
    return D;
  };
})();
