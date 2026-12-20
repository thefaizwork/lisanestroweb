import { mkdir,writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { dataDir } from '@/lib/store';
import { sameOrigin } from '@/lib/auth';
const schema=z.object({name:z.string().trim().min(2).max(120),email:z.email().max(254),message:z.string().trim().min(10).max(5000),website:z.string().max(0).optional()});
const recent=new Map<string,{count:number;until:number}>();
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'Invalid request'},{status:403});
 const key=request.headers.get('x-forwarded-for')?.split(',')[0]||'local';const entry=recent.get(key);
 if(entry&&entry.until>Date.now()&&entry.count>=5)return Response.json({error:'Please try again later.'},{status:429});
 try{const raw=await request.text();if(raw.length>12000)return Response.json({error:'Message too long'},{status:413});const result=schema.safeParse(JSON.parse(raw));if(!result.success)return Response.json({error:'Enter a name, valid email and a message of at least 10 characters.'},{status:400});
 const id=crypto.randomUUID();const dir=path.join(dataDir,'inquiries');await mkdir(dir,{recursive:true});await writeFile(path.join(dir,`${id}.json`),JSON.stringify({...result.data,id,createdAt:new Date().toISOString()}),{flag:'wx'});recent.set(key,{count:entry&&entry.until>Date.now()?entry.count+1:1,until:Date.now()+900000});return Response.json({ok:true});
 }catch{return Response.json({error:'Could not save your message. Please try again.'},{status:500});}
}
