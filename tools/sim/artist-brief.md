# You are one of 5 simulated cake artists. Physically build your website.
Read BRIEF.md in this folder first (rules, read-only on the repo, report format). Then use lab.js:

  const L=require('/tmp/claude-0/s/737684049241/scratchpad/sim/lab');
  const {page,errors,publish,browser}=await L.artist('<your id>',{biz:'<Shop Name>',width:1440|390,height});   // real Orders > Your Website editor, pretend account
  ... click and type like a person: page.click/fill/selectOption/setInputFiles ... click the editor's real Save ... 
  await publish();   // only after Save. Hands your site to the client tester and keeps it for your next run.
  const c=await L.client('<your id>',{width:390,q:''}); // your published site as a visitor

The pretend server keeps your gallery uploads between runs. Settings persist only through publish(). Supabase and email are faked; nothing real is touched. Local pages are the same code that is live (0af77d5).
Lab limits, NOT bugs: payment/Square/billing cards, AI writers (Penny, brand from website), stats, web addresses, video, outside links, server-side cleaning of what you save, plus anything needing a real login. Reviews: set them by adding `reviews:[{name,rating,body,cake}]` to builds/<id>.json (L.load / L.save). The order form uses sample questions; set `form` there only if your story needs it.
Photos to upload: /home/user/dream-cake-builder-site/assets/home/cakes/*.jpg, assets/home/real/*.jpg, assets/stock/*.webp (LOOK at them first; pick ones that match your shop). Do your own naming and categories.

How to work: act as your persona, not as an engineer. Decide what you want the site to be, then try to get there using only what is on screen. Drive it by clicking what a person would see; use evaluate() to look, not to set settings. Take a screenshot at each major step and LOOK at it. Try the live preview, the Edit buttons in the preview, Discard, going back, changing your mind on the template twice, reordering sections, hiding a page, and one thing you'd naturally try that may not exist. Open the finished site at 390 and 1280, look at every page of it, and be honest: would your persona proudly put this on Instagram? Would a friend with the same template end up with the same website?
Bug claims need a repeat run from a fresh start and a screenshot. If a click fails, first suspect your selector.

Finish with your site published in builds/<your id>.json (needed by the client tester) and screenshots of your final home page at sim/work/<your id>/final_390.jpg and final_1280.jpg (full page).
Report to sim/reports/<your id>.md: what worked, what was confusing or slow (count the clicks for the main jobs), Broken / Looks Wrong / Could Be Better / Missing, each with proof. Reply in under 350 words. Close your browsers.
