#!/usr/bin/env python3
"""Writes assets/<design>/box.js and box.css for the tap-to-enlarge gallery: one source, one private copy per design,
so no design's classes or styles reach another. Change box.js / box.css here and run this."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/../..')

def cap(p):  # the quiet Sample Photo bar under a photo, never on the cake
    return '.%s-capbar{display:block;margin:0;padding:3px 0;font:400 13px/1.4 system-ui,sans-serif;font-style:normal;text-align:center;opacity:.85}' % p

def idea(p, line, ink, radius):
    return ('.{p}-idea{{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 14px;margin:16px auto;padding:10px 14px;max-width:560px;border:1px solid {line};border-radius:{radius};font-size:17px}}'
            '.{p}-idea[hidden]{{display:none}}.{p}-idea p{{margin:0;font-weight:700;min-width:0;overflow-wrap:anywhere}}'
            '.{p}-idea button{{min-height:44px;padding:0 6px;border:0;background:none;color:{ink};font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}}').format(p=p, line=line, ink=ink, radius=radius)

DESIGNS = {
 'atelier': dict(SCOPE='#sa-gallery', P='sa', DATA='DCB_ATELIER', CARD='.sa-gal-card', TITLE='.sa-gal-title', CAT='.sa-gal-cat',
   BG='#fff', INK='#1F1F24', LINE='#D0CADC', BTN='#6d4bb5', BTNINK='#fff', RADIUS='10px', HEAD="'Fraunces',serif", BODY="'DM Sans',system-ui,sans-serif",
   EXTRA=cap('sa') + idea('sa', '#D0CADC', '#553796', '10px') +
     '.sa-body .sa-gal-cat{margin:0;width:100%;font-size:15px;line-height:1.4;color:#55535F}'
     '@media(max-width:700px){.sa-body #sa-gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 8px}'
     '.sa-body #sa-gallery-grid .sa-gal-card{grid-column:auto;padding:0;border:0;box-shadow:none;background:none}'
     '.sa-body #sa-gallery-grid .sa-gal-media{height:auto;aspect-ratio:3/4;padding:0}'
     '.sa-body #sa-gallery-grid .sa-gal-body{padding:6px 2px 0}.sa-body #sa-gallery-grid .sa-gal-title{font-size:17px;line-height:1.25;overflow-wrap:anywhere}}'),
 'confetti': dict(SCOPE='#cp-show, #galleryGrid, #cp-allgrid', P='cp', DATA='DCB_CONFETTI', CARD='.cp-gallery-card,.cp-showcase-card', TITLE='h2,h3', CAT='.cp-cat',
   BG='#FFFDF7', INK='#1F1B24', LINE='rgba(31,27,36,.22)', BTN='var(--cp-primary-deep,#D92B4B)', BTNINK='#fff', RADIUS='999px', HEAD="'Bricolage Grotesque',sans-serif", BODY="'Outfit',system-ui,sans-serif",
   EXTRA=cap('cp') + idea('cp', 'rgba(31,27,36,.22)', '#1F1B24', '14px') +
     '.cp-body .cp-cat{margin:2px 0 0;font-size:15px;font-weight:600;line-height:1.4;color:var(--cp-muted)}'
     '@media(max-width:639px){.cp-body #galleryGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 8px}'
     '.cp-body #galleryGrid .cp-gallery-card{padding:6px 6px 4px!important}'
     '.cp-body #galleryGrid .cp-gallery-card .p-5{padding:6px 2px}.cp-body #galleryGrid h3{font-size:16px;line-height:1.25;overflow-wrap:anywhere}}'),
 'pantry': dict(SCOPE='ul', P='wp', DATA='DCB_PANTRY', CARD='[data-cake]', TITLE='b', CAT='.ed-kind',
   BG='#FAF7F2', INK='#2B211C', LINE='#DDD0BE', BTN='#8F432E', BTNINK='#fff', RADIUS='99px', HEAD="'Young Serif',serif", BODY="'Source Sans 3',system-ui,sans-serif",
   EXTRA=cap('wp') +
     '.ed .ed-noidea{display:block;min-height:44px;margin:4px auto;border:0;background:none;color:var(--deep);font:600 16px/1.3 inherit;text-decoration:underline}'
     '.ed .ed-noidea[hidden]{display:none}'
     '.ed .eda-cakes{grid-template-columns:repeat(2,minmax(0,1fr))}'
     '.ed .eda-cakes button{display:flex;flex-direction:column;align-items:stretch;height:100%;padding:6px 6px 10px}'
     '.ed .eda-cakes .ed-pic{width:auto;height:auto;aspect-ratio:1;margin-bottom:6px}\n\n.ed .eda-cakes b{align-self:flex-start;text-align:left}'),
 'botanical': dict(SCOPE='#bg-portfolio, .bg-masonry, .bg-plates', P='bg', DATA='DCB_BOTANICAL', CARD='.bg-look', TITLE='h3', CAT='.bg-cap p',
   BG='#F8F6EC', INK='#1E3328', LINE='#CBD3BC', BTN='#1E3328', BTNINK='#F8F6EC', RADIUS='14px 2px 14px 2px', HEAD="'Marcellus',serif", BODY="'Karla',system-ui,sans-serif",
   EXTRA=cap('bg') + '.bg-askserv{margin:14px 0}.bg-askserv h3{margin:0 0 8px;font-size:18px}'
     '.bg-body .bg-askserv [data-noidea]{display:inline-flex;align-items:center;min-height:44px}.bg-body .bg-askserv [data-noidea][hidden]{display:none}'
     '.bg-sheet .bg-askserv{padding:0 16px}.bg-body .bg-course ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 12px}'),
 'nocturne': dict(SCOPE='.nb-cards', P='nb', DATA='DCB_NOCTURNE', CARD='.nb-card', TITLE='h3', CAT='.nb-label',
   BG='#1D181C', INK='#FBF8F3', LINE='rgba(201,169,110,.6)', BTN='#C9A96E', BTNINK='#1D181C', RADIUS='2px', HEAD="'Cormorant Garamond',Georgia,serif", BODY="'Manrope',system-ui,sans-serif",
   EXTRA='.nb-body .nb-chosen [data-nb-drop]{display:inline-flex;align-items:center;min-height:44px;margin-left:14px}'),
}
src_js, src_css = open('tools/lightbox/box.js').read(), open('tools/lightbox/box.css').read()
for name, c in DESIGNS.items():
    card_css = ','.join('.%s-body %s' % (c['P'], s) if not s.startswith('[') else '.ed %s' % s for s in c['CARD'].split(','))
    for src, ext in ((src_js, 'js'), (src_css, 'css')):
        out = src.replace('__NAME__', name).replace('__CARDCSS__:focus-visible', ':is(%s):focus-visible' % card_css).replace('__CARDCSS__', card_css)
        for k, v in sorted(c.items(), key=lambda kv: -len(kv[0])):
            out = out.replace('__%s__' % k, v.replace("'", "\\'") if ext == 'js' else v)
        assert '__CARD' not in out and '__P__' not in out, name
        open('assets/%s/box.%s' % (name, ext), 'w').write(out)
    print('built', name)
