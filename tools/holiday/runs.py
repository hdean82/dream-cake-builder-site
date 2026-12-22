"""Makes the garland between the calendar's corners (owner, Dec 22: "A", joined across top and bottom).
For each corner painting in assets/holiday it cuts the long arm, softens the cut and overlaps it with itself,
so <mon>-run.webp repeats with no gap. Run again after changing a corner: python3 tools/holiday/runs.py"""
from PIL import Image
import numpy as np
from pathlib import Path
D=Path(__file__).resolve().parents[2]/'assets/holiday'
TOP=.24                                   # the arm is the top 24% of the painting (same number in .fwr, shop.html)
START={}                                  # where the arm starts, share of the width
for m in 'jan feb mar apr may jun jul oct nov dec'.split():
    a=np.asarray(Image.open(D/f'{m}.webp').convert('RGBA')).astype(float)/255
    h,w=a.shape[:2];x0=int(w*START.get(m,.42));arm=a[:int(h*TOP),x0:].copy();ah,aw=arm.shape[:2]
    arm[...,3]*=np.clip(np.arange(aw)/(aw*.16),0,1)[None,:]
    arm[...,3]*=np.clip((ah-1-np.arange(ah))/(ah*.1),0,1)[:,None]
    P=int(aw*.78);out=np.zeros((ah,P,4))
    def over(src,x):                      # lay src on out at x, wrapping round
        for i in range(src.shape[1]):
            s=src[:,i];d=out[:,(x+i)%P];A=s[:,3:]+d[:,3:]*(1-s[:,3:])
            out[:,(x+i)%P]=np.concatenate([(s[:,:3]*s[:,3:]+d[:,:3]*d[:,3:]*(1-s[:,3:]))/np.maximum(A,1e-6),A],1)
    over(arm[:,P:],P);over(arm[:,:P],0)
    Image.fromarray((out*255).round().astype('uint8')).save(D/f'{m}-run.webp',quality=84,method=6)
