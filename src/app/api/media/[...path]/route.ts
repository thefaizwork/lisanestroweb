import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import path from 'node:path';
import { dataDir } from '@/lib/store';
export const runtime='nodejs';
const mime:Record<string,string>={'.mp4':'video/mp4','.webm':'video/webm','.gif':'image/gif','.webp':'image/webp','.avif':'image/avif','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png'};
export async function GET(request:Request,context:{params:Promise<{path:string[]}>}){try{const parts=(await context.params).path;if(parts.length!==2||parts.some(p=>!/^[a-zA-Z0-9.-]+$/.test(p)||p.includes('..')))return new Response(null,{status:404});const file=path.join(dataDir,'media',...parts);const {size}=await stat(file);let start=0,end=size-1;const range=request.headers.get('range');if(range){const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});if(!match[1])start=Math.max(0,size-Number(match[2]));else{start=Number(match[1]);if(match[2])end=Math.min(Number(match[2]),size-1);}if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});}
const headers:Record<string,string>={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'};if(range)headers['Content-Range']=`bytes ${start}-${end}/${size}`;return new Response(Readable.toWeb(createReadStream(file,{start,end})) as ReadableStream,{status:range?206:200,headers});}catch{return new Response(null,{status:404});}}
