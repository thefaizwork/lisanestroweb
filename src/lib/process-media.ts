import 'server-only';
import sharp from 'sharp';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { dataDir } from './store';
import type { Project } from './types';
const exec=promisify(execFile);
export async function processMedia(id:string,original:string,extension:string):Promise<Pick<Project,'src'|'type'|'width'|'height'|'poster'|'variants'|'animated'>> {
 const directory=path.join(dataDir,'media',id);await mkdir(directory,{recursive:true});
 const url=(name:string)=>`/api/media/${id}/${name}`;
 const input=path.join(dataDir,'originals',original);
 let video=['mp4','webm'].includes(extension);let animated=false;
 if(!video){const meta=await sharp(input,{animated:true}).metadata(); animated=(meta.pages||1)>1;
  const width=meta.width!,height=meta.pageHeight||meta.height!;
  if(animated && (meta.hasAlpha || extension!=='gif')){const filename=`animated.${extension}`;await copyFile(input,path.join(directory,filename));await sharp(input).resize({width:640,withoutEnlargement:true}).webp().toFile(path.join(directory,'poster.webp'));return {src:url(filename),type:'image',width,height,poster:url('poster.webp'),variants:[],animated:true};}
  if(!animated){const variants:Project['variants']=[];const sizes=[480,960,1600].filter(v=>v<width);sizes.push(Math.min(width,2200));for(const size of sizes){for(const format of ['webp','avif'] as const){const filename=`${size}.${format}`;await sharp(input).rotate().resize({width:size,withoutEnlargement:true})[format]({quality:format==='avif'?65:84}).toFile(path.join(directory,filename));variants.push({src:url(filename),width:size,format});}}
   const rotated=await sharp(input).rotate().toBuffer({resolveWithObject:true});
   return {src:variants.filter(v=>v.format==='webp').at(-1)!.src,type:'image',width:rotated.info.width,height:rotated.info.height,variants,animated:false};}
  video=true;
 }
 if(video){const probe=await exec(process.env.FFPROBE_PATH||'ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height:stream_tags=rotate:stream_side_data=rotation','-of','json',input],{timeout:30000});const stream=JSON.parse(probe.stdout).streams[0];if(!stream?.width||!stream.height)throw new Error('No readable video stream');const rotation=Math.abs(Number(stream.side_data_list?.[0]?.rotation||stream.tags?.rotate||0))%180;const width=rotation?stream.height:stream.width,height=rotation?stream.width:stream.height;
 const variants:Project['variants']=[];for(const size of [640,1280]){const filename=`${size}.mp4`;await exec(process.env.FFMPEG_PATH||'ffmpeg',['-y','-i',input,'-map','0:v:0','-map','0:a?','-vf',`scale='min(${size},iw)':-2`,'-c:v','libx264','-preset','fast','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','128k',path.join(directory,filename)],{timeout:1800000,maxBuffer:8*1024*1024});variants.push({src:url(filename),width:Math.min(size,width),format:'mp4'});if(width<=size)break;}
 await exec(process.env.FFMPEG_PATH||'ffmpeg',['-y','-i',input,'-frames:v','1','-vf',"scale='min(640,iw)':-2",path.join(directory,'poster.webp')],{timeout:60000});return {src:variants.at(-1)!.src,type:'video',width,height,poster:url('poster.webp'),variants,animated:true};}
 throw new Error('Unsupported media');
}

