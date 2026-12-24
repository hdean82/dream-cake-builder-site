/* Which PDF style this artist may preview, print and send. Used by shop.html, which hands over its own data as app; the list of styles is in invoice-templates.js.
   The server checks again before it makes a PDF (tools/edge-functions/_shared/invoice-guard.ts), so this file is for a clear screen, not the only lock. */
window.makeInvoiceExport=app=>({
 // null = still asking. A plan we could not read counts as Orders, the same rule as LITE() in shop.html.
 // Orders is "connecting" or in a "conflict" for a moment while it saves; the artist is still signed in then, so the plan can be asked.
 signedIn(){return ["on","connecting","conflict","error"].includes(app.CLOUD.state)},
 tier(){return app.PLAN.tier!=null?app.PLAN.tier:app.PLAN.failed||!this.signedIn()?PLAN_RANK.starter:null},
 async ready(){if(app.PLAN.tier==null&&this.signedIn()){app.planLoad();try{await app.PLAN.p}catch{}}return this.tier()},
 picked(){return (app.S.settings.doc||{}).pdfLayout},
 can(id){const t=this.tier();return t==null||canUseTemplate(id,t)},
 style(){const t=this.tier();return templateFor(this.picked(),t==null?PLAN_RANK.pro:t)},
 // Print and Save as PDF ask here first. A Job Sheet or a plain page has no style, so it always prints.
 allow(paper){const st=paper&&paper.dataset?paper.dataset.style:"";if(!st)return true;const t=this.tier();if(canUseTemplate(st,t==null?PLAN_RANK.starter:t))return true;app.locked(st);return false}
});
