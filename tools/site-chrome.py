#!/usr/bin/env python3
"""One menu, header and footer on every marketing page (queue card f2904fd9, Dec 22).

The header (top bar and phone menu) and the footer of every page in PAGES are written from HEAD and FOOT below,
so they can never drift apart again. Change them here, then run:  python3 tools/site-chrome.py
assets/dcb-site.js does the rest at run time (the page you are on, signed-in words, the app menu for artists).
Customer pages (quote, request, portal, review, links, voucher, find-orders, site) and the apps (shop, studio) are never touched.
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['pricing', 'help', 'contact', 'community', 'story', 'beta', 'beta-board', 'account',
         'status', 'privacy', 'terms', 'cake-pricing-calculator', 'cake-deposit-policy', '404', 'coming-soon', 'leave-list', 'sms-consent', 'new-look']

MENU_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'

# The Studio is left out everywhere until the owner relaunches it (Dec 23): put ('/studio', 'Studio') back in NAV, GROUPS and FOOT_LINKS then.
# Top bar on computers: short words only (it must fit from 1020px, with Ask Piper and the bell beside it).
NAV = [('/pricing', 'Pricing'), ('/cake-pricing-calculator', 'Calculator'), ('/help', 'Help')]

# Phone menu: four short groups. data-k holds extra search words so the menu search finds more than the names.
GROUPS = [
    ('Explore', [('/', 'Home', ''), ('/#how-it-works', 'How It Works', 'steps approve'), 
                 ('/demo', 'Demo Website', 'example sample site'), ('/pricing', 'Pricing', 'plans cost price month')]),
    ('Free Tools', [('/cake-pricing-calculator', 'Cake Pricing Calculator', 'price tiered servings'),
                    ('/cake-deposit-policy', 'Cake Deposit Policies', 'deposit refund cancel policy')]),
    ('Community', [('/community', 'Community', 'artists'), ('/story', 'Share Your Story', 'story')]),
    ('Help & Account', [('/help', 'Help', 'questions answers guides payments venmo paypal stripe square cash app'),
                        ('/contact', 'Contact', 'email support message'), ('/beta-board', 'See All Feedback', 'give feedback idea bug board'),
                        ('/find-orders', 'Find a Cake I Ordered', 'customer my order'), ('/account', 'Sign In', 'account log in password')]),
]

FOOT_LINKS = [('/demo', 'Demo Website', ''), ('/pricing', 'Pricing', ' data-hide-in'),
              ('/cake-pricing-calculator', 'Calculator', ''), ('/help', 'Help', ''), ('/help#guides', 'Guides', ''), ('/contact', 'Contact', ''),
              ('/free-trial', 'Start Free Trial', ' data-trial'), ('/status', 'Status', ''), ('/privacy', 'Privacy', ''), ('/terms', 'Terms', '')]
SOCIAL = [('https://www.instagram.com/dreamcakebuilder/', 'Instagram'), ('https://www.facebook.com/Dreamcakebuilder', 'Facebook'),
          ('https://www.tiktok.com/@dreamcakebuilder', 'TikTok')]

APPUI = ('<script>(function(){try{var t=JSON.parse(localStorage.getItem("sb-gcorvodfcxhumesttwvj-auth-token")||"null");'
         'if(t&&t.access_token&&/(?:^|; )(dcb_team(?:_ui)?|dcb_beta_ui)=/.test(document.cookie)){document.documentElement.classList.add("appui");'
         'setTimeout(function(){document.documentElement.classList.remove("appui")},3000)}}catch(e){}})()</script>'
         '<style>html.appui .site-nav:not([data-app="1"]){visibility:hidden}</style>')


# The New Look preview switch (assets/dcb-look.js): does nothing until a device opens /new-look. Last in the head so its styles win.
LOOK = '<script src="/assets/dcb-look.js?v=12"></script>'


# Phone top bar, main buttons and other front-door fixes (Pass 1, Dec 28).
FRONT = '<link rel="stylesheet" href="/assets/dcb-front.css?v=1">'


def here(page, href):
    """aria-current for the page this header sits on (links with a #part never count)."""
    if '#' in href:
        return ''
    path = '/' if page in ('index', 'new-look') else '/' + page
    return ' aria-current="page"' if href == path else ''


def acct(h):
    return ' data-acct' if h == '/account' else ''


def kw(k):
    return f' data-k="{k}"' if k else ''


def head(page):
    nav = '\n'.join(f'   <a href="{h}"{here(page, h)}>{t}</a>' for h, t in NAV)
    panel = '<a class="mpbeta" href="/free-trial" data-trial>★ Start Free Trial</a>' + ''.join(
        f'<div class="mp-sec dcb-ms">{g.replace("&", "&amp;")}</div>' + ''.join(
            f'<a href="{h}"{here(page, h)}{acct(h)}{kw(k)}>{t}</a>' for h, t, k in links)
        for g, links in GROUPS)
    return f'''<header class="site-head" data-mkt>
 <div class="head-in">
  <a class="brand" href="/" aria-label="Dream Cake Builder home"><img src="/lilac/assets/favicon.svg" alt="" data-fallback width="34" height="34"><span class="bt"><span class="bn">Dream <span>Cake</span> Builder</span><small class="tag">See it before you bake it.</small></span></a>
  <nav class="site-nav" aria-label="Main">
{nav}
   <a href="/account" data-acct{here(page, '/account')}>Sign In</a>
   <a class="btn primary sm cta" href="/free-trial" data-trial>★ Start Free Trial</a>
  </nav>
  <details class="menu">
   <summary aria-label="Menu">{MENU_ICON}</summary>
   <div class="menu-panel">{panel}</div>
  </details>
 </div>
</header>'''


def foot():
    links = ''.join(f'<a href="{h}"{x}>{t}</a>' for h, t, x in FOOT_LINKS) + ''.join(
        f'<a href="{h}" target="_blank" rel="noopener">{t}</a>' for h, t in SOCIAL)
    return f'''<footer class="site-foot" data-mkt>
 <div class="foot-in">
  <a class="brand" href="/"><span class="bn">Dream <span>Cake</span> Builder</span></a>
  <span>Made by a cake artist in Mississippi.</span>
  <nav aria-label="Footer">{links}</nav>
  <span class="addr" style="display:block;font-size:.9em;opacity:.85">Dream Cake Builder · 2055 E Brooks Rd, Unit #5100, Memphis, TN 38116</span><span class="end"><a href="mailto:support@dreamcakebuilder.com"><span style="white-space:nowrap">support@dreamcakebuilder.com</span></a> · © <span data-year>2026</span></span>
 </div>
</footer>'''


def main():
    bad = 0
    for page in PAGES:
        f = ROOT / f'{page}.html'
        s = f.read_text(encoding='utf-8')
        s2, nh = re.subn(r'<header class="site-head"[^>]*>.*?</header>', lambda m: head(page), s, count=1, flags=re.S)
        s2, nf = re.subn(r'<footer class="site-foot"[^>]*>.*?</footer>', lambda m: foot(), s2, count=1, flags=re.S)
        if 'appui' not in s2:
            s2 = s2.replace('</head>', APPUI + '\n</head>', 1)
        if 'dcb-look.js' not in s2 and s2.count('</head>') == 1:  # 404.html has one inside a script
            s2 = s2.replace('</head>', LOOK + '\n</head>', 1)
        if page not in ('404', 'coming-soon', 'leave-list', 'sms-consent', 'new-look') and 'dcb-front.css' not in s2:
            s2 = s2.replace('</head>', FRONT + '\n</head>', 1)
        if nh != 1 or nf != 1:
            print(f'{page}.html: header {nh}, footer {nf} (expected 1 each)'); bad += 1
        if s2 != s:
            f.write_text(s2, encoding='utf-8'); print(f'{page}.html updated')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
