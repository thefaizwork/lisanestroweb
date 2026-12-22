import { NextResponse } from 'next/server';
import { equal,issueSession,sessionCookie,sameOrigin } from '@/lib/auth';
const attempts = new Map<string,{count:number;until:number}>();
export async function POST(request:Request) {
 if(!sameOrigin(request))return NextResponse.json({error:'Invalid origin'},{status:403});
 const key='login'; const attempt=attempts.get(key); if(attempt&&attempt.until>Date.now()&&attempt.count>=10)return NextResponse.json({error:'Too many attempts. Try in 15 minutes.'},{status:429});
 if(!process.env.ADMIN_PASSWORD)return NextResponse.json({error:'Set ADMIN_PASSWORD in .env.local before signing in.'},{status:503});
 let body: unknown; try { body=await request.json(); } catch { return NextResponse.json({error:'Invalid request body'},{status:400}); } const password=body && typeof body==='object' && 'password' in body ? body.password : undefined; if(typeof password!=='string'||!equal(password,process.env.ADMIN_PASSWORD)){attempts.set(key,{count:attempt&&attempt.until>Date.now()?attempt.count+1:1,until:Date.now()+900000});return NextResponse.json({error:'Incorrect password'},{status:401});}
 attempts.delete(key);const response=NextResponse.json({ok:true});response.cookies.set(sessionCookie,issueSession(),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:28800});return response;
}
export async function DELETE(request:Request) {if(!sameOrigin(request))return new Response(null,{status:403}); const response=NextResponse.json({ok:true});response.cookies.delete(sessionCookie);return response;}

