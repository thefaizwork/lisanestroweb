import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { Readable } from 'node:stream';
import { createWriteStream } from 'node:fs';
import { mkdir,rm } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
import busboy from 'busboy';
import { AuthError,requireAdmin } from '@/lib/auth';
import { dataDir,mutateProjects } from '@/lib/store';
import { processMedia } from '@/lib/process-media';
import { projectSchema } from '@/lib/types';
export const runtime='nodejs';
export const maxDuration=1800;
let processing=false;
export async function POST(request:Request){
 let originalPath='';let id='';
 try{await requireAdmin(request);if(processing)return NextResponse.json({error:'Another upload is processing. Try again shortly.'},{status:409});processing=true;
 id=crypto.randomUUID();await mkdir(path.join(dataDir,'originals'),{recursive:true});
 let original='',name='',extension='',limited=false;const tasks:Promise<void>[]=[];
 const parser=busboy({headers:Object.fromEntries(request.headers),limits:{files:1,fileSize:Number(process.env.MAX_UPLOAD_MB||1024)*1024*1024,fields:0}});
 parser.on('file',(_field,file,info)=>{name=info.filename || 'upload';extension=path.extname(name).slice(1).toLowerCase();if(!['mp4','webm','gif','jpg','jpeg','png','webp','avif'].includes(extension)){file.resume();return;}original=`${id}.${extension}`;originalPath=path.join(dataDir,'originals',original);file.on('limit',()=>{limited=true;});tasks.push(pipeline(file,createWriteStream(originalPath,{flags:'wx'})));});
 if(!request.body)throw new Error('Missing file');
 await pipeline(Readable.fromWeb(request.body as Parameters<typeof Readable.fromWeb>[0]),parser);await Promise.all(tasks);if(limited)throw new Error('File exceeds upload size limit');if(!original)throw new Error('Choose a supported image or video');
 const media=await processMedia(id,original,extension);const project=projectSchema.parse({id,title:path.basename(name,path.extname(name)),original,...media,category:media.type==='video'?'Shorts':'Banners',year:String(new Date().getFullYear())});await mutateProjects(projects=>[...projects,{...project,order:projects.length}]);revalidatePath('/');return NextResponse.json(project);
 }catch(error){if(originalPath)await rm(originalPath,{force:true});if(id)await rm(path.join(dataDir,'media',id),{force:true,recursive:true});return NextResponse.json({error:error instanceof Error?error.message:'Upload failed'},{status:error instanceof AuthError?error.status:400});}finally{if(id)processing=false;}
}

