import {createClient} from 'npm:@supabase/supabase-js@2.118.0';
import {handleReplyEmail} from './reply-email.mjs';

Deno.serve(request=>handleReplyEmail(request,{
 configured:!!Deno.env.get('RESEND_API_KEY'),
 async lookup(bearer:string,replyId:string){
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{
   global:{headers:{Authorization:bearer}},auth:{persistSession:false,autoRefreshToken:false}
  });
  const auth=await db.auth.getUser(bearer.slice(7));
  const owner=auth.data.user?.id;
  if(auth.error||!owner)return {status:401};
  const reply=await db.from('cake_review_replies').select('review_id,created_at,email_accepted_at').eq('id',replyId).eq('user_id',owner).maybeSingle();
  if(reply.error)throw reply.error;
  if(!reply.data)return {status:404};
  if(reply.data.email_accepted_at)return {status:200,acceptedAt:reply.data.email_accepted_at};
  const review=await db.from('cake_client_reviews').select('id,token,recipient_email,active,project_id,project_revision')
   .eq('id',reply.data.review_id).eq('user_id',owner).maybeSingle();
  if(review.error)throw review.error;
  const row=review.data;
  if(!row?.active||!row.recipient_email||!row.project_id)return {status:409};
  const [project,latest]=await Promise.all([
   db.from('cake_projects').select('revision').eq('id',row.project_id).eq('owner_id',owner).is('archived_at',null).maybeSingle(),
   db.from('cake_client_reviews').select('id').eq('project_id',row.project_id).eq('user_id',owner)
    .order('created_at',{ascending:false}).limit(1).maybeSingle()
  ]);
  if(project.error||latest.error)throw project.error||latest.error;
  if(!project.data||project.data.revision!==row.project_revision||latest.data?.id!==row.id)return {status:409};
  return {status:200,recipient:row.recipient_email,token:row.token,createdAt:reply.data.created_at,owner};
 },
 async recordAcceptance(replyId:string,owner:string){
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{
   auth:{persistSession:false,autoRefreshToken:false}
  });
  const result=await db.from('cake_review_replies').update({email_accepted_at:new Date().toISOString()})
   .eq('id',replyId).eq('user_id',owner).is('email_accepted_at',null);
  if(result.error)throw result.error;
 },
 send(payload:object,key:string){
  return fetch('https://api.resend.com/emails',{
   method:'POST',signal:AbortSignal.timeout(8000),
   headers:{Authorization:'Bearer '+Deno.env.get('RESEND_API_KEY'),'Content-Type':'application/json','Idempotency-Key':key},
   body:JSON.stringify(payload)
  });
 }
}));
