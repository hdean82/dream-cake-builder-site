import numpy as np,json,sys
from scipy.io import wavfile
from scipy.signal import butter,lfilter
R=44100;rng=np.random.default_rng(3)
def env(n,d): return np.exp(-np.arange(n)/R/d)
def tone(f,l,d,h=(1,.35,.12)):
    t=np.arange(int(l*R))/R; return sum(a*np.sin(2*np.pi*f*(i+1)*t) for i,a in enumerate(h))*env(len(t),d)*np.minimum(1,t/.004)
def sweep(a,b,l,d):
    t=np.arange(int(l*R))/R; f=a*(b/a)**(t/l); return np.sin(2*np.pi*np.cumsum(f)/R)*env(len(t),d)
def noise(l,d,lo,hi):
    b,a=butter(2,[lo/(R/2),hi/(R/2)],'band'); n=int(l*R); return lfilter(b,a,rng.standard_normal(n))*env(n,d)
def sfx(k):
    if k.startswith('pop'): m=1+(int(k[3:] or 1)-1)*.1; return .55*sweep(320*m,900*m,.1,.05)
    if k=='thunk': return .9*sweep(170,55,.28,.09)+.25*noise_pad(.28,.02,400,3000)
    if k=='key': return .22*noise(.035,.008,1800,6500)+.1*tone(rng.choice([1400,1600,1800]),.035,.006)
    if k=='zip': return .4*noise(.18,.07,1500,8000)*np.linspace(.2,1,int(.18*R))
    if k=='whoosh': n=int(.4*R); return .5*noise(.4,9,500,3500)*np.sin(np.pi*np.arange(n)/n)**2
    if k=='click': return .5*noise(.04,.008,900,5000)+.3*tone(900,.04,.01)
    if k=='ding': a=.35*tone(1318.5,1.1,.28); b=.35*tone(1760,1.1,.3); o=np.zeros(int(1.25*R)); o[:len(a)]+=a; i=int(.09*R); o[i:i+len(b)]+=b; return o
    if k=='boing': t=np.arange(int(.4*R))/R; return .4*np.sin(2*np.pi*np.cumsum(260+160*np.sin(2*np.pi*9*t)*np.exp(-t*5)+300*t)/R)*env(len(t),.16)
    if k=='honk': t=np.arange(int(.55*R))/R; return .3*np.tanh(3*np.sin(2*np.pi*147*t)+2*np.sin(2*np.pi*185*t))*np.minimum(1,t/.03)*np.minimum(1,(.55-t)/.12)
    if k=='scribble': t=np.arange(int(1.2*R))/R; return .3*noise(1.2,9,1800,7000)*(.35+.65*np.abs(np.sin(2*np.pi*5.2*t)))
def noise_pad(l,d,lo,hi): return noise(l,d,lo,hi)
def music(T,root,bpm):
    o=np.zeros(int((T+2)*R)); q=60/bpm
    def put(t,x,g):
        i=int(t*R)
        if i<len(o): x=x[:len(o)-i]; o[i:i+len(x)]+=g*x
    ch=[0,9,5,7]; maj={0:(0,4,7),9:(0,3,7),5:(0,4,7),7:(0,4,7)}; b=0
    while b*q<T:
        c=ch[(b//4)%4]; n=maj[c]; f=lambda s: root*2**((c+s)/12)
        put(b*q,sweep(120,48,.16,.07),.55)
        put((b+.5)*q,noise(.05,.015,6000,12000),.22)
        if b%2: put(b*q,noise(.12,.04,1200,5000),.28)
        if b%4 in(0,2): put(b*q,tone(f(0)/2,.4,.18,(1,.3)),.5)
        if b%4==3: put((b+.5)*q,tone(f(7)/2,.25,.1,(1,.3)),.4)
        for j,s in ((0,n[0]+12),(.5,n[1]+12),(.75,n[2]+12)) if b%2==0 else ((.25,n[2]+12),(.5,n[1]+12)): put((b+j)*q,tone(f(s)*2,.22,.07,(1,.5,.2)),.16)
        b+=1
    return o
for n,root,bpm in (('contract',261.6,116),('payme',293.7,112),('sheets',246.9,120)):
    J=json.load(open(n+'.json')); T=J['t']; N=int(T*R); m=music(T,root,bpm)[:N]*.42; x=np.zeros(N+R*2)
    for t,k in J['s']:
        s=sfx(k); i=int(t*R); x[i:i+len(s)]+=s
    y=m+x[:N]; y*=np.minimum(1,(T-np.arange(N)/R)/.5); y=np.tanh(y*1.1); y*=.82/np.abs(y).max()
    wavfile.write(n+'.wav',R,(np.stack([y,y],1)*32767).astype(np.int16))
