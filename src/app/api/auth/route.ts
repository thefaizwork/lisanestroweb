import { NextResponse } from 'next/server';
import { equal,issueSession,sessionCookie,sameOrigin } from '@/lib/auth';
import { clientKey,createLimiter } from '@/lib/rate-limit';

const WINDOW_MS = 15 * 60 * 1000;
// Failed attempts per client, plus a higher global cap because the client key comes from a spoofable header.
const perClient = createLimiter(10, WINDOW_MS);
const global = createLimiter(50, WINDOW_MS);
const GLOBAL_KEY = 'all';

export async function POST(request:Request) {
  if(!sameOrigin(request))return NextResponse.json({error:'Invalid origin'},{status:403});
  const client=clientKey(request);
  if(perClient.blocked(client)||global.blocked(GLOBAL_KEY))return NextResponse.json({error:'Too many attempts. Try in 15 minutes.'},{status:429});
  const adminPassword=process.env.ADMIN_PASSWORD;
  if(!adminPassword)return NextResponse.json({error:'Set ADMIN_PASSWORD in .env.local before signing in.'},{status:503});
  let body: unknown;
  try { body=await request.json(); } catch { return NextResponse.json({error:'Invalid request body'},{status:400}); }
  const password=body && typeof body==='object' && 'password' in body ? body.password : undefined;
  if(typeof password!=='string'||!equal(password,adminPassword)){
    perClient.hit(client);global.hit(GLOBAL_KEY);
    return NextResponse.json({error:'Incorrect password'},{status:401});
  }
  perClient.reset(client);
  const response=NextResponse.json({ok:true});
  response.cookies.set(sessionCookie,issueSession(),{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:28800});
  return response;
}

export async function DELETE(request:Request) {
  if(!sameOrigin(request))return new Response(null,{status:403});
  const response=NextResponse.json({ok:true});
  response.cookies.delete(sessionCookie);
  return response;
}
