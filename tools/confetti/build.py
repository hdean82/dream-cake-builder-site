#!/usr/bin/env python3
"""Ports the owner's approved Confetti Pop page (source.html) into assets/confetti/look.html and look.css.
Her page stays the source: change words or layout here, then run this again.
Every class and color name of hers gets cp- on the way (cp.py); look.js already uses those names.
look.css = her <style> block, then extra.css, then the utility classes compiled with tailwindcss 3.4
(set TAILWIND to its path; her file loaded them from a CDN, which the live site does not use)."""
import os, re, subprocess, pathlib, sys
sys.dont_write_bytecode = True
from cp import cp
H = pathlib.Path(__file__).parent; A = H.parent.parent / 'assets' / 'confetti'
s = (H / 'source.html').read_text()
css = re.search(r'<style>(.*?)</style>', s, re.S).group(1)
css = css.replace('body {\n      margin: 0;', 'body.cf-body {\n      margin: 0;').replace('[data-palette="', 'body[data-palette="')
b = s[s.index('<!-- Skip to Content Link -->'):s.index('<!-- ============================================================\n       MATCHING ORDER REQUEST MODAL')]

def sub(pat, new, count=1):
    global b
    b, n = re.subn(pat, lambda m: new, b, count=count, flags=re.S)
    assert n, pat
def between(a, z, new):
    global b
    i = b.index(a); j = b.index(z, i)
    b = b[:i] + new + b[j:]

# comments out; her divider comment was not a real HTML comment and would have shown as words
b = b.replace('/* Wavy Divider into Highlights */', '')
b = re.sub(r'<!--.*?-->\s*', '', b, flags=re.S)
# header
sub(r'>\s*CP\s*</span>', ' id="cf-ini"></span>')
sub(r'>Confetti Pop Bakery</span>', ' data-cf="name"></span>')
sub(r'font-bold uppercase tracking-wider hidden sm:block" style="color: var\(--primary\);">Party &amp; Celebration Cakes', 'font-bold uppercase tracking-wider hidden sm:block" style="color: var(--primary);">Celebration Cakes')
sub(r'<button\s+id="paletteSwitcher"', '<button hidden id="paletteSwitcher"')
# hero
sub(r'<span class="ribbon-eyebrow">🎉 Scratch-Baked Celebration Cakes</span>', '<span class="ribbon-eyebrow" id="cf-eyebrow">🎉 Custom Celebration Cakes</span>')
sub(r'<h1 class="', '<h1 id="cf-h1" class="')
sub(r'(?<=style="color: var\(--muted\);">)\s*Joyful, color-drenched.*?under a minute\.\s*(?=</p>)', 'Custom cakes for birthdays, graduations, baby showers, and milestone moments. Pick your size, flavors, and date in under a minute.')
sub(r'max-w-2xl mx-auto mb-8 font-medium"', 'max-w-2xl mx-auto mb-8 font-medium" id="cf-lead"')
sub(r'>See Our Cakes</a>', ' id="cf-see">See Our Cakes</a>')
between('<div class="showcase-strip"', '</section>', '<div class="showcase-strip" id="cf-show" aria-label="Celebration cake showcase"></div>\n      </div>\n    ')
# highlights: only things that are true for every baker
sub(r'>Baked From Scratch</p>', '>Made to Order</p>')
sub(r'>Real butter &amp; fresh fruit fillings\.</p>', '>Planned for your celebration.</p>')
sub(r'>7 Days\' Notice</p>', ' id="cf-notice">7 Days\' Notice</p>')
sub(r'>Local Delivery</p>', ' id="cf-dtitle">Delivery</p>')
sub(r'>Delivery is quoted separately\.</p>\s*</div>\s*</div>\s*</section>', ' id="cf-dsub">Delivery is quoted separately.</p>\n        </div>\n      </div>\n    </section>')
# builder
between('<div class="mb-6">\n              <p class="text-xs', '<div class="rounded-3xl p-5 sm:p-6 border-2 border-dashed"', '<div id="cf-groups"></div>\n          </div>\n\n          ')
sub(r'id="stickySummaryText" class="text-xs sm:text-sm font-bold truncate">.*?</p>', 'id="stickySummaryText" class="text-xs sm:text-sm font-bold truncate"></p>')
sub(r'font-bold mt-4 pt-3 border-t"', 'font-bold mt-4 pt-3 border-t cf-dlv"')
sub(r'>Mix and match your favorite cake sponge and fillings\.</p>', '>Mix and match, or leave it open.</p>')
sub(r'<p class="text-xs font-medium mt-2" style="color: var\(--muted\);">\s*Shared-kitchen notice:.*?</p>', '<p class="text-xs font-medium mt-2" style="color: var(--muted);">Please tell us about every allergy, including for your guests.</p>')
sub(r'<textarea\s+id="allergyText"', '<textarea maxlength="320" id="allergyText"')
sub(r'>Please ask at least 7 days ahead\.</p>', ' id="cf-ahead">Please ask at least 7 days ahead.</p>')
sub(r'<button type="button" id="continueBtn"(.*?)>\s*Continue to Your Request\s*</button>', '<a id="continueBtn" class="btn-ribbon w-full sm:w-auto text-base sm:text-lg px-10 py-4">Continue to Your Request</a>')
# gallery
sub(r'>\s*Sample photos to spark ideas — ready for your own cakes or Eleven stock photos\.\s*</p>', ' id="cf-gnote"></p>')
sub(r'>Recent Party Cakes</h2>', ' id="cf-gtitle">Recent Party Cakes</h2>')
between('<div class="flex flex-wrap gap-2" role="tablist"', '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="galleryGrid">', '<div class="flex flex-wrap gap-2" role="group" aria-label="Filter party cakes" id="cf-tabs"></div>\n        </div>\n\n        ')
between('<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="galleryGrid">', '</section>', '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="galleryGrid"></div>\n      </div>\n    ')
b = b.replace('text-xs sm:text-sm font-bold truncate', 'text-xs sm:text-sm font-bold')
# about, reviews, questions: only the baker's own
sub(r'<div class="rounded-3xl p-6 sm:p-10 bg-white', '<div id="cf-baker" class="rounded-3xl p-6 sm:p-10 bg-white')
sub(r'>\s*👩‍🍳\s*</div>', ' id="cf-face">👩‍🍳</div>')
sub(r'>Hi, I\'m the Baker Behind Confetti Pop!</h2>', ' id="cf-hi"></h2>')
sub(r'<p class="text-base leading-relaxed font-medium" style="color: var\(--muted\);">.*?</p>', '<div id="cf-story" class="text-base leading-relaxed font-medium space-y-3" style="color: var(--muted);"></div>')
between('<div>\n          <div class="text-center mb-8">', '<div id="faq"', '<div id="cf-reviews">\n          <div class="text-center mb-8">\n            <span class="ribbon-eyebrow mb-3">💬 Kind Words</span>\n            <h2 class="text-3xl sm:text-4xl font-extrabold">Notes From Happy Parties</h2>\n          </div>\n          <div class="grid grid-cols-1 md:grid-cols-2 gap-5" id="cf-revs"></div>\n        </div>\n\n        ')
between('<div class="space-y-3">\n            <div class="faq-item', '</section>', '<div class="space-y-3" id="cf-faq"></div>\n        </div>\n      </div>\n    ')
# footer
sub(r'>Confetti Pop Bakery</p>', ' data-cf="name"></p>')
sub(r'>Custom celebration cakes baked fresh to order\.</p>', '>Custom celebration cakes made to order.</p>')
between('<div class="flex flex-wrap items-center justify-center sm:justify-start gap-5 mt-4 text-sm font-bold">', '<div class="flex flex-col items-center sm:items-end gap-3">', '<div id="cf-links" class="flex flex-wrap items-center justify-center sm:justify-start gap-5 mt-4 text-sm font-bold"></div>\n      </div>\n\n      ')
sub(r'<p class="text-xs opacity-70 font-medium">Sprinkled With Love by Dream Cake Builder</p>', '<p class="text-xs opacity-70 font-medium" id="cf-brand"><a href="https://www.dreamcakebuilder.com" rel="noopener">Sprinkled With Love by Dream Cake Builder</a></p>')
assert 'Confetti Pop' not in b and 'Maya' not in b
A.mkdir(exist_ok=True)
b = cp(b)
(A / 'look.html').write_text(b)

tw = os.environ.get('TAILWIND', 'tailwindcss')
(H / '.in.css').write_text('@tailwind base;\n@tailwind utilities;\n')
util = subprocess.run([tw, '-i', str(H / '.in.css'), '--content', f'{A/"look.html"},{A/"look.js"}', '--minify'], capture_output=True, text=True, check=True).stdout
(H / '.in.css').unlink()
# same order as her page: her styles first, the utility classes after (the CDN added them last)
(A / 'look.css').write_text(cp(css + (H / 'extra.css').read_text()) + util)
print('ok', len(b), len(util))
