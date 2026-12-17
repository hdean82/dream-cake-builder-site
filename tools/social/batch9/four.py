from fix import *
D='-2026-12-16.jpg';N='-2026-12-17b.jpg'
# Help Wanted
for i in(1,2): load(f'c23-beta-{i}'+D).save(O+f'c23-hired-{i}'+N,quality=95,subsampling=0)
save(screen(load('c23-beta-3'+D),760,700,beta),'c23-hired-3'+N)
im=slide4('c23-beta-4'+D)
im=retext(im,(60,255,1000,315),'Try everything free for 14 days,','Free during the beta. A founding',font=D6)
im=retext(im,(60,315,1000,372),'no card needed. Bring snacks.','price for life. Bring your own snacks.',font=D6)
save(im,'c23-hired-4'+N)
save(screen(story('c23-beta-story'+D),540,900,beta),'c23-hired-story'+N)
save(slide4('c25-team-4'+D),'c25-team-4'+N)
R='-2026-12-17.jpg'
im=load('c27-remind-4'+R)
im=retext(im,(60,70,600,118),'FREE FOR 14 DAYS','FREE IN THE BETA',sp=4)
im=retext(im,(84,945,424,1012),'14 Days Free','Join the Beta',center=True)
save(im,'c27-remind-4'+N)
