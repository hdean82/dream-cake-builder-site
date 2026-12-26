"""Confetti Pop keeps everything it styles under cp- (owner, Dec 26), so nothing can bleed into Dream, Split Atelier (sa-) or the request form."""
import re
CLASSES = 'btn-ribbon-secondary btn-ribbon-sm btn-ribbon confetti-bg confetti-piece date-field-safe faq-body faq-icon faq-item filter-tab flavor-check flavor-dot flavor-tile font-display gallery-card hero-highlight modal-overlay ribbon-eyebrow sample-badge showcase-card showcase-strip skip-link sprinkle-float tag-btn-wrap-soft tag-btn-wrap tier-selected-tag tier-swatch-top tier-swatch toggle-thumb toggle-track wave-divider'.split()
TOKENS = 'accent-soft accent bg cream hairline ink muted pop-soft pop primary-deep primary shadow-primary surface tint'.split()
def cp(text):
    text = re.sub(r'(?<![\w-])(%s)(?![\w-])' % '|'.join(CLASSES), r'cp-\1', text)
    text = re.sub(r'(?<![\w-])--(%s)(?![\w-])' % '|'.join(TOKENS), r'--cp-\1', text)
    text = re.sub(r'(?<![\w-])cf-', 'cp-', text)
    return text.replace('data-cf=', 'data-cp=')
