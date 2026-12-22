{
const now=[
['Header','A logo and links in one bar. The full-page templates drop the name or lay the bar over the photo. All use a drawer menu.','A thin row of tiles over the shop’s own name or logo, like the lintel of a bakery door. On phones a small menu drops from it with the pages in two columns.'],
['Welcome','Photo beside or above words, arches, collages, full-screen photos, painted scenes.','The photo is cut like a staircase and loose tiles fill the steps.'],
['At a Glance','Not on any template.','Three labeled facts: next open date, starting cake price and delivery area. They fill themselves in.'],
['About','Photo on the left, words on the right, on every inside page. An oval, a door or an arch on some home pages.','The photo is turned on its corner and the words follow its slanted edge.'],
['Gallery','Search box, category tabs and a photo grid on every inside page. Home pages use frames, plates, vines, arches, a staircase.','A checkerboard of photos and name tiles that flips on every row, beside a list of categories. On phones, just the cakes, in two columns set a half step apart.'],
['Cakes and Treats','Price cards, a price board, a tray or plinths.','Large price lines that slide open to a photo and an order link.'],
['Flavors','Lists in cards. Jars, hills, a flower bed, cake stands, a cut cake, a slice to build.','Three short lists, each flavor with its own small tile. One line sums up the pick and carries it to the order form.'],
['Sizes','A chart, plinths, suns, a guest counter.','A chart with every cake drawn to scale beside its servings and price. A guest count fills in the right size.'],
['How to Order','Four cards, birthday candles, a floor plan, a sun path.','One tile per step, joined by a line.'],
['Lead Times','Only inside the FAQ or steps.','One line that counts down from weddings to cupcakes.'],
['Open Dates','A month calendar.','Six weeks at once. Open days are filled in, and a tap starts the order.'],
['Policies','A plain text page.','The deposit in large type beside the four answers.'],
['Delivery','A line of text or a sign.','Rings of color around the kitchen, one for each distance and fee.'],
['Allergens and Care','No sections of their own.','A bold plaque for allergens. Care tips led by one large word or number.'],
['FAQ','Lines that open. Bells, signs, a chat and an audio guide on some home pages.','Questions on the left and one large answer on the right. On phones it opens in place.'],
['Reviews','Three cards. A wreath, a guest book, thank-you notes, a fireplace.','One review set large, the rest stepping down beside it. No cards.'],
['Order Form','One shared step-by-step form on every template, with a date box leading to it on many.','One page with a panel beside it. Every answer lays a tile, and an inspiration photo becomes one of them.'],
['Footer','Three link columns on all of them, with the name larger on some.','A bakery doorstep: a row of large tiles, the name set big, then contact, hours and links in three groups.']];
const full=[
['Classic','A cake museum','Clear bar over the painted wall','Gold frames','A wall label','An empty frame with a brass plate','Old Standard TT, Albert Sans'],
['Soft','One day, sunrise to sunset','Clear bar over the sky','Photos at noon','Rolling hills','A sentence at sunset','Gowun Batang, Mulish'],
['Maison','A fashion lookbook','Wide bar on gray','Lookbook spreads','Set like a menu','Big closing panel','Bodoni Moda, Instrument Sans'],
['Noir Bakehouse','A late movie','Black bar, poster letters','Full-screen scenes','Film credits','The last shot','League Gothic, Hanken Grotesk'],
['Hooray','A party','Bold party bar','A color card for each cake','Circles','Event date panel','Bagel Fat One, Figtree'],
['Farmhouse','A kitchen towel','Links split left and right','Full-width photos','A card on a striped cloth','Date beside a photo','Libre Caslon, Hanken Grotesk'],
['Buttercup','A gingham picnic','Wide butter bar','Cakes on plates','A slice to build','A calendar','Yeseva One, Figtree'],
['Painted Garden','A garden','Slim bar, name in the hedge','Cakes on a rose vine','A flower bed','A night garden','Rosarivo, Figtree'],
['Patisserie Window','A Paris shopfront','Slim cream bar','A pastry case','Little cake stands','A sign and a cake box','Federo, Figtree, La Belle Aurore'],
['Whipped','Piped cream','Clear bar over the photo','Arches','A cut cake','Date over a photo','Gilda Display, Mulish, WindSong'],
['Dollhouse','A room per section','Clear bar over the attic','Frames up a staircase','Jars on shelves','The front door','Elsie, Figtree'],
['Teacake (preview)','A recipe box','Card tabs','Photos clipped to cards','Lists on a card','A sentence to fill in','Petrona, Urbanist, Kalam']];
const shared=[['Boutique','Cormorant Garamond, Jost'],['Editorial','Artist’s order form fonts'],['Modern','Inter'],['Whimsy','Fredoka, Nunito'],['Rustic','Playfair Display, Source Sans 3'],['Minimal','Inter'],['Luxe','Cormorant Garamond, Montserrat'],['Pastel','Quicksand'],['Garden','Marcellus, Lato'],['Coastal','Libre Baskerville, Josefin Sans'],['Retro','Lobster, Work Sans'],['Parisian','Playfair Display, Montserrat'],['Bubblegum','Baloo 2, Nunito'],['Cocoa','DM Serif Display, Lato'],['Berry','Fraunces, Poppins'],['Citrus','Outfit'],['Marble','Cinzel, Raleway'],['Vintage','Abril Fatface, Lora']];
const H=['Template','Idea','Header','Gallery','Flavors','Order Ending','Fonts'],tr=(r,h,me)=>`<tr${me?' class="tm"':''}><th scope="row">${r[0]}</th>${r.slice(1).map((c,i)=>`<td data-l="${h[i+1]}"${(me||i===r.length-2&&h===H1)?' class="me"':''}>${c}</td>`).join('')}</tr>`,H1=['Section','Today','Tilework'],tb=(h,R,x='')=>`<table class="${x}"><thead><tr>${h.map(y=>`<th scope="col">${y}</th>`).join('')}</tr></thead><tbody>${R}</tbody></table>`;
const C=DCBTile;document.getElementById('plan').style.setProperty('--pl',C.uri(0,'#ffffff','#12464b','#f0b13c','#f4cfc3'));
document.getElementById('plan').innerHTML=`<div class="hd"><h2>Tilework: an old bakery’s painted tile floor</h2><p>Cement tiles are made one at a time with a metal stencil, much like a decorated cake. The patterns are drawn in code from the artist’s own colors, so their brand reaches every page, button and form.</p></div><div class="in">
<h3>How Each Section Is Different</h3><p>No layout repeats inside Tilework, and none is taken from a template you already have.</p>${tb(H1,now.map(r=>tr(r,H1)).join(''))}
<h3>Your Full-Page Templates</h3><p>Each has its own home page. Their inside pages, order form and footer columns are shared.</p>${tb(H,full.map(r=>tr(r,H)).join('')+tr(['Tilework','A painted tile floor','Tiled lintel','Checkerboard','Three lists and a pick','A panel laid by each answer','Rufina, Commissioner, Corinthia'],H,1),'sm')}
<h3>The 18 That Share One Layout</h3><p>All have a top bar, welcome, category photos, plan and step cards, artist, flavor cards, three reviews and questions. Colors, shapes and fonts change.</p>${tb(['Template','Fonts'],shared.map(r=>tr(r,['Template','Fonts'])).join(''))}
<p>Five more are hidden and were left out: Diner Poster, The Journal, Bento Box, Storybook and Gallery Wall. None uses these fonts.</p>
<h3>The Fonts</h3><p><b>Rufina</b> for titles: its letters have the small breaks of a stencil, the tool used to make cement tiles. <b>Commissioner</b> for everything you read, 15px or larger. <b>Corinthia</b> for one short handwritten line only.</p>
<h3>For Artists Who Don’t Paint Tiles</h3><p>The tiles are the website’s decoration, not the cakes. In Brand, an artist can switch the pattern to Petals, Dots or plain Blocks. The layout and their photos stay the same.</p><h3>Before It Goes Live</h3><p>This page is a working preview with a sample shop. Building it into the live site means joining it to real orders, photos and reviews, and adding four new parts to Your Website: lead times, delivery distances, allergens and cake care. Templates outside Classic, Editorial and Soft come with Business, which has no Dream line, so that line would only show on a Studio + Orders site.</p></div>`;
}
