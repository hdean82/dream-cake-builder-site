const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const canonical='https://dreamcakebuilder.com';
const origins=new Set([canonical,'https://www.dreamcakebuilder.com','https://dream-cake-builder-app.hdean82.chatgpt.site']);
const retryWindow=60*60*1000;
const LOGO='https://www.dreamcakebuilder.com/assets/dcb-logo-transparent-609.png';
const SPR=['#f77fbd','#ffd458','#77d8cf','#b798e6','#ffad7d','#6fb6ef'];
const stripe=()=>'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'+SPR.map(c=>'<td bgcolor="'+c+'" height="6" style="height:6px;font-size:1px;line-height:6px">&nbsp;</td>').join('')+'</tr></table>';
const branded=href=>'<!doctype html><html><body style="margin:0;padding:22px 10px;background:#f5edfb;font-family:\'Trebuchet MS\',Arial,sans-serif;color:#472417">'
 +'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="560" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="width:100%;max-width:560px;background:#ffffff;border:1px solid #e6c7df;border-radius:20px;overflow:hidden">'
 +'<tr><td>'+stripe()+'</td></tr><tr><td align="center" bgcolor="#fff8e8" style="padding:18px 20px 12px;background:#fff8e8"><a href="https://www.dreamcakebuilder.com"><img src="'+LOGO+'" width="220" alt="Dream Cake Builder" style="width:220px;max-width:70%;height:auto;border:0"></a></td></tr>'
 +'<tr><td style="padding:24px 26px;font-size:15.5px;line-height:1.6;color:#69575f"><h1 style="margin:0 0 12px;font-size:24px;line-height:1.2;color:#472417">Your Cake Artist Replied</h1>'
 +'<p style="margin:0 0 6px">Your cake artist added a reply to your private cake review.</p>'
 +'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0 6px"><tr><td bgcolor="#b51e72" style="border-radius:12px"><a href="'+href+'" style="display:inline-block;padding:13px 24px;color:#ffffff;font-weight:bold;text-decoration:none">Open Your Cake Review</a></td></tr></table>'
 +'<p style="margin:10px 0 0;color:#8a6a80;font-size:13px">Verify your invited email if prompted.</p></td></tr>'
 +'<tr><td>'+stripe()+'</td></tr></table><p style="margin:14px 0 0;font-size:11.5px;color:#8a6a80;text-align:center">Dream Cake Builder · Made for creative cake artists</p></td></tr></table></body></html>';

export async function handleReplyEmail(request,{configured,lookup,send,recordAcceptance,now=Date.now}){
 const origin=request.headers.get('Origin');
 const headers={'Content-Type':'application/json','Cache-Control':'no-store',Vary:'Origin'};
 if(origins.has(origin)){
  headers['Access-Control-Allow-Origin']=origin;
  headers['Access-Control-Allow-Headers']='authorization, apikey, content-type, x-client-info';
  headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';
 }
 const respond=(status,body)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!origins.has(origin))return respond(403,{status:'forbidden'});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method==='GET')return respond(200,{enabled:configured});
 if(request.method!=='POST')return respond(405,{status:'method'});
 const bearer=request.headers.get('Authorization')||'';
 if(!/^Bearer [\w.-]+$/.test(bearer))return respond(401,{status:'unauthorized'});
 let replyId;
 try{
  const body=await request.text();
  if(body.length>256)return respond(400,{status:'invalid'});
  replyId=JSON.parse(body)?.replyId;
 }catch{return respond(400,{status:'invalid'});}
 if(typeof replyId!=='string'||!uuid.test(replyId))return respond(400,{status:'invalid'});
 replyId=replyId.toLowerCase();
 try{
  const reply=await lookup(bearer,replyId);
  if(reply.status!==200)return respond(reply.status,{status:'unavailable'});
  if(reply.acceptedAt)return respond(200,{status:'accepted'});
  const created=Date.parse(reply.createdAt);
  if(!Number.isFinite(created)||now()-created>=retryWindow)return respond(409,{status:'expired'});
  if(!configured)return respond(200,{status:'not_configured'});
  if(!uuid.test(reply.token))return respond(409,{status:'unavailable'});
  const url=new URL('/client-review.html',canonical);
  url.searchParams.set('review',reply.token);
  const email={
   from:'Dream Cake Builder <hello@dreamcakebuilder.com>',
   to:[reply.recipient],
   reply_to:'support@dreamcakebuilder.com',
   subject:'Your cake artist replied',
   text:'Your cake artist added a reply to your private cake review. Open your review to read it.\n\n'+url.href,
   html:branded(url.href)
  };
  // The retry window is shorter than Resend's 24-hour idempotency window.
  const result=await send(email,'cake-review-reply/'+replyId);
  if(!result.ok)return respond(200,{status:'retry'});
  await recordAcceptance(replyId,reply.owner);
  return respond(200,{status:'accepted'});
 }catch{return respond(200,{status:'retry'});}
}
