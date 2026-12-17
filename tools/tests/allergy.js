// Allergy alerts read from a customer's own words. A missed allergy is dangerous, so this runs before every publish.
const fs=require('fs'),A=require('assert'),L=fs.readFileSync(process.argv[2]||__dirname+'/../../shop.html','utf8').split('\n');
const grab=s=>{const i=L.findIndex(l=>l.startsWith(s));A.ok(i>=0,'allergy.js cannot find '+s);let j=i+1;while(/^\s/.test(L[j])&&L[j].trim())j++;return L.slice(i,j).join('\n').replace(/^const /,'var ')};
(0,eval)(grab('const ALG_WORDS=')+'\n'+grab('function noAllergy(')+'\n'+grab('function allergyWords('));
const rx=L.join('\n').match(/split\(\/\[\.!\?\\n\]\+\/\)\.filter\(x=>(\/.+?\/i)\.test\(x\)\)/);A.ok(rx,'the sentence filter moved');const pick=eval(rx[1]);
const read=t=>allergyWords(t.split(/[.!?\n]+/).filter(x=>pick.test(x))).sort().join();const N='Peanuts,Tree nuts';
for(const [t,w] of [['nut free please',N],['Please make it nut-free',N],['gluten free cake','Wheat / gluten'],['dairy free!','Milk'],['egg-free','Eggs'],['My son is allergic to peanuts and eggs','Eggs,Peanuts'],['No nuts please, severe allergy',N],["Can't have dairy",'Milk'],['Can’t have eggs','Eggs'],['My niece has celiac disease','Wheat / gluten'],['gluten allergy','Wheat / gluten'],['I am allergic to strawberries','I am allergic to strawberries']])A.equal(read(t),w,t);
for(const t of ['No nut allergies but she has a dairy allergy','Not allergic to nuts, but allergic to eggs','No peanuts, he has an allergy','She does not have a nut allergy only dairy allergy','No nuts allergy'])A.ok(read(t),'must keep an alert: '+t);
for(const t of ['Two tiers. No nut allergies.',"She's not allergic to anything.",'No allergies!','There are no food allergies','Allergies: none',"We don't have any allergies",'We don’t have any allergies',"No known allergies that I'm aware of",'Feel free to add sprinkles','Free delivery please'])A.equal(read(t),'',t);
console.log('OK: allergy words read correctly');
