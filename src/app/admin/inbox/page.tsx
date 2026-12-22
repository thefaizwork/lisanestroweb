import { authenticated } from '@/lib/auth';
import { dataDir } from '@/lib/store';
import { readdir,readFile } from 'node:fs/promises';
import path from 'node:path';
import { redirect } from 'next/navigation';
import Link from 'next/link';
export const dynamic='force-dynamic';
export default async function Inbox(){if(!await authenticated())redirect('/admin');const dir=path.join(dataDir,'inquiries');let files:string[]=[];try{files=await readdir(dir);}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
 const messages=await Promise.all(files.filter(f=>/^[a-f0-9-]+\.json$/.test(f)).map(async f=>JSON.parse(await readFile(path.join(dir,f),'utf8')) as {kind?:'brief'|'call';name:string;email:string;message:string;date?:string;time?:string;timezone?:string;createdAt:string}));
 return <main className="admin-shell"><Link href="/admin" className="eyebrow">← Studio manager</Link><h1>Contact inquiries</h1>{messages.length?messages.sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map((m,i)=><article className="inquiry" key={i}><h2>{m.name}</h2>{m.kind==='call'&&<p><strong>Call request:</strong> {m.date} at {m.time} ({m.timezone||'timezone unknown'})</p>}<p>{m.email}</p><small>{new Date(m.createdAt).toLocaleString()}</small><p style={{whiteSpace:'pre-wrap'}}>{m.message}</p></article>):<p>No inquiries yet.</p>}</main>;
}
