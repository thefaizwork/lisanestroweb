import 'server-only';
import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
export const sessionCookie = 'le-session';
const devSecret = randomBytes(32).toString('hex');
function secret() { const value=process.env.SESSION_SECRET; if(!value && process.env.NODE_ENV==='production') throw new Error('SESSION_SECRET is required'); return value || devSecret; }
export function equal(a:string,b:string) {const x=Buffer.from(a),y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y);}
export function issueSession() {const expiry=String(Date.now()+8*60*60*1000); return `${expiry}.${createHmac('sha256',secret()).update(expiry).digest('hex')}`;}
export async function authenticated() {const token=(await cookies()).get(sessionCookie)?.value; if(!token)return false; const [expiry,signature]=token.split('.'); if(!expiry||!signature||Number(expiry)<Date.now())return false; return equal(signature,createHmac('sha256',secret()).update(expiry).digest('hex'));}
export function sameOrigin(request:Request) { const origin=request.headers.get('origin'); if(!origin)return false; try { const parsed=new URL(origin); return parsed.host===request.headers.get('host') && ['http:','https:'].includes(parsed.protocol); } catch { return false; } }
export class AuthError extends Error { constructor(message:string, readonly status:number) { super(message); } }
export async function requireAdmin(request:Request) {if(!sameOrigin(request))throw new AuthError('Invalid origin',403); if(!await authenticated())throw new AuthError('Unauthorized',401);}
