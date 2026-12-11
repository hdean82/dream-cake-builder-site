# Piper and Friends drawing kit (built up over the Dec 11, 2026 design session; later defs override earlier ones).
import math
INK="#4b103d"
PAL=dict(
 pink=dict(f="#f9b3cc",e="#ee86ab",t="#f291b3",tie="#8ec5e8"),
 mint=dict(f="#b6ead8",e="#74caae",t="#8fdcc2",tie="#f9a8c9"),
 lav=dict(f="#d9c8f5",e="#b096e3",t="#c3adf0",tie="#ffd166"),
 peach=dict(f="#ffd0b0",e="#f4a06c",t="#fbb78c",tie="#8ec5e8"),
 sky=dict(f="#bfe3fb",e="#7fbdec",t="#9bcff3",tie="#f9a8c9"),
 hot=dict(f="#f77fb0",e="#d92d83",t="#ec5c9b",tie="#ffd166"),
 yellow=dict(f="#ffe69a",e="#eebb3c",t="#f7d267",tie="#f47fb0"),
 berry=dict(f="#ff9fb4",e="#ee6f8c",t="#f7849e",tie="#b6ead8"),
 pearl=dict(f="#fff5fb",e="#e3a9c9",t="#f9b3cc",tie="#c3adf0"),
 coral=dict(f="#ffb9a8",e="#f08a72",t="#f79f8a",tie="#8fdcc2"),
 lilac=dict(f="url(#GRAD)",e="#b096e3",t="#f291b3",tie="#ffd166"))
def face2(cx,cy,mood='happy',s=1,rot=0):
    d=13*s; r=5*s; o=f'<g transform="rotate({rot} {cx} {cy})">'
    def eye(x,kind):
        if kind=='o': return f'<circle cx="{x}" cy="{cy}" r="{r}" fill="{INK}"/><circle cx="{x-1.6*s}" cy="{cy-1.8*s}" r="{1.8*s}" fill="#fff"/><circle cx="{x+1.9*s}" cy="{cy+1.7*s}" r="{.9*s}" fill="#fff"/>'
        if kind=='^': return f'<path d="M{x-5*s} {cy+2*s}q{5*s} {-7*s} {10*s} 0" stroke="{INK}" stroke-width="{2.6*s}" fill="none" stroke-linecap="round"/>'
        if kind=='u': return f'<path d="M{x-5*s} {cy-1*s}q{5*s} {6*s} {10*s} 0" stroke="{INK}" stroke-width="{2.6*s}" fill="none" stroke-linecap="round"/>'
        if kind=='h': return f'<path d="M{x} {cy+5*s}c{-9*s} {-6*s} {-5*s} {-13*s} 0 {-8*s}c{5*s} {-5*s} {9*s} {2*s} 0 {8*s}z" fill="#e0348a"/>'
    kinds={'happy':'oo','open':'oo','joy':'^^','wink':'o^','love':'hh','sleep':'uu','wow':'oo'}[mood]
    o+=eye(cx-d,kinds[0])+eye(cx+d,kinds[1])
    o+=f'<ellipse cx="{cx-21*s}" cy="{cy+8*s}" rx="{5*s}" ry="{3*s}" fill="#ff6f9f" opacity=".5"/><ellipse cx="{cx+21*s}" cy="{cy+8*s}" rx="{5*s}" ry="{3*s}" fill="#ff6f9f" opacity=".5"/>'
    if mood=='wow': o+=f'<ellipse cx="{cx}" cy="{cy+8*s}" rx="{3.4*s}" ry="{4.2*s}" fill="#7a1f4b" stroke="{INK}" stroke-width="{1.2*s}"/>'
    elif mood=='sleep': o+=f'<ellipse cx="{cx}" cy="{cy+8*s}" rx="{2.4*s}" ry="{2*s}" fill="#7a1f4b"/>'
    elif mood in('open','joy','love'): o+=f'<path d="M{cx-5.5*s} {cy+5*s}q{5.5*s} {10*s} {11*s} 0z" fill="#7a1f4b" stroke="{INK}" stroke-width="{1.4*s}" stroke-linejoin="round"/><ellipse cx="{cx}" cy="{cy+9*s}" rx="{2.8*s}" ry="{1.8*s}" fill="#ff8fb3"/>'
    else: o+=f'<path d="M{cx-4.5*s} {cy+5.5*s}q{4.5*s} {5*s} {9*s} 0" stroke="{INK}" stroke-width="{2.2*s}" fill="none" stroke-linecap="round"/>'
    return o+'</g>'
B2="M26 42C26 20 94 20 94 42C94 62 76 80 70 96H50C44 80 26 62 26 42Z"
def bag2(rot=0,pal='pink',mood='happy',tuft=True,behind='',inner='',over='',tipc="#e9eaf0",frot=None,uid='x',tip=''):
    p=PAL[pal]; fr=-rot*0.6 if frot is None else frot
    g=f'<g transform="rotate({rot} 60 58)">'+behind
    g+=(tip or f'<path d="M51 101h18l-3 10-2-3-2 3-2-3-2 3-2-3-2 3z" fill="{tipc}" stroke="#aeb0bf" stroke-width="1.2" stroke-linejoin="round"/>')
    g+=f'<path d="{B2}" fill="{p["f"]}" stroke="{p["e"]}" stroke-width="2.4" stroke-linejoin="round"/>'
    if inner: g+=f'<defs><clipPath id="c{uid}"><path d="{B2}"/></clipPath></defs><g clip-path="url(#c{uid})">{inner}</g>'
    g+='<path d="M35 42Q35 58 47 74" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55" fill="none"/><circle cx="37" cy="33" r="2.6" fill="#fff" opacity=".6"/>'
    g+=f'<rect x="46" y="91" width="28" height="11" rx="5" fill="#cfc2ea" stroke="#a892dc" stroke-width="1.4"/>'
    if tuft: g+=f'<path d="M51 27Q60 23 69 27L67 19Q80 13 75 -1Q66 1 60 10Q54 1 45 -1Q40 13 53 19Z" fill="{p["t"]}" stroke="{p["e"]}" stroke-width="2" stroke-linejoin="round"/><rect x="49" y="16" width="22" height="9" rx="4.5" fill="{p["tie"]}"/>'
    g+=face2(60,52,mood,rot=fr)+over
    return g+'</g>'
def tipxy(rot,ly=112,cx=60,cy=58):
    a=math.radians(rot); d=ly-cy; return (cx-d*math.sin(a), cy+d*math.cos(a))
def dollop(cx,b,s=1,fill="#fff3d9",st="#d9a7bd"):
    return f'<g stroke-width="1.6"><ellipse cx="{cx}" cy="{b}" rx="{15*s}" ry="{5.4*s}" fill="{fill}" stroke="{st}"/><ellipse cx="{cx}" cy="{b-5.6*s}" rx="{11*s}" ry="{4.8*s}" fill="{fill}" stroke="{st}"/><ellipse cx="{cx}" cy="{b-10.6*s}" rx="{7.2*s}" ry="{4*s}" fill="{fill}" stroke="{st}"/><path d="M{cx-5*s} {b-12.4*s}q{5*s} {-4.6*s} {5*s} {-8.4*s}q0 {3.8*s} {5*s} {8.4*s}z" fill="{fill}" stroke="{st}" stroke-linejoin="round"/></g>'
def shadow(cx,y,rx): return f'<ellipse cx="{cx+rx*.42}" cy="{y+1.4}" rx="{rx*.95}" ry="4.6" fill="#4b103d" opacity=".16" filter="url(#soft2)"/>'+f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="4" fill="#000" opacity=".09"/>'
def T(g,tx=0,ty=0,s=1): return f'<g transform="translate({tx} {ty}) scale({s})">{g}</g>'
def spark(x,y,s=1,c="#ffd166"): return f'<path d="M{x} {y-7*s}q{1.2*s} {5.8*s} {7*s} {7*s}q{-5.8*s} {1.2*s} {-7*s} {7*s}q{-1.2*s} {-5.8*s} {-7*s} {-7*s}q{5.8*s} {-1.2*s} {7*s} {-7*s}z" fill="{c}"/>'
def heart(x,y,s=1,c="#e0348a"): return f'<path d="M{x} {y+6*s}c{-11*s} {-7*s} {-6*s} {-16*s} 0 {-9*s}c{6*s} {-7*s} {11*s} {2*s} 0 {9*s}z" fill="{c}"/>'
def confetti(pts): return ''.join(f'<rect x="{x}" y="{y}" width="8" height="3" rx="1.5" fill="{c}" transform="rotate({r} {x+4} {y+1})"/>' for x,y,c,r in pts)

cloud=lambda x,y,s=1: f'<g fill="#fff" stroke="#cfd8ea" stroke-width="1.8"><circle cx="{x}" cy="{y}" r="{11*s}"/><circle cx="{x+13*s}" cy="{y-5*s}" r="{13*s}"/><circle cx="{x+27*s}" cy="{y}" r="{11*s}"/></g><rect x="{x-8*s}" y="{y-2*s}" width="{44*s}" height="{12*s}" rx="{6*s}" fill="#fff"/>'


def _mix(h,k,t):
    h=h.lstrip('#'); k=k.lstrip('#'); a=[int(h[i:i+2],16) for i in(0,2,4)]; b=[int(k[i:i+2],16) for i in(0,2,4)]
    return '#%02x%02x%02x'%tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def defs3d():
    o='<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="soft2" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="3.4"/></filter>'
    o+='<linearGradient id="gmetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9bccb"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".7" stop-color="#d5d8e4"/><stop offset="1" stop-color="#9da1b4"/></linearGradient>'
    o+='<linearGradient id="ggold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b04a"/><stop offset=".35" stop-color="#fff3c4"/><stop offset=".7" stop-color="#f0cf78"/><stop offset="1" stop-color="#c99a2e"/></linearGradient>'
    o+='<linearGradient id="gcoup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3a2e0"/><stop offset=".35" stop-color="#ece5fb"/><stop offset="1" stop-color="#a48fd6"/></linearGradient>'
    o+='<radialGradient id="gcream" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff0d2"/><stop offset="1" stop-color="#f0d3a6"/></radialGradient>'
    for k,p in PAL.items():
        if not p['f'].startswith('#'): continue
        f=p['f']; o+=f'<radialGradient id="gb_{k}" cx=".34" cy=".26" r=".95"><stop offset="0" stop-color="{_mix(f,"#ffffff",.55)}"/><stop offset=".45" stop-color="{f}"/><stop offset="1" stop-color="{_mix(f,p["e"],.75)}"/></radialGradient>'
        o+=f'<linearGradient id="gt_{k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{_mix(p["t"],"#ffffff",.35)}"/><stop offset="1" stop-color="{_mix(p["t"],p["e"],.7)}"/></linearGradient>'
    return o+'</defs>'
def bag2(rot=0,pal='pink',mood='happy',tuft=True,behind='',inner='',over='',tipc="#e9eaf0",frot=None,uid='x',tip=''):
    p=PAL[pal]; fr=-rot*0.6 if frot is None else frot; dk=_mix(p['e'],'#4b103d',.25)
    g=f'<g transform="rotate({rot} 60 58)">'+behind
    tp=tip or '<path d="M51 101h18l-3 10-2-3-2 3-2-3-2 3-2-3-2 3z" fill="url(#gmetal)" stroke="#8f93a8" stroke-width="1.2" stroke-linejoin="round"/>'
    g+=tp
    g+=f'<path d="{B2}" fill="url(#gb_{pal})" stroke="{p["e"]}" stroke-width="2.4" stroke-linejoin="round"/>'
    g+=f'<defs><clipPath id="c3{uid}"><path d="{B2}"/></clipPath></defs><g clip-path="url(#c3{uid})">{inner}<path d="M96 30C100 60 80 86 66 100L96 104Z" fill="{dk}" opacity=".16" filter="url(#soft)"/><ellipse cx="60" cy="98" rx="26" ry="9" fill="{dk}" opacity=".14" filter="url(#soft)"/><ellipse cx="44" cy="38" rx="13" ry="9" fill="#fff" opacity=".5" filter="url(#soft)"/></g>'
    g+='<path d="M35 42Q35 58 47 74" stroke="#fff" stroke-width="4.4" stroke-linecap="round" opacity=".7" fill="none"/><circle cx="37" cy="33" r="2.8" fill="#fff" opacity=".85"/>'
    g+='<ellipse cx="60" cy="93" rx="13" ry="3" fill="#4b103d" opacity=".12"/><rect x="46" y="91" width="28" height="11" rx="5" fill="url(#gcoup)" stroke="#9580cf" stroke-width="1.4"/><rect x="49" y="93" width="10" height="2.6" rx="1.3" fill="#fff" opacity=".8"/>'
    if tuft: g+=f'<path d="M51 27Q60 23 69 27L67 19Q80 13 75 -1Q66 1 60 10Q54 1 45 -1Q40 13 53 19Z" fill="url(#gt_{pal})" stroke="{p["e"]}" stroke-width="2" stroke-linejoin="round"/><path d="M48 6q2 6 7 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55" fill="none"/><rect x="49" y="16" width="22" height="9" rx="4.5" fill="{p["tie"]}" stroke="{_mix(p["tie"],"#4b103d",.25)}" stroke-width="1.2"/><rect x="52" y="17.6" width="9" height="2.2" rx="1.1" fill="#fff" opacity=".7"/>'
    g+=face2(60,52,mood,rot=fr)+over
    return g+'</g>'
def dollop(cx,b,s=1,fill="#fff3d9",st="#d9a7bd"):
    return f'<g stroke-width="1.5" stroke="{st}"><ellipse cx="{cx}" cy="{b}" rx="{15*s}" ry="{5.6*s}" fill="url(#gcream)"/><ellipse cx="{cx}" cy="{b-5.8*s}" rx="{11*s}" ry="{5*s}" fill="url(#gcream)"/><ellipse cx="{cx}" cy="{b-11*s}" rx="{7.2*s}" ry="{4.2*s}" fill="url(#gcream)"/><path d="M{cx-5*s} {b-12.8*s}q{5*s} {-4.6*s} {5*s} {-8.4*s}q0 {3.8*s} {5*s} {8.4*s}z" fill="url(#gcream)" stroke-linejoin="round"/></g>'
def shadow(cx,y,rx): return f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="4.6" fill="#4b103d" opacity=".16" filter="url(#soft2)"/>'

def defs3d():
    o='<defs><filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="soft1" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.1"/></filter><filter id="soft2" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="3.6"/></filter>'
    o+='<linearGradient id="gmetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e93aa"/><stop offset=".28" stop-color="#ffffff"/><stop offset=".55" stop-color="#c3c7d8"/><stop offset=".8" stop-color="#eef0f7"/><stop offset="1" stop-color="#7b8098"/></linearGradient>'
    o+='<linearGradient id="ggold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a22"/><stop offset=".28" stop-color="#fff6cf"/><stop offset=".55" stop-color="#e9c05c"/><stop offset=".8" stop-color="#fbe7a2"/><stop offset="1" stop-color="#a97a18"/></linearGradient>'
    o+='<linearGradient id="gcoup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f79cf"/><stop offset=".3" stop-color="#f4effe"/><stop offset=".6" stop-color="#bfaeea"/><stop offset="1" stop-color="#7e68c2"/></linearGradient>'
    o+='<radialGradient id="gcream" cx=".34" cy=".22" r=".95"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#fff1d6"/><stop offset="1" stop-color="#e2bd8c"/></radialGradient>'
    o+='<radialGradient id="geye" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#7a2a63"/><stop offset="1" stop-color="#2e0826"/></radialGradient>'
    o+='<radialGradient id="grose" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff0f6"/><stop offset=".55" stop-color="#ffb8d2"/><stop offset="1" stop-color="#ea7aa6"/></radialGradient>'
    o+='<radialGradient id="gpearl" cx=".34" cy=".28" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eafaf4"/><stop offset="1" stop-color="#9fdcc6"/></radialGradient>'
    for k,p in PAL.items():
        if not p['f'].startswith('#'): continue
        f=p['f']; d1=_mix(f,p['e'],.85); d2=_mix(p['e'],'#4b103d',.22)
        o+=f'<radialGradient id="gb_{k}" cx=".33" cy=".24" r="1"><stop offset="0" stop-color="{_mix(f,"#ffffff",.8)}"/><stop offset=".3" stop-color="{_mix(f,"#ffffff",.25)}"/><stop offset=".62" stop-color="{f}"/><stop offset=".88" stop-color="{d1}"/><stop offset="1" stop-color="{d2}"/></radialGradient>'
        o+=f'<linearGradient id="gt_{k}" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="{_mix(p["t"],"#ffffff",.6)}"/><stop offset=".5" stop-color="{p["t"]}"/><stop offset="1" stop-color="{d2}"/></linearGradient>'
        t=p['tie']; o+=f'<linearGradient id="gtie_{k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{_mix(t,"#ffffff",.6)}"/><stop offset=".55" stop-color="{t}"/><stop offset="1" stop-color="{_mix(t,"#4b103d",.35)}"/></linearGradient>'
    return o+'</defs>'
def face2(cx,cy,mood='happy',s=1,rot=0):
    d=13*s; r=5.4*s; o=f'<g transform="rotate({rot} {cx} {cy})">'
    o+=f'<ellipse cx="{cx-21*s}" cy="{cy+8.5*s}" rx="{6*s}" ry="{3.6*s}" fill="#ff5c93" opacity=".55" filter="url(#soft1)"/><ellipse cx="{cx+21*s}" cy="{cy+8.5*s}" rx="{6*s}" ry="{3.6*s}" fill="#ff5c93" opacity=".55" filter="url(#soft1)"/>'
    def eye(x,kind):
        if kind=='o': return f'<ellipse cx="{x}" cy="{cy+1.2*s}" rx="{r}" ry="{r*.5}" fill="#4b103d" opacity=".18" filter="url(#soft1)"/><circle cx="{x}" cy="{cy}" r="{r}" fill="url(#geye)"/><circle cx="{x-1.7*s}" cy="{cy-2*s}" r="{2.1*s}" fill="#fff"/><circle cx="{x+2*s}" cy="{cy+1.9*s}" r="{1*s}" fill="#fff" opacity=".9"/><path d="M{x-3.2*s} {cy+3.4*s}q{3.2*s} {1.6*s} {6.4*s} 0" stroke="#c98ab8" stroke-width="{.9*s}" fill="none" stroke-linecap="round" opacity=".7"/>'
        if kind=='^': return f'<path d="M{x-5*s} {cy+2*s}q{5*s} {-7*s} {10*s} 0" stroke="{INK}" stroke-width="{2.8*s}" fill="none" stroke-linecap="round"/>'
        if kind=='u': return f'<path d="M{x-5*s} {cy-1*s}q{5*s} {6*s} {10*s} 0" stroke="{INK}" stroke-width="{2.8*s}" fill="none" stroke-linecap="round"/>'
        if kind=='h': return f'<path d="M{x} {cy+5*s}c{-9*s} {-6*s} {-5*s} {-13*s} 0 {-8*s}c{5*s} {-5*s} {9*s} {2*s} 0 {8*s}z" fill="#e0348a"/>'
    kinds={'happy':'oo','open':'oo','joy':'^^','wink':'o^','love':'hh','sleep':'uu','wow':'oo'}[mood]
    o+=eye(cx-d,kinds[0])+eye(cx+d,kinds[1])
    if mood in('open','joy','love'): o+=f'<path d="M{cx-5.5*s} {cy+5*s}q{5.5*s} {10*s} {11*s} 0z" fill="#6a1740" stroke="{INK}" stroke-width="{1.4*s}" stroke-linejoin="round"/><ellipse cx="{cx}" cy="{cy+9.2*s}" rx="{2.9*s}" ry="{1.9*s}" fill="#ff8fb3"/>'
    else: o+=f'<path d="M{cx-4.5*s} {cy+5.5*s}q{4.5*s} {5*s} {9*s} 0" stroke="{INK}" stroke-width="{2.3*s}" fill="none" stroke-linecap="round"/>'
    return o+'</g>'
def bag2(rot=0,pal='pink',mood='happy',tuft=True,behind='',inner='',over='',tipc="#e9eaf0",frot=None,uid='x',tip=''):
    p=PAL[pal]; fr=-rot*0.6 if frot is None else frot; dk=_mix(p['e'],'#4b103d',.4); ed=_mix(p['e'],'#4b103d',.12)
    g=f'<g transform="rotate({rot} 60 58)">'+behind
    g+=(tip or '<path d="M51 101h18l-3 10-2-3-2 3-2-3-2 3-2-3-2 3z" fill="url(#gmetal)" stroke="#7b8098" stroke-width="1.1" stroke-linejoin="round"/>')
    g+=f'<path d="{B2}" fill="url(#gb_{pal})" stroke="{ed}" stroke-width="1.6" stroke-linejoin="round"/>'
    g+=f'<defs><clipPath id="c4{uid}"><path d="{B2}"/></clipPath></defs><g clip-path="url(#c4{uid})">{inner}'
    g+=f'<path d="M100 26C104 62 82 90 64 104L100 108Z" fill="{dk}" opacity=".3" filter="url(#soft)"/><ellipse cx="60" cy="100" rx="30" ry="12" fill="{dk}" opacity=".3" filter="url(#soft)"/>'
    g+=f'<path d="M90 40C92 54 82 70 74 82" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".45" filter="url(#soft1)"/>'
    g+='<ellipse cx="45" cy="38" rx="17" ry="12" fill="#fff" opacity=".6" filter="url(#soft)"/></g>'
    g+='<path d="M34 44Q33 60 46 77" stroke="#fff" stroke-width="5.4" stroke-linecap="round" opacity=".85" fill="none"/><ellipse cx="38" cy="33" rx="3.6" ry="3" fill="#fff" opacity=".95"/>'
    g+=f'<ellipse cx="60" cy="92.5" rx="14" ry="3.4" fill="#4b103d" opacity=".28" filter="url(#soft1)"/><rect x="46" y="91" width="28" height="11.5" rx="5.2" fill="url(#gcoup)" stroke="#7e68c2" stroke-width="1.2"/><rect x="48" y="99.4" width="24" height="2.4" rx="1.2" fill="#4b103d" opacity=".14"/>'
    if tuft: g+=f'<ellipse cx="60" cy="27" rx="13" ry="3.6" fill="{dk}" opacity=".35" filter="url(#soft1)"/><path d="M51 27Q60 23 69 27L67 19Q80 13 75 -1Q66 1 60 10Q54 1 45 -1Q40 13 53 19Z" fill="url(#gt_{pal})" stroke="{ed}" stroke-width="1.5" stroke-linejoin="round"/><path d="M48 5q1 7 7 10" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".7" fill="none"/><path d="M60 11v8" stroke="{dk}" stroke-width="1.6" stroke-linecap="round" opacity=".35"/><rect x="49" y="16" width="22" height="9.4" rx="4.7" fill="url(#gtie_{pal})" stroke="{_mix(p["tie"],"#4b103d",.35)}" stroke-width="1.1"/><rect x="52" y="17.4" width="10" height="2.3" rx="1.15" fill="#fff" opacity=".85"/>'
    g+=face2(60,52,mood,rot=fr)+over
    return g+'</g>'
def dollop(cx,b,s=1,fill="#fff3d9",st="#cfa07a"):
    L=[(b,15,5.8),(b-6*s,11,5.2),(b-11.4*s,7.3,4.4)]
    o=f'<g stroke="{st}" stroke-width="1.1">'
    for k,(y,rx,ry) in enumerate(L):
        o+=f'<ellipse cx="{cx}" cy="{y}" rx="{rx*s}" ry="{ry*s}" fill="url(#gcream)"/>'
        if k<2: o+=f'<ellipse cx="{cx+1*s}" cy="{y-3.2*s}" rx="{(rx-3.2)*s}" ry="{2.4*s}" fill="#8a5a2b" opacity=".22" stroke="none" filter="url(#soft1)"/>'
    o+=f'<path d="M{cx-5*s} {b-13.2*s}q{5*s} {-4.8*s} {5*s} {-8.8*s}q0 {4*s} {5*s} {8.8*s}z" fill="url(#gcream)" stroke-linejoin="round"/></g><path d="M{cx-10*s} {b-1*s}q{-2*s} {-2*s} 0 {-3.4*s}" stroke="#fff" stroke-width="{1.8*s}" fill="none" stroke-linecap="round" opacity=".9"/>'
    return o
def shadow(cx,y,rx): return f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="5.4" fill="#4b103d" opacity=".2" filter="url(#soft2)"/><ellipse cx="{cx}" cy="{y}" rx="{rx*.5}" ry="2.6" fill="#4b103d" opacity=".22" filter="url(#soft)"/>'

_defs_old=defs3d
def defs3d():
    o=_defs_old()[:-7]
    o+='<radialGradient id="gdot" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cdeee2"/></radialGradient>'
    o+='<radialGradient id="gpearl2" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e2f8f0"/><stop offset=".8" stop-color="#9adbc4"/><stop offset="1" stop-color="#58ad92"/></radialGradient>'
    o+='<radialGradient id="grose2" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#ffd3e4"/><stop offset=".6" stop-color="#f58bb4"/><stop offset="1" stop-color="#cf4f88"/></radialGradient>'
    o+='<linearGradient id="gleaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f3e3"/><stop offset=".5" stop-color="#84d6b8"/><stop offset="1" stop-color="#4fae8d"/></linearGradient>'
    o+='<linearGradient id="gink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6fb0"/><stop offset=".5" stop-color="#e0348a"/><stop offset="1" stop-color="#a81763"/></linearGradient>'
    o+='<radialGradient id="giris" cx=".5" cy=".85" r=".7"><stop offset="0" stop-color="#ff8fd0"/><stop offset=".6" stop-color="#b0489c" stop-opacity=".8"/><stop offset="1" stop-color="#7a2a63" stop-opacity="0"/></radialGradient>'
    o+='<radialGradient id="gfloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9f2"/><stop offset="1" stop-color="#ffe9f2" stop-opacity="0"/></radialGradient>'
    for k,p in PAL.items():
        if not p['f'].startswith('#'): continue
        f=p['f']; e=p['e']
        o+=f'<radialGradient id="gB_{k}" cx=".32" cy=".24" r="1.05"><stop offset="0" stop-color="{_mix(f,"#ffffff",.9)}"/><stop offset=".22" stop-color="{_mix(f,"#ffffff",.4)}"/><stop offset=".5" stop-color="{f}"/><stop offset=".74" stop-color="{_mix(f,e,.9)}"/><stop offset=".92" stop-color="{_mix(e,"#4b103d",.34)}"/><stop offset="1" stop-color="{_mix(e,"#4b103d",.5)}"/></radialGradient>'
    o+='<filter id="soft3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>'
    return o+'</defs>'
def face2(cx,cy,mood='happy',s=1,rot=0,brows=True):
    d=13*s; r=5.6*s; o=f'<g transform="rotate({rot} {cx} {cy})">'
    for sg in(-1,1):
        x=cx+sg*21*s
        o+=f'<ellipse cx="{x}" cy="{cy+8.5*s}" rx="{6.6*s}" ry="{4*s}" fill="#ff5c93" opacity=".5" filter="url(#soft1)"/><ellipse cx="{x}" cy="{cy+8.7*s}" rx="{4.2*s}" ry="{2.4*s}" fill="#ff4f8c" opacity=".35"/><ellipse cx="{x-1.6*s}" cy="{cy+7.4*s}" rx="{1.5*s}" ry="{.8*s}" fill="#fff" opacity=".85"/>'
    def eye(x,kind,sg):
        b=f'<path d="M{x-3.6*s} {cy-r-3*s}q{3.6*s} {-2.2*s} {7.2*s} 0" stroke="{INK}" stroke-width="{1.3*s}" fill="none" stroke-linecap="round" opacity=".5"/>' if brows else ''
        if kind=='o': return b+f'<ellipse cx="{x}" cy="{cy+1.6*s}" rx="{r*1.1}" ry="{r*.6}" fill="#4b103d" opacity=".22" filter="url(#soft1)"/><circle cx="{x}" cy="{cy}" r="{r}" fill="url(#geye)"/><circle cx="{x}" cy="{cy}" r="{r*.86}" fill="url(#giris)"/><path d="M{x+sg*r*.72} {cy-r*.72}l{sg*2.3*s} {-2*s}M{x+sg*r*.98} {cy-r*.2}l{sg*2.7*s} {-.9*s}" stroke="{INK}" stroke-width="{1.3*s}" stroke-linecap="round"/><circle cx="{x-1.8*s}" cy="{cy-2.1*s}" r="{2.2*s}" fill="#fff"/><circle cx="{x+2.1*s}" cy="{cy+2*s}" r="{1.05*s}" fill="#fff" opacity=".95"/><circle cx="{x+2.6*s}" cy="{cy-2.6*s}" r="{.6*s}" fill="#fff" opacity=".8"/>'
        if kind=='^': return b+f'<path d="M{x-5*s} {cy+2*s}q{5*s} {-7*s} {10*s} 0" stroke="{INK}" stroke-width="{2.9*s}" fill="none" stroke-linecap="round"/><path d="M{x+sg*4.6*s} {cy+.6*s}l{sg*2.4*s} {-1.6*s}" stroke="{INK}" stroke-width="{1.3*s}" stroke-linecap="round"/>'
    kinds={'happy':'oo','open':'oo','joy':'^^','wink':'o^'}[mood]
    o+=eye(cx-d,kinds[0],-1)+eye(cx+d,kinds[1],1)
    if mood in('open','joy'): o+=f'<path d="M{cx-6*s} {cy+5*s}q{6*s} {10.6*s} {12*s} 0z" fill="#6a1740" stroke="{INK}" stroke-width="{1.4*s}" stroke-linejoin="round"/><path d="M{cx-3.6*s} {cy+5.5*s}h{7.2*s}q{-3.6*s} {2.6*s} {-7.2*s} 0z" fill="#fff"/><ellipse cx="{cx}" cy="{cy+9.4*s}" rx="{3*s}" ry="{1.9*s}" fill="#ff8fb3"/><ellipse cx="{cx-.8*s}" cy="{cy+8.9*s}" rx="{1*s}" ry=".5" fill="#fff" opacity=".7"/>'
    else: o+=f'<path d="M{cx-4.8*s} {cy+5.5*s}q{4.8*s} {5.4*s} {9.6*s} 0" stroke="{INK}" stroke-width="{2.3*s}" fill="none" stroke-linecap="round"/><path d="M{cx-6.2*s} {cy+4.6*s}q{.4*s} {1.4*s} {1.6*s} {1.2*s}M{cx+6.2*s} {cy+4.6*s}q{-.4*s} {1.4*s} {-1.6*s} {1.2*s}" stroke="{INK}" stroke-width="{1.2*s}" fill="none" stroke-linecap="round" opacity=".6"/>'
    return o+'</g>'
def mk(d,fill,st,extra=''): return f'<path d="{d}" fill="{fill}" stroke="{st}" stroke-width="1" stroke-linejoin="round"/>'+extra
_band='<path d="M52.6 105.6Q60 109 67.4 105.6" stroke="#4b103d" stroke-width=".8" fill="none" opacity=".35"/><path d="M55 104.6l1.9 6" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>'
TIP=dict(
 star=mk("M50 101.5Q60 106 70 101.5L67 113l-2.3-3.2-2.3 3.2-2.4-3.2-2.4 3.2-2.3-3.2-2.3 3.2z","url(#gmetal)","#7b8098",'<path d="M55.4 105.4v4.3M60 106v3.8M64.6 105.4v4.3" stroke="#5d627a" stroke-width=".8" opacity=".6"/><path d="M57.7 105.8v6M62.3 105.8v6" stroke="#fff" stroke-width=".7" opacity=".8"/>'+_band),
 round=mk("M51 101.5Q60 106 69 101.5L64.6 113Q60 115.4 55.4 113Z","url(#gmetal)","#7b8098",'<path d="M54.4 110Q60 112.6 65.6 110" stroke="#4b103d" stroke-width=".7" fill="none" opacity=".3"/>'+_band),
 petal=mk("M51 101.5Q60 106 69 101.5L67.4 116L56.6 110.4Z","url(#ggold)","#a97a18",'<path d="M66.4 108l-.6 6" stroke="#8a6210" stroke-width=".8" opacity=".5"/>'+_band),
 write=mk("M53 101.5Q60 105.6 67 101.5L61.7 119.4Q60 120.6 58.3 119.4Z","url(#gmetal)","#7b8098",'<path d="M55.6 110.4Q60 112.4 64.4 110.4M57 115Q60 116.4 63 115" stroke="#4b103d" stroke-width=".7" fill="none" opacity=".3"/>'+_band))

def topshape(style,pal,ed,dk):
    ed2=_mix(ed,"#4b103d",.2); f=f'fill="url(#gt_{pal})" stroke="{ed2}" stroke-width="1.4" stroke-linejoin="round"'
    L=lambda d,w=1.1,o=.4: f'<path d="{d}" stroke="{dk}" stroke-width="{w}" fill="none" stroke-linecap="round" opacity="{o}"/>'
    Wt=lambda d,w=1.6,o=.75: f'<path d="{d}" stroke="#fff" stroke-width="{w}" fill="none" stroke-linecap="round" opacity="{o}"/>'
    neck=f'<path d="M51 27Q60 23 69 27L66.6 17H53.4Z" {f}/>'
    if style=='fan':
        return neck+f'<path d="M53.4 19Q45 12 40 1.6Q45 4.6 48.6 1.2Q52.6 5 56.4 -.6Q60 4.4 63.6 -.6Q67.4 5 71.4 1.2Q75 4.6 80 1.6Q75 12 66.6 19Z" {f}/>'+L("M55.4 18Q50 11 48.6 3.4M58 18Q56.6 10 56.4 2M62 18Q63.4 10 63.6 2M64.6 18Q70 11 71.4 3.4")+Wt("M44.6 5.6Q47 11 51.6 15.6",2.2)+Wt("M59.8 4.6v9",1.2,.6)+Wt("M74 6Q72.6 10 70 13.4",1.2,.5)
    if style=='twist':
        return neck+f'<path d="M53.4 19Q49 9 55 1Q61 -7.6 73.6 -8.6Q67.6 -3.6 66.4 3.4Q65.4 11 66.6 19Z" {f}/>'+L("M53 13.6Q59 12.6 65.6 9.6M53.6 7.6Q59.6 6.6 66.6 2M57 .6Q62 -.4 69 -5.4")+Wt("M54.6 15Q52.6 9 56.6 3",2)+Wt("M60 -2.6Q63 -5.6 67.6 -6.8",1.3,.7)
    if style=='tuft':
        return neck+f'<path d="M53.4 19Q48 14 45.6 7.6Q49.6 9 52 5.6Q56 9 60 4.6Q64 9 68 5.6Q70.4 9 74.4 7.6Q72 14 66.6 19Z" {f}/>'+L("M56 18Q53 13 52 7.6M60 18V7M64 18Q67 13 68 7.6")+Wt("M48.6 10Q50 13.6 53 16.4",2)
    if style=='fold':
        return neck+f'<path d="M53.4 19Q50 11 53 4Q57 -3 66 -2.6L78 6Q82 10 78.6 14.6Q72 15.6 66.6 19Z" {f}/>'+f'<path d="M66 -2.6Q70 4 78.6 14.6" stroke="{dk}" stroke-width="1.2" fill="none" opacity=".45"/>'+L("M56 17Q54.6 10 57.6 4M61 17.6Q60.6 9 63 3")+Wt("M54.6 13Q54 8 56.6 4",2)+Wt("M72 5.6l4.6 5.4",1.3,.7)
def bag2(rot=0,pal='pink',mood='happy',tuft=True,behind='',inner='',over='',tipc="#e9eaf0",frot=None,uid='x',tip='',brows=True,tails=False,top='fan'):
    p=PAL[pal]; fr=-rot*0.6 if frot is None else frot; dk=_mix(p['e'],'#4b103d',.4); ed=_mix(p['e'],'#4b103d',.14); lt=_mix(p['f'],'#ffffff',.75)
    tie=p['tie']; tdk=_mix(tie,'#4b103d',.38)
    g=f'<g transform="rotate({rot} 60 58)">'+behind+(tip or TIP['star'])
    g+=f'<path d="{B2}" fill="url(#gB_{pal})" stroke="{_mix(ed,"#4b103d",.2)}" stroke-width="1.5" stroke-linejoin="round"/>'
    g+=f'<defs><clipPath id="c5{uid}"><path d="{B2}"/></clipPath></defs><g clip-path="url(#c5{uid})">'
    g+=f'<path d="{B2}" fill="none" stroke="{dk}" stroke-width="12" opacity=".42" filter="url(#soft)"/>'
    g+=f'<path d="M101 24C106 62 84 90 64 105L102 110Z" fill="{dk}" opacity=".5" filter="url(#soft)"/><ellipse cx="62" cy="76" rx="17" ry="10" fill="{lt}" opacity=".5" filter="url(#soft3)"/><ellipse cx="60" cy="101" rx="30" ry="12" fill="{dk}" opacity=".48" filter="url(#soft)"/><ellipse cx="60" cy="24" rx="20" ry="7" fill="{dk}" opacity=".3" filter="url(#soft)"/>'
    g+=inner
    # gathered pleats from the neck, squeeze creases near the coupler
    for d1,d2 in(("M51 27Q41 33 36 45","M52.4 27.6Q43 34 38.4 45"),("M57 27Q54 33 53.4 39","M58.4 27Q55.6 33 55 39"),("M63 27Q66 33 66.6 39","M64.4 27Q67.6 33 68.2 39"),("M69 27Q79 33 84 45","M70.4 26.6Q81 32.4 86 44.4")):
        g+=f'<path d="{d1}" stroke="{dk}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".3"/><path d="{d2}" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".55"/>'
    g+=f'<path d="M52 87q8 3.6 16 0" stroke="{dk}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".28"/><path d="M52.4 88.2q7.6 3.2 15.2 0" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".45"/>'
    g+=f'<path d="M91 39C93 54 83 71 75 83" stroke="{lt}" stroke-width="4.4" fill="none" stroke-linecap="round" opacity=".7" filter="url(#soft1)"/><path d="M92.2 41C93 55 84 70 76.6 81" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".85"/>'
    g+='<ellipse cx="46" cy="38" rx="20" ry="13" fill="#fff" opacity=".7" filter="url(#soft)"/></g>'
    g+='<path d="M31.4 45Q30.4 58 39.4 71" stroke="#fff" stroke-width="3.6" stroke-linecap="round" opacity=".88" fill="none"/><path d="M41.6 73.6Q43.4 76 45.6 78" stroke="#fff" stroke-width="4.4" stroke-linecap="round" opacity=".9" fill="none"/><path d="M47.4 79.4l2.2 3" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".8"/><ellipse cx="37.6" cy="34.6" rx="3.8" ry="3.1" fill="#fff" opacity=".95"/><circle cx="81" cy="37" r="1.1" fill="#fff" opacity=".9"/><circle cx="85.4" cy="43" r=".7" fill="#fff" opacity=".8"/>'
    # coupler as a little threaded cylinder
    g+=f'<ellipse cx="60" cy="93" rx="15" ry="4" fill="#4b103d" opacity=".3" filter="url(#soft1)"/><path d="M45 91.4Q60 97.6 75 91.4L74.4 100.4Q60 106.8 45.6 100.4Z" fill="url(#gcoup)" stroke="#6f59b6" stroke-width="1.1" stroke-linejoin="round"/><path d="M46.2 92.8Q60 98.8 73.8 92.8" stroke="#fff" stroke-width="1.2" fill="none" opacity=".85"/><path d="M45.4 95.6Q60 101.8 74.6 95.6M45.6 98.2Q60 104.4 74.4 98.2" stroke="#5a469e" stroke-width=".8" fill="none" opacity=".55"/><path d="M51.6 95.6l.5 6.6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M69 96.4l-.3 5.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>'
    if tuft:
        g+=f'<ellipse cx="60" cy="27.4" rx="13.5" ry="3.8" fill="{dk}" opacity=".4" filter="url(#soft1)"/>'
        g+=topshape(top,pal,ed,dk)
        if tails: g+=f'<path d="M66 23.6q7.4 4.6 6.6 13.4l-3.2-2.2-2.6 3q1.4-7-3.8-12.4z" fill="url(#gtie_{pal})" stroke="{tdk}" stroke-width="1" stroke-linejoin="round"/><path d="M55 24q-5.4 3.6-5.6 10l2.8-1.6 2 2.8q-.4-5.6 3.2-9.6z" fill="url(#gtie_{pal})" stroke="{tdk}" stroke-width="1" stroke-linejoin="round"/><path d="M67.6 26.6q3.4 3 3.6 7" stroke="#fff" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/>'
        g+=f'<path d="M48.6 16.4Q60 13 71.4 16.4L71 24.6Q60 28.6 49 24.6Z" fill="url(#gtie_{pal})" stroke="{tdk}" stroke-width="1.1" stroke-linejoin="round"/><path d="M51 17.8Q56 16.2 61 16.2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/><path d="M50 22.6Q60 26.4 70 22.6" stroke="{tdk}" stroke-width=".8" fill="none" opacity=".45"/>'
    g+=face2(60,52,mood,rot=fr,brows=brows)+over
    return g+'</g>'
def knot(pal): 
    t=PAL[pal]['tie']; return f'<ellipse cx="60" cy="20.8" rx="4.6" ry="5.4" fill="url(#gtie_{pal})" stroke="{_mix(t,"#4b103d",.38)}" stroke-width="1"/><ellipse cx="58.6" cy="18.8" rx="1.5" ry="1.9" fill="#fff" opacity=".85"/>'
hearttie='<path d="M60 27.4c-8-5.2-4.8-12.6 0-7.6c4.8-5 8 2.4 0 7.6z" fill="url(#ggold)" stroke="#a97a18" stroke-width=".9" stroke-linejoin="round"/><path d="M56.6 19.6q-1.6 1.4-.6 3.4" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".95"/>'
rosebud='<path d="M53 22q-8-1-8.6 5.4q7.6 1.6 8.6-5.4zM67 22q8-1 8.6 5.4q-7.6 1.6-8.6-5.4z" fill="url(#gleaf)" stroke="#3f9a7b" stroke-width=".8"/><path d="M52 23q-4 1-6.4 3.8M68 23q4 1 6.4 3.8" stroke="#3f9a7b" stroke-width=".7" fill="none" opacity=".7"/><ellipse cx="60" cy="24.6" rx="7" ry="2.2" fill="#4b103d" opacity=".25" filter="url(#soft1)"/><circle cx="60" cy="19.6" r="7.4" fill="url(#grose2)" stroke="#b93a76" stroke-width="1"/><path d="M54.6 17.6q5.4-6 10.8 0M55 21.6q5 5 10 0" stroke="#b93a76" stroke-width=".9" fill="none" opacity=".7"/><path d="M57 19.6q3-4.4 6 0q-3 3.4-5 .4" stroke="#a02c66" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M55 16.4q1.6-2 4-2.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"/>'
dots=''.join(f'<circle cx="{x+.9}" cy="{y+1.2}" r="4" fill="#2f7f68" opacity=".35" filter="url(#soft1)"/><circle cx="{x}" cy="{y}" r="3.7" fill="url(#gdot)"/><circle cx="{x-1.1}" cy="{y-1.2}" r="1.1" fill="#fff"/>' for x,y in [(38,36),(57,31),(78,34),(43,67),(82,62),(60,78),(33,52),(89,47),(70,72)])
def glasses(fr): return f'<g transform="rotate({fr} 60 52)"><g fill="#fff" fill-opacity=".28"><circle cx="47" cy="52" r="10"/><circle cx="73" cy="52" r="10"/></g><g fill="none" stroke="#3a0c30" stroke-width="2.6"><circle cx="47" cy="52" r="10"/><circle cx="73" cy="52" r="10"/><path d="M56.6 50q3.4-2.6 6.8 0" stroke-linecap="round"/><path d="M37 50.6l-4.4-2M83 50.6l4.4-2" stroke-linecap="round"/></g><g fill="none" stroke="#b56aa2" stroke-width=".9" opacity=".9"><path d="M39.4 46.4a9 9 0 0 1 9.6-3.4"/><path d="M65.4 46.4a9 9 0 0 1 9.6-3.4"/></g><path d="M41.4 55.4l5-9M44.6 57.6l3-5.4M67.4 55.4l5-9M70.6 57.6l3-5.4" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".75"/></g>'
SPR=["#ff6fa5","#7cc8f0","#ffd166","#8fdcc2","#b79cf0"]
def sprinkles(pts,s=1): return ''.join(f'<g transform="rotate({r} {x} {y})"><rect x="{x-3.2*s}" y="{y-1.2*s}" width="{6.4*s}" height="{2.4*s}" rx="{1.2*s}" fill="{SPR[k%5]}" stroke="#4b103d" stroke-opacity=".18" stroke-width=".5"/><rect x="{x-2*s}" y="{y-.8*s}" width="{2.6*s}" height="{.7*s}" rx=".35" fill="#fff" opacity=".8"/></g>' for k,(x,y,r) in enumerate(pts))
def dollop(cx,b,s=1,fill="",st="#c79768"):
    L=[(b,16.5,6.4,8),(b-6.8*s,12.4,5.6,6),(b-12.8*s,8.4,4.8,4)]
    o=f'<ellipse cx="{cx}" cy="{b+4.6*s}" rx="{17*s}" ry="{3.4*s}" fill="#4b103d" opacity=".22" filter="url(#soft1)"/><g stroke="{st}" stroke-width="1.1">'
    for k,(y,rx,ry,n) in enumerate(L):
        o+=f'<ellipse cx="{cx}" cy="{y}" rx="{rx*s}" ry="{ry*s}" fill="url(#gcream)"/>'
        for q in range(n):
            t=(q+.5)/n*2-1; x=cx+rx*s*t*.9; h=ry*s*math.sqrt(1-t*t*.8)*.78
            o+=f'<path d="M{x+1.2*s:.1f} {y-h:.1f}q{-2.6*s:.1f} {h:.1f} {-.4*s:.1f} {2*h:.1f}" stroke="#b9814a" stroke-width="{.9*s}" fill="none" opacity=".5" stroke-linecap="round"/><path d="M{x+2.4*s:.1f} {y-h*.8:.1f}q{-2.4*s:.1f} {h*.8:.1f} {-.4*s:.1f} {1.5*h:.1f}" stroke="#fff" stroke-width="{.9*s}" fill="none" opacity=".85" stroke-linecap="round"/>'
        if k<2: o+=f'<ellipse cx="{cx+1*s}" cy="{y-3.6*s}" rx="{(rx-3.4)*s}" ry="{2.6*s}" fill="#8a5a2b" opacity=".3" stroke="none" filter="url(#soft1)"/>'
    o+=f'<path d="M{cx-5.6*s} {b-14.8*s}q{5*s} {-4.8*s} {6.2*s} {-10*s}q{1.6*s} {5*s} {5*s} {10*s}q{-5.6*s} {2.6*s} {-11.2*s} 0z" fill="url(#gcream)" stroke-linejoin="round"/></g><path d="M{cx-.8*s} {b-17*s}q{1.6*s} {-2.6*s} {1.6*s} {-5*s}" stroke="#fff" stroke-width="{1.3*s}" fill="none" stroke-linecap="round" opacity=".9"/>'
    return o+sprinkles([(cx-9*s,b-1.4*s,-28),(cx+8.4*s,b+.6*s,34),(cx-4.4*s,b-8*s,18),(cx+5.6*s,b-7*s,-40),(cx+1*s,b-13.6*s,62)],.62*s)
def shadow(cx,y,rx): return f'<ellipse cx="{cx}" cy="{y+1}" rx="{rx*1.25}" ry="9" fill="url(#gfloor)"/><ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="5.6" fill="#4b103d" opacity=".3" filter="url(#soft2)"/><ellipse cx="{cx}" cy="{y}" rx="{rx*.5}" ry="2.8" fill="#4b103d" opacity=".36" filter="url(#soft)"/>'
def pearls(x,y,n=5,s=1):
    o=''
    for i in range(n):
        px=x+i*14*s; r=6.4*s
        o+=f'<ellipse cx="{px+1*s:.1f}" cy="{y+r*.95}" rx="{r*1.05}" ry="{r*.36}" fill="#1f5a49" opacity=".35" filter="url(#soft1)"/><circle cx="{px:.1f}" cy="{y}" r="{r}" fill="url(#gpearl2)" stroke="#4fa489" stroke-width="1"/><path d="M{px+r*.2:.1f} {y+r*.72}a{r*.74} {r*.74} 0 0 0 {r*.5:.1f} {-r*.62:.1f}" stroke="#fff" stroke-width="{1.1*s}" fill="none" stroke-linecap="round" opacity=".75"/><ellipse cx="{px-r*.34:.1f}" cy="{y-r*.38}" rx="{r*.32}" ry="{r*.24}" fill="#fff" transform="rotate(-30 {px-r*.34:.1f} {y-r*.38})"/><circle cx="{px-r*.02:.1f}" cy="{y-r*.62}" r="{r*.09}" fill="#fff"/>'
    return o
def leaf(x,y,s,fl=1): return f'<g transform="translate({x} {y}) scale({fl*s} {s})"><path d="M0 0q11-7 19 2q-9 9-19-2z" fill="url(#gleaf)" stroke="#3f9a7b" stroke-width=".9" stroke-linejoin="round"/><path d="M1.6 .4q8-1.6 15 1.6M7 -.4l2.6-2.4M10.6 .4l3-2M8 1.4l2.4 2.6" stroke="#3f9a7b" stroke-width=".7" fill="none" opacity=".75" stroke-linecap="round"/><path d="M4-1.6q5-3 9.6-1.4" stroke="#fff" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/></g>'
def rose(x,y,s=1):
    o=f'<ellipse cx="{x}" cy="{y+11*s}" rx="{20*s}" ry="{3.6*s}" fill="#4b103d" opacity=".22" filter="url(#soft1)"/>'+leaf(x+13*s,y+6*s,s)+leaf(x-13*s,y+6*s,s,-1)
    for a in range(7):
        an=a*math.pi*2/7+.3; px=x+11.4*s*math.cos(an); py=y+7.4*s*math.sin(an)
        o+=f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{6.6*s}" fill="url(#grose)" stroke="#d65f92" stroke-width="1"/><path d="M{px-3.6*s:.1f} {py-2.6*s:.1f}q{2.6*s:.1f} {-2.8*s:.1f} {5.6*s:.1f} {-1.6*s:.1f}" stroke="#fff" stroke-width="{1.1*s}" fill="none" stroke-linecap="round" opacity=".8"/>'
    o+=f'<ellipse cx="{x}" cy="{y+.6*s}" rx="{10.6*s}" ry="{7*s}" fill="#b93a76" opacity=".3" filter="url(#soft1)"/>'
    for a in range(5):
        an=a*math.pi*2/5-.5; px=x+5.6*s*math.cos(an); py=y-1*s+3.6*s*math.sin(an)
        o+=f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{5*s}" fill="url(#grose2)" stroke="#b93a76" stroke-width=".9"/>'
    o+=f'<ellipse cx="{x}" cy="{y-1.4*s}" rx="{5.4*s}" ry="{4*s}" fill="url(#grose2)" stroke="#a02c66" stroke-width=".9"/><path d="M{x-3.4*s} {y-1.2*s}q{3.4*s} {-4.4*s} {6.6*s} 0q{-3*s} {3.4*s} {-5*s} {.6*s}q{1.6*s} {-2*s} {3*s} {-.6*s}" stroke="#8f2259" stroke-width="{1.1*s}" fill="none" stroke-linecap="round"/><path d="M{x-3.6*s} {y-4*s}q{2*s} {-1.8*s} {4.4*s} {-1.6*s}" stroke="#fff" stroke-width="{1*s}" fill="none" stroke-linecap="round" opacity=".8"/>'
    return o
def script(x,y,s=1):
    d=f'M{x} {y}c{8*s} {-18*s} {14*s} {-18*s} {10*s} {-2*s}c{-3*s} {10*s} {8*s} {4*s} {12*s} {-6*s}c{4*s} {-10*s} {10*s} {-6*s} {6*s} {4*s}c{-2*s} {6*s} {8*s} {4*s} {14*s} {-4*s}'
    P=lambda extra: f'<path d="{d}" fill="none" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
    hx,hy=x+52*s,y-7*s
    return P(f'transform="translate(1.6 3.2)" stroke="#4b103d" stroke-width="{6.4*s}" opacity=".3" filter="url(#soft1)"')+P(f'stroke="#a01560" stroke-width="{6.4*s}"')+P(f'stroke="#e0348a" stroke-width="{4.6*s}"')+P(f'transform="translate(-.4 -.9)" stroke="#ff7db8" stroke-width="{2.2*s}"')+P(f'transform="translate(-.9 -1.6)" stroke="#fff" stroke-width="{.9*s}" opacity=".85" stroke-dasharray="{7*s} {5*s}"')+f'<path d="M{hx} {hy+6*s}c{-11*s*.6} {-7*s*.6} {-6*s*.6} {-16*s*.6} 0 {-9*s*.6}c{6*s*.6} {-7*s*.6} {11*s*.6} {2*s*.6} 0 {9*s*.6}z" fill="url(#gink)" stroke="#a01560" stroke-width="1" transform="translate(0 {-2*s})"/><circle cx="{hx-2.2*s}" cy="{hy-1.6*s}" r="{.9*s}" fill="#fff" opacity=".9"/>'
def spark(x,y,s=1,c="#ffd166"): return f'<path d="M{x} {y-7*s}q{1.2*s} {5.8*s} {7*s} {7*s}q{-5.8*s} {1.2*s} {-7*s} {7*s}q{-1.2*s} {-5.8*s} {-7*s} {-7*s}q{5.8*s} {-1.2*s} {7*s} {-7*s}z" fill="{c}" stroke="{_mix(c,"#4b103d",.25)}" stroke-width=".8"/><path d="M{x-1*s} {y-4*s}q{.6*s} {2.6*s} {3*s} {3.4*s}" stroke="#fff" stroke-width="{1*s}" fill="none" stroke-linecap="round" opacity=".9"/>'

FRO=dict(white=("#ffffff","#fff0f6","#f3b3cd","#e08fb2"),pink=("#ffe3ee","#ff9dc0","#e85c96","#c93f7c"),mint=("#ffffff","#d9f7ec","#8fd9bf","#5fb89b"))
def frdefs(): return '<defs>'+''.join(f'<radialGradient id="gfr_{k}" cx=".32" cy=".2" r="1"><stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>' for k,(a,b,c,d) in FRO.items())+'</defs>'
def coil(cx,cy,rx,ry,n,fill,st,s):
    pts=[]
    for q in range(0,360,4):
        a=math.radians(q); m=1+.045*math.cos(n*a)
        pts.append(f'{cx+rx*m*math.cos(a):.1f} {cy+ry*m*math.sin(a):.1f}')
    o=f'<path d="M{" L".join(pts)}Z" fill="{fill}" stroke="{st}" stroke-width="1.1" stroke-linejoin="round"/>'
    for k in range(n):
        a=2*math.pi*(k+.5)/n
        if math.sin(a)<.15: continue
        x=cx+rx*.93*math.cos(a); y=cy+ry*.93*math.sin(a)
        o+=f'<path d="M{x:.1f} {y:.1f}Q{x-2.2*s-.1*(x-cx):.1f} {y-ry*.75:.1f} {x-.9*s-.3*(x-cx):.1f} {y-ry*1.25:.1f}" stroke="{st}" stroke-width="{.9*s}" fill="none" stroke-linecap="round" opacity=".55"/>'
    return o
def dollop(cx,b,s=1,fill="",st="",style='white',spr=True):
    a_,b_,c_,d_=FRO[style]; g=f'url(#gfr_{style})'
    o=frdefs()+f'<ellipse cx="{cx+2*s}" cy="{b+5*s}" rx="{19*s}" ry="{3.6*s}" fill="#4b103d" opacity=".24" filter="url(#soft1)"/>'
    L=[(b,17.5,7.4,9),(b-8.4*s,13,6.6,7),(b-16*s,8.8,5.6,5)]
    for k,(y,rx,ry,n) in enumerate(L):
        o+=coil(cx,y,rx*s,ry*s,n,g,d_,s)
        o+=f'<ellipse cx="{cx-rx*s*.36}" cy="{y-ry*s*.3}" rx="{rx*s*.34}" ry="{ry*s*.22}" fill="#fff" opacity=".9" filter="url(#soft1)"/>'
        if k<2: o+=f'<ellipse cx="{cx+1.4*s}" cy="{y-ry*s*.82}" rx="{(L[k+1][1]+.6)*s}" ry="{2.6*s}" fill="{d_}" opacity=".45" filter="url(#soft1)"/>'
    y=b-19.6*s
    o+=f'<path d="M{cx-6.4*s} {y}Q{cx-5*s} {y-7*s} {cx+3.4*s} {y-12.6*s}Q{cx+2*s} {y-7.4*s} {cx+6.4*s} {y}Q{cx} {y+3.4*s} {cx-6.4*s} {y}Z" fill="{g}" stroke="{d_}" stroke-width="1.1" stroke-linejoin="round"/><path d="M{cx-2.6*s} {y-2.4*s}Q{cx-1*s} {y-6.4*s} {cx+1.6*s} {y-8.6*s}" stroke="#fff" stroke-width="{1.5*s}" fill="none" stroke-linecap="round" opacity=".95"/>'
    if spr: o+=sprinkles([(cx-8*s,b+1.2*s,-28),(cx+9.4*s,b+.4*s,34),(cx+5*s,b-8.6*s,-40),(cx-5.6*s,b-7.4*s,18)],.6*s)
    return o
# Dec 11 fixes from the owner: neat polka dots on Dot, pearls that read as pearls, no greenery on Rosie's rose
dots=''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff" opacity=".96"/>' for x,y in [(40,34),(54,29),(68,29),(82,34),(33,46),(89,46),(38,60),(84,60),(46,71),(60,66),(74,71),(53,82),(67,82)])
def pearls(x,y,n=5,s=1):
    o=''
    for i in range(n):
        px=x+i*12.6*s; r=6.6*s
        o+=f'<ellipse cx="{px+1.2*s:.1f}" cy="{y+r*.98}" rx="{r*1.05}" ry="{r*.34}" fill="#1f5a49" opacity=".3" filter="url(#soft1)"/>'
    for i in range(n):
        px=x+i*12.6*s; r=6.6*s
        o+=f'<circle cx="{px:.1f}" cy="{y}" r="{r}" fill="url(#gpearl3)" stroke="#7fbfaa" stroke-width=".8"/><ellipse cx="{px+r*.2:.1f}" cy="{y+r*.42}" rx="{r*.62}" ry="{r*.36}" fill="#8fd3bd" opacity=".45" filter="url(#soft1)"/><ellipse cx="{px-r*.36:.1f}" cy="{y-r*.4}" rx="{r*.34}" ry="{r*.26}" fill="#fff" transform="rotate(-30 {px-r*.36:.1f} {y-r*.4})"/><circle cx="{px+r*.42:.1f}" cy="{y+r*.46}" r="{r*.12}" fill="#fff" opacity=".9"/>'
    return o
_d2=defs3d
def defs3d(): return _d2()[:-7]+'<radialGradient id="gpearl3" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6fffb"/><stop offset=".85" stop-color="#d3f1e6"/><stop offset="1" stop-color="#a9dccb"/></radialGradient></defs>'
_rose_old=rose
def rose(x,y,s=1):
    import re as _re
    return _re.sub(r'<g transform="translate\([^"]*\) scale\([^"]*\)"><path d="M0 0q11-7 19 2q-9 9-19-2z".*?</g>','',_rose_old(x,y,s),flags=_re.S)

C={}
tx,ty=tipxy(12); C['Piper']=sprinkles([(44,158,20),(132,160,-30),(120,150,50)],.8)+shadow(84,154,42)+dollop(tx+19,150,1.2)+spark(140,20,1)+T(bag2(12,'pink','open',uid='pi'+str(len(C))),20,2)
tx,ty=tipxy(-10); C['Dot']=shadow(80,154,40)+pearls(64,146,5,1)+T(bag2(-10,'mint','wink',inner=dots,uid='dot',tip=TIP['round']),38,54,.68)
tx,ty=tipxy(16); C['Rosie']=sprinkles([(136,158,-20),(40,160,40)],.8)+shadow(84,154,42)+rose(tx+24,144,1.25)+spark(22,44,.8,"#f9a8c9")+T(bag2(16,'lav','joy',tip=TIP['petal'],uid='ro'+str(len(C))),22,26,.94)
tx,ty=tipxy(-16); C['Penny']=sprinkles([(30,158,30),(44,150,-40)],.8)+shadow(80,154,44)+script(74,150,1)+T(bag2(-16,'yellow','happy',over=glasses(9.6),tip=TIP['write'],brows=False,uid='pe'+str(len(C))),8,22,.94)
INFO=[("Piper","The Leader","Star tip","The one every artist talks to. She answers, drafts and makes the changes.","#e0348a"),
      ("Dot","The Detail Checker","Round tip","The tiny one. She pipes pearls and spots what's missing before a quote goes out.","#3fae8e"),
      ("Rosie","The Designer","Petal tip","She pipes roses and shows up when a cake photo is read or a cake gets a new look.","#8f6fd6"),
      ("Penny","The Writer","Writing tip","She pipes the lettering: quotes, emails and the message on the cake.","#d99a12")]
# lineup
tx,ty=tipxy(12)
line='<ellipse cx="330" cy="176" rx="300" ry="9" fill="#4b103d" opacity=".14" filter="url(#soft2)"/>'
line+=T(pearls(62,148,4,1)+T(bag2(-10,'mint','wink',inner=dots,uid='dotL',tip=TIP['round']),38,54,.68),-10,24,1)
line+=T(dollop(tipxy(12)[0]+19,150,1.2)+T(bag2(12,'pink','open',uid='pi'+str(len(C))),20,2),120,22,1.0)
line+=T(rose(tipxy(16)[0]+24,144,1.25)+T(bag2(16,'lav','joy',tip=TIP['petal'],uid='ro'+str(len(C))),22,26,.94),300,22,1)
line+=T(script(74,150,1)+T(bag2(-16,'yellow','happy',over=glasses(9.6),tip=TIP['write'],brows=False,uid='pe'+str(len(C))),8,22,.94),455,22,1)
line+=sprinkles([(96,176,20),(262,180,-30),(286,172,60),(432,180,25),(590,178,-35),(22,178,50)],.9)+spark(30,20,1.2)+spark(610,40,1,"#f9a8c9")+spark(300,0,.8,"#8ec5e8")+heart(450,10,.8,"#f47fb0")
hero=''.join(f'<svg viewBox="-8 -24 176 186" width="{w}" xmlns="http://www.w3.org/2000/svg">{defs3d() if n=="Piper" else ""}{C[n]}</svg>' for n,w in(("Dot",420),("Piper",560),("Rosie",450),("Penny",450)))
cards=''
for i,(n,role,tipn,desc,col) in enumerate(INFO):
    g=C[n]
    def sv(w,g=g,i=i): return f'<svg viewBox="-8 -24 176 186" width="{w}" xmlns="http://www.w3.org/2000/svg">{defs3d() if w==300 else ""}{g}</svg>'
    cards+=f'<div class="c"><div class="big">{sv(300)}</div><div class="sm"><span>{sv(62)}</span><span>{sv(40)}</span><span class="dk">{sv(40)}</span></div><b style="color:{col}">{n}</b><em>{role} &middot; {tipn}</em><i>{desc}</i></div>'

W=FRO['white']; GW='url(#gfr_white)'; SD=W[3]
def fsh(cx,b,rx): return frdefs()+f'<ellipse cx="{cx+2}" cy="{b+5}" rx="{rx}" ry="3.8" fill="#4b103d" opacity=".24" filter="url(#soft1)"/>'
def kiss(cx,b,s=1):
    R=20*s; H=31*s; n=6; w=2*R/n
    d=f'M{cx-R} {b-3*s}C{cx-R-3*s} {b-21*s} {cx-6*s} {b-22*s} {cx+3*s} {b-H}C{cx+5*s} {b-23*s} {cx+R+3*s} {b-21*s} {cx+R} {b-3*s}'+''.join(f'q{-w/2} {8*s} {-w} 0' for _ in range(n))+'Z'
    o=fsh(cx,b,R+3)+f'<path d="{d}" fill="{GW}" stroke="{SD}" stroke-width="1.2" stroke-linejoin="round"/>'
    for k in range(1,n):
        x=cx-R+k*w; t=(x-cx)/R
        o+=f'<path d="M{x:.1f} {b-3*s}Q{cx+t*R*.95:.1f} {b-17*s} {cx+2.6*s+t*2.4*s:.1f} {b-H+6*s}" stroke="{SD}" stroke-width="{1*s}" fill="none" stroke-linecap="round" opacity=".5"/><path d="M{x-w*.5:.1f} {b-2*s}Q{cx+(t-.17)*R*.97:.1f} {b-15*s} {cx+1.6*s+(t-.17)*5*s:.1f} {b-H+11*s}" stroke="#fff" stroke-width="{1.2*s}" fill="none" stroke-linecap="round" opacity=".9"/>'
    return o+f'<path d="M{cx-R*.62} {b-9*s}Q{cx-R*.66} {b-17*s} {cx-R*.3} {b-22*s}" stroke="#fff" stroke-width="{3*s}" fill="none" stroke-linecap="round" opacity=".95"/>'
def softserve(cx,b,s=1):
    o=fsh(cx,b,22*s); B=[(40,14),(32,13),(24,12),(16,11)]; y=b-4*s
    for k,(w,h) in enumerate(B):
        w*=s; h*=s; yc=y-k*9.6*s; xc=cx+(1.2*s if k%2 else -1.2*s)
        o+=f'<g transform="rotate(-9 {xc:.1f} {yc:.1f})"><rect x="{xc-w/2:.1f}" y="{yc-h/2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{h/2:.1f}" fill="{GW}" stroke="{SD}" stroke-width="1.2"/>'
        m=int(w/(7.5*s))
        for q in range(m):
            x=xc-w/2+h*.55+q*(w-h*1.1)/max(1,m-1) if m>1 else xc
            o+=f'<path d="M{x+1.6*s:.1f} {yc-h*.36:.1f}q{-3.4*s:.1f} {h*.36:.1f} {-1.6*s:.1f} {h*.72:.1f}" stroke="{SD}" stroke-width="{1*s}" fill="none" stroke-linecap="round" opacity=".55"/>'
        o+=f'<rect x="{xc-w/2+h*.35:.1f}" y="{yc-h*.34:.1f}" width="{w*.3:.1f}" height="{h*.2:.1f}" rx="{h*.1:.1f}" fill="#fff" opacity=".95"/></g>'
        if k<3: o+=f'<ellipse cx="{xc+1*s:.1f}" cy="{yc-h*.52:.1f}" rx="{B[k+1][0]*s*.5:.1f}" ry="{2.4*s}" fill="{SD}" opacity=".4" filter="url(#soft1)"/>'
    yt=y-3*9.6*s-4*s
    return o+f'<path d="M{cx-5*s} {yt}Q{cx-4*s} {yt-8*s} {cx+4*s} {yt-12*s}Q{cx+2.4*s} {yt-6*s} {cx+5.4*s} {yt}Z" fill="{GW}" stroke="{SD}" stroke-width="1.2" stroke-linejoin="round"/><path d="M{cx-1.6*s} {yt-2*s}Q{cx-.4*s} {yt-6*s} {cx+2*s} {yt-8.4*s}" stroke="#fff" stroke-width="{1.4*s}" fill="none" stroke-linecap="round"/>'
def rosette(cx,b,s=1):
    rx,ry=22*s,13*s; cy=b-ry*.75
    o=fsh(cx,b,rx+2)+f'<path d="M{cx-rx} {cy}v{6*s}a{rx} {ry} 0 0 0 {2*rx} 0v{-6*s}z" fill="{W[2]}" stroke="{SD}" stroke-width="1.2"/>'+coil(cx,cy,rx,ry,12,GW,SD,s)
    pts=[]
    for q in range(0,1000,8):
        a=math.radians(q); r=q/1000
        pts.append(f'{cx+1*s+rx*.84*r*math.cos(a):.1f} {cy-1*s+ry*.8*r*math.sin(a):.1f}')
    P='M'+' L'.join(pts)
    return o+f'<path d="{P}" stroke="{SD}" stroke-width="{2.2*s}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="{P}" transform="translate(-.9 -1.2)" stroke="#fff" stroke-width="{1.2*s}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>'
def fluffy(cx,b,s=1,coils=((21,9.6),(16,8.6),(11,7.4),(6.6,6)),step=8.4):
    o=fsh(cx,b,coils[0][0]*s+3); n=len(coils)
    o+=f'<ellipse cx="{cx-coils[0][0]*s*.93}" cy="{b-5.6*s}" rx="{4.6*s}" ry="{4*s}" fill="{GW}" stroke="{SD}" stroke-width="1.1"/>'
    for k,(rx,ry) in enumerate(coils):
        rx*=s; ry*=s; cy=b-coils[0][1]*s*.9-k*step*s; x=cx+(1.6 if k%2 else -1.2)*s; rot=7 if k%2 else -7
        o+=f'<g transform="rotate({rot} {x:.1f} {cy:.1f})"><ellipse cx="{x:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{GW}" stroke="{SD}" stroke-width="1.1"/>'
        o+=f'<path d="M{x-rx*.74:.1f} {cy+ry*.08:.1f}Q{x-rx*.1:.1f} {cy+ry*.86:.1f} {x+rx*.8:.1f} {cy-ry*.08:.1f}" stroke="{SD}" stroke-width="{1.1*s}" fill="none" stroke-linecap="round" opacity=".5"/><path d="M{x-rx*.3:.1f} {cy-ry*.2:.1f}Q{x+rx*.15:.1f} {cy+ry*.34:.1f} {x+rx*.58:.1f} {cy-ry*.3:.1f}" stroke="{SD}" stroke-width="{.9*s}" fill="none" stroke-linecap="round" opacity=".3"/>'
        o+=f'<ellipse cx="{x-rx*.42:.1f}" cy="{cy-ry*.3:.1f}" rx="{rx*.36:.1f}" ry="{ry*.26:.1f}" fill="#fff" filter="url(#soft1)"/><path d="M{x-rx*.78:.1f} {cy-ry*.1:.1f}q{rx*.06:.1f} {-ry*.42:.1f} {rx*.3:.1f} {-ry*.6:.1f}" stroke="#fff" stroke-width="{1.8*s}" fill="none" stroke-linecap="round"/></g>'
        if k<n-1: o+=f'<ellipse cx="{x+1.4*s:.1f}" cy="{cy-ry*.7:.1f}" rx="{coils[k+1][0]*s*.92:.1f}" ry="{3*s}" fill="{SD}" opacity=".42" filter="url(#soft1)"/>'
    yt=b-coils[0][1]*s*.9-(n-1)*step*s-coils[-1][1]*s*.55; w=coils[-1][0]*s*.8
    return o+f'<path d="M{cx-w} {yt}Q{cx-w*.9} {yt-7*s} {cx+w*.5} {yt-11*s}Q{cx+w*.1} {yt-5.6*s} {cx+w} {yt}Q{cx} {yt+3*s} {cx-w} {yt}Z" fill="{GW}" stroke="{SD}" stroke-width="1.1" stroke-linejoin="round"/><path d="M{cx-w*.4} {yt-2*s}Q{cx-w*.2} {yt-6*s} {cx+w*.2} {yt-8*s}" stroke="#fff" stroke-width="{1.4*s}" fill="none" stroke-linecap="round"/>'
FRO['white']=("#ffffff","#fff7f4","#f0cdd2","#d59fae"); W=FRO['white']; SD=W[3]
def realswirl(cx,b,s=1,coils=((24,11),(18,9.8),(12,8.4)),step=10.4):
    o=fsh(cx,b,coils[0][0]*s+3); n=len(coils)
    # rope end tucked at the back left
    o+=f'<ellipse cx="{cx-coils[0][0]*s*.9}" cy="{b-7*s}" rx="{6*s}" ry="{4.6*s}" fill="{GW}" stroke="{SD}" stroke-width="1.1" transform="rotate(-24 {cx-coils[0][0]*s*.9} {b-7*s})"/>'
    for k,(rx,ry) in enumerate(coils):
        rx*=s; ry*=s; cy=b-coils[0][1]*s*.9-k*step*s; x=cx+(1.8 if k%2 else -1.4)*s; rot=8 if k%2 else -8
        pts=[]
        for q in range(0,360,3):
            a=math.radians(q); m=1+.05*math.cos(9*a)*abs(math.cos(a))**1.5
            pts.append(f'{x+rx*m*math.cos(a):.1f} {cy+ry*m*math.sin(a):.1f}')
        o+=f'<g transform="rotate({rot} {x:.1f} {cy:.1f})"><path d="M{" L".join(pts)}Z" fill="{GW}" stroke="{SD}" stroke-width="1.1" stroke-linejoin="round"/>'
        o+=f'<ellipse cx="{x+rx*.25:.1f}" cy="{cy+ry*.45:.1f}" rx="{rx*.7:.1f}" ry="{ry*.42:.1f}" fill="{W[2]}" opacity=".55" filter="url(#soft)"/>'
        for off,sag,op in((-.28,.5,.34),(.02,.62,.5),(.3,.6,.5),(.56,.42,.4)):
            y0=cy+ry*off; w=rx*math.sqrt(max(.05,1-min(.95,abs(off))**2))*.84
            o+=f'<path d="M{x-w:.1f} {y0-ry*.12:.1f}Q{x-w*.05:.1f} {y0+ry*sag:.1f} {x+w:.1f} {y0-ry*.34:.1f}" stroke="{SD}" stroke-width="{1*s}" fill="none" stroke-linecap="round" opacity="{op}"/><path d="M{x-w*.92:.1f} {y0-ry*.3:.1f}Q{x-w*.1:.1f} {y0+ry*(sag-.2):.1f} {x+w*.8:.1f} {y0-ry*.46:.1f}" stroke="#fff" stroke-width="{1.5*s}" fill="none" stroke-linecap="round" opacity=".95"/>'
        o+=f'<ellipse cx="{x-rx*.45:.1f}" cy="{cy-ry*.34:.1f}" rx="{rx*.34:.1f}" ry="{ry*.22:.1f}" fill="#fff" filter="url(#soft1)"/></g>'
        if k<n-1: o+=f'<ellipse cx="{x+1.6*s:.1f}" cy="{cy-ry*.62:.1f}" rx="{coils[k+1][0]*s*.95:.1f}" ry="{3.4*s}" fill="{SD}" opacity=".5" filter="url(#soft1)"/>'
    yt=b-coils[0][1]*s*.9-(n-1)*step*s-coils[-1][1]*s*.5; w=coils[-1][0]*s*.72
    o+=f'<path d="M{cx-w} {yt}Q{cx-w*.95} {yt-8*s} {cx+w*.1} {yt-12*s}Q{cx+w*.9} {yt-14*s} {cx+w*.7} {yt-10.6*s}Q{cx+w*.2} {yt-6*s} {cx+w} {yt}Q{cx} {yt+3.4*s} {cx-w} {yt}Z" fill="{GW}" stroke="{SD}" stroke-width="1.1" stroke-linejoin="round"/>'
    o+=f'<path d="M{cx-w*.1} {yt+1*s}Q{cx+w*.1} {yt-5*s} {cx+w*.5} {yt-10.4*s}M{cx+w*.5} {yt+.4*s}Q{cx+w*.36} {yt-3*s} {cx+w*.62} {yt-6*s}" stroke="{SD}" stroke-width="{.9*s}" fill="none" stroke-linecap="round" opacity=".45"/><path d="M{cx-w*.55} {yt-1.6*s}Q{cx-w*.4} {yt-6.6*s} {cx+w*.1} {yt-10*s}" stroke="#fff" stroke-width="{1.5*s}" fill="none" stroke-linecap="round"/>'
    return o