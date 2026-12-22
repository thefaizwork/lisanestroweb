import { mkdir,writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { dataDir } from '@/lib/store';
import { sameOrigin } from '@/lib/auth';
import { clientKey,createLimiter } from '@/lib/rate-limit';

const MAX_BODY = 12000;
const schema=z.object({
  kind:z.enum(['brief','call']).default('brief'),
  name:z.string().trim().min(2).max(120),
  email:z.email().max(254),
  message:z.string().trim().max(5000).default(''),
  date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  timezone:z.string().max(64).optional(),
  website:z.string().max(0).optional(),
}).superRefine((value,ctx)=>{
  if(value.kind==='brief'){if(value.message.length<10)ctx.addIssue({code:'custom',path:['message'],message:'Enter a name, valid email and a message of at least 10 characters.'});return;}
  const day=value.date?new Date(`${value.date}T00:00:00Z`):undefined;
  const age=day?(day.getTime()-Date.now())/86400000:NaN;
  // Dates are the visitor's local date, so allow one day of slack either side of UTC.
  if(!day||!value.time||Number.isNaN(age)||age<-2||age>92)ctx.addIssue({code:'custom',path:['date'],message:'Choose a date within the next 90 days and a time for the call.'});
});
// Every attempt counts, valid or not. The global cap bounds disk use when the client key is spoofed.
const perClient=createLimiter(5,15*60*1000);
const global=createLimiter(200,60*60*1000);
const GLOBAL_KEY='all';

export async function POST(request:Request){
  if(!sameOrigin(request))return Response.json({error:'Invalid request'},{status:403});
  const key=clientKey(request);
  if(perClient.blocked(key)||global.blocked(GLOBAL_KEY))return Response.json({error:'Please try again later.'},{status:429});
  perClient.hit(key);global.hit(GLOBAL_KEY);
  if(Number(request.headers.get('content-length')||0)>MAX_BODY)return Response.json({error:'Message too long'},{status:413});
  try{
    const raw=await request.text();
    if(raw.length>MAX_BODY)return Response.json({error:'Message too long'},{status:413});
    const result=schema.safeParse(JSON.parse(raw));
    if(!result.success)return Response.json({error:result.error.issues.find(i=>i.code==='custom')?.message||'Enter a valid name and email, and fill in the required fields.'},{status:400});
    const id=crypto.randomUUID();
    const dir=path.join(dataDir,'inquiries');
    await mkdir(dir,{recursive:true});
    await writeFile(path.join(dir,`${id}.json`),JSON.stringify({...result.data,id,createdAt:new Date().toISOString()}),{flag:'wx'});
    return Response.json({ok:true});
  }catch{return Response.json({error:'Could not save your message. Please try again.'},{status:500});}
}
