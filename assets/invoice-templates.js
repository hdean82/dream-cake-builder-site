/* The seven quote and invoice PDF styles, and which plan each one comes with (owner, Dec 24).
   This is the only list. Orders (shop.html) and the email functions (tools/edge-functions/_shared/invoice-guard.ts) both read it, so the app and the server can't disagree.
   Starter is the Orders plan and pro is the Pro plan (its plan key is business). The numbers are the plan tiers from dcb_tier_for; the free trial counts as Pro. */
(g=>{
 const PLAN_RANK=Object.freeze({starter:2,pro:3}),PLAN_NAMES=Object.freeze({starter:"Orders",pro:"Pro"});
 const INVOICE_TEMPLATES=Object.freeze([
  {id:"biz",name:"Business",about:"Simple, with a table",plan:"starter"},
  {id:"trim",name:"Little Scallop",about:"Simple, with a small trim",plan:"starter"},
  {id:"side",name:"Frosted Side",about:"Color down the side",plan:"starter"},
  {id:"drip",name:"Icing Drip",about:"Icing and sprinkles on top",plan:"pro"},
  {id:"cake",name:"Big Cake",about:"Their cake up front",plan:"pro"},
  {id:"box",name:"Cake Box",about:"Stripes, scallops and a seal",plan:"pro"},
  {id:"lux",name:"Luxury Editorial",about:"Ivory, fine lines, your logo",plan:"pro"}].map(Object.freeze));
 const templateOf=id=>INVOICE_TEMPLATES.find(t=>t.id===id);
 const canUseTemplate=(id,tier)=>{const t=templateOf(id);return !!t&&(Number(tier)||0)>=PLAN_RANK[t.plan]};
 // The style a paper is really made in. The artist's pick is kept, so it comes back by itself when their plan includes it again.
 const templateFor=(picked,tier)=>canUseTemplate(picked,tier)?picked:canUseTemplate("drip",tier)?(templateOf(picked)?picked:"drip"):templateOf(picked)&&templateOf(picked).plan==="starter"?picked:"biz";
 Object.assign(g,{INVOICE_TEMPLATES,PLAN_RANK,PLAN_NAMES,templateOf,canUseTemplate,templateFor});
})(globalThis);
