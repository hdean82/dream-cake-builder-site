/* Texts from a bakery's own number (Texting First, Dec 23). One copy of the words and the rules, read by Orders (shop.html), the order form (request.html)
   and the sender (tools/edge-functions/shop-text). Change a word here and all three follow. No lookbehind and no line comments inside one-line functions. */
(function(g){
var KINDS=[
 ["quote","Quote Ready","Right when you send a quote.","Hi {first}, it's {from}! Your cake quote is ready. Take a look here: {link}"],
 ["due","Payment Due","2 days before it is due, only if it is not paid.","Hi {first}, it's {from}! Your payment of {amount} is due {due}. You can pay here: {link}"],
 ["details","Check Delivery Details","7 days before a delivery.","Hi {first}, it's {from}! Your delivery is coming up {date}. Please check your address, time and who to call that day: {link}"],
 ["pickup","Pickup Reminder","The day before, at 10 AM.","Hi {first}, it's {from}! Your cake will be ready for pickup tomorrow, {date}, at {time}. See you then!"],
 ["deliver","Delivery Reminder","The day before, at 10 AM. Asks them to reply YES.","Hi {first}, it's {from}! We'll deliver your cake tomorrow, {date}, around {time} to {address}. Reply YES to confirm, or tell me what changed."],
 ["way","On My Way","When you tap On My Way in Delivery Day.","Hi {first}, it's {me}! I'm on my way with your cake and should be there around {time}."],
 ["delivered","Delivered","When you mark a delivery delivered.","Hi {first}, your cake has been delivered! Thank you for choosing {bakery}."]];
var TOKENS=[["first","First Name"],["from","You and Your Bakery"],["bakery","Bakery Name"],["date","Date"],["time","Time"],["due","Due Date"],["amount","Amount"],["address","Address"],["link","Link"]];
var NEEDS={quote:["link"],details:["link"]};
var STOPLINE="Reply STOP to stop texts.",own=function(o,k){return !!o&&Object.prototype.hasOwnProperty.call(o,k)};
function clean(s,n){return String(s==null?"":s).replace(/[\u2018\u2019\u02bc]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,"-").replace(/\u2026/g,"...").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00a0]/g," ").slice(0,n||1000)}
function words(set,kind){var w=set&&own(set.words,kind)?clean(set.words[kind],400).trim():"";return w||(KINDS.filter(function(k){return k[0]===kind})[0]||[])[3]||""}
/* A missing time, address or link takes its little phrase with it, so nobody gets "around  to". */
function fill(kind,v,set){var t=words(set,kind),q=function(x,n){return clean(x,n||80).replace(/[{}\n]/g," ").replace(/ +/g," ").trim()},b=q(v.bakery)||"your cake artist",n=q(v.name,40);
 if(!q(v.time))t=t.replace(/,? (?:and should be there )?(?:at|around|about|by) \{time\}/g,"");
 if(!q(v.address,160))t=t.replace(/ (?:to|at) \{address\}/g,"");
 if(!q(v.link,200))t=t.replace(/[^.!?\n]*\{link\}[.!]?/g,"");
 var M={first:q(v.first,40)||"there",from:n?n+" with "+b:b,me:n||b,bakery:b,date:q(v.date),time:q(v.time),due:q(v.due),amount:q(v.amount),address:q(v.address,160),link:q(v.link,200)};
 return t.replace(/\{([a-z]+)\}/g,function(a,k){return own(M,k)?M[k]:""}).replace(/ +/g," ").replace(/ ([.,!?])/g,"$1").trim().slice(0,600)}
function phone(p){var d=String(p||"").replace(/\D/g,"");if(/^1[2-9]\d{9}$/.test(d))d=d.slice(1);return /^[2-9]\d{9}$/.test(d)?"+1"+d:""}
function lead(t){return String(t||"").trim().toLowerCase().replace(/[^a-z\s]/g," ").replace(/\s+/g," ").trim()}
/* Whole-message words only, the same ones the phone companies use. */
function isStop(t){return /^(stop|stopall|stop all|unsubscribe|cancel|end|quit|revoke|optout|opt out)$/.test(lead(t))}
function isStart(t){return /^(start|unstop)$/.test(lead(t))}
/* YES to a delivery: a plain yes only. "Yes but come at 3" is an answer to read, not a yes. */
function isYes(t){return /^(yes|y|yep|yes please|yes thank you|yes thanks|yes confirmed|yes i confirm|confirm|confirmed|yes confirm)$/.test(lead(t))&&!/\d|\?/.test(String(t))}
function on(set,kind){return !(set&&set.on&&set.on[kind]===false)}
function limit(set){var n=set&&set.limit!=null&&set.limit!==""?Math.floor(+set.limit):300;return n>=0?Math.min(n,1000):300}
/* Phone companies bill in parts: 160 plain letters, 153 each when longer. */
function parts(t){t=String(t||"");var plain=/^[\n\r -~\u00a3\u00a5\u00e8\u00e9\u00f9\u00ec\u00f2\u00c7\u00d8\u00f8\u00c5\u00e5\u00c6\u00e6\u00df\u00c9\u00c4\u00d6\u00d1\u00dc\u00a7\u00bf\u00e4\u00f6\u00f1\u00fc\u00e0\u00a1]*$/.test(t),a=plain?160:70,b=plain?153:67;return t.length<=a?1:Math.ceil(t.length/b)}
function consent(biz){return (clean(biz,80).trim()||"This bakery")+" will text you about your quote, payments, and pickup or delivery, about 3 to 8 texts an order. No ads. Message and data rates may apply. Reply STOP to stop or HELP for help. You can order without this."}
g.DCBTexts={KINDS:KINDS,TOKENS:TOKENS,NEEDS:NEEDS,STOPLINE:STOPLINE,words:words,fill:fill,phone:phone,isStop:isStop,isStart:isStart,isYes:isYes,on:on,limit:limit,parts:parts,consent:consent,clean:clean};
})(typeof globalThis!=="undefined"?globalThis:window);
