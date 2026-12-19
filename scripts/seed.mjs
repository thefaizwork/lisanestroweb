import {mkdir,writeFile,access,copyFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const root=process.cwd();await mkdir('public/studies',{recursive:true});await mkdir('data',{recursive:true});
const studies=[
 ['Chromatic instinct','Brand identity',1000,1200,'#f2ddd9','#b92155','CHROMATIC','INSTINCT'],
 ['A mark in motion','Motion',960,960,'#153f69','#f8eece','IN GOOD','MOTION'],
 ['Ways of seeing','Digital',1200,900,'#dbe6eb','#174466','WAYS OF','SEEING'],
 ['Form follows feeling','Design',800,1000,'#f9af70','#832544','FORM','FEELING'],
 ['Between frames','Motion',700,1050,'#182334','#f5f0e7','BETWEEN','FRAMES'],
 ['An open system','Digital',1000,700,'#d6dfcf','#304b3e','OPEN','SYSTEM'],
 ['A different frequency','Motion',700,900,'#b3c6dd','#182334','DIFFERENT','FREQUENCY'],
 ['Soft signal','Design',800,800,'#edccdd','#8a2c52','SOFT','SIGNAL'],
 ['Notes on curiosity','Design',900,1200,'#e9e4da','#182334','STAY','CURIOUS'],
 ['Outside the ordinary','Brand identity',1000,700,'#1b314c','#f3e8d6','OUTSIDE','ORDINARY'],
 ['Room to experiment','Digital',800,1000,'#e3edf0','#0566a2','ROOM TO','EXPERIMENT'],
 ['In good company','Brand identity',1000,1000,'#dfe3bc','#405033','GOOD','COMPANY'],
];
const projects=[];
for(let i=0;i<studies.length;i++){
 const [title,category,width,height,bg,ink,line1,line2]=studies[i];const id=`study-${i}`;let src=`/studies/${id}.svg`,type='image',poster;
 const shapes=i%3===0?`<g fill="none" stroke="${ink}" stroke-width="1.5" opacity=".65">${Array.from({length:18},(_,n)=>`<ellipse cx="${width*.5}" cy="${height*.47}" rx="${80+n*13}" ry="${150+n*9}" transform="rotate(${n*5} ${width*.5} ${height*.47})"/>`).join('')}</g>`:i%3===1?`<g fill="${ink}">${Array.from({length:7},(_,n)=>`<rect x="${width*.14+n*width*.1}" y="${height*.2+n*12}" width="${width*.065}" height="${height*.48-n*18}" rx="${width*.032}"/>`).join('')}</g>`:`<g fill="none" stroke="${ink}" stroke-width="${width*.035}">${Array.from({length:4},(_,n)=>`<circle cx="${width*(.28+(n%2)*.44)}" cy="${height*(.27+Math.floor(n/2)*.28)}" r="${width*.14}"/>`).join('')}</g>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${bg}"/><text x="${width*.06}" y="${height*.065}" fill="${ink}" font-family="Arial,sans-serif" font-size="${width*.017}" letter-spacing="2">LISAN ESTRO / STUDIO EXPLORATIONS</text>${shapes}<g fill="${ink}" font-family="Arial,sans-serif" font-weight="700" font-size="${width*.082}" letter-spacing="-4"><text x="${width*.06}" y="${height*.84}">${line1}</text><text x="${width*.06}" y="${height*.92}">${line2}</text></g></svg>`;
 await writeFile(`public/studies/${id}.svg`,svg);
 if(i===1){src='/brand/logo.png';}
 projects.push({id,title,category,year:'2026',client:'',description:i<3?['An exploration of color, rhythm, and an identity that refuses to stand still.','The Lisan Estro monogram. Energy, texture, and a little creative friction.','A visual study in repetition, interaction, and unexpected perspectives.'][i]:'An independent studio exploration.',services:[],src,type,width:i===1?1024:width,height:i===1?1536:height,poster,variants:[],featured:i<3,order:i,published:true,externalLink:'',demo:true,animated:false});
}
try{await access('data/projects.json');console.log('Existing portfolio preserved; study assets refreshed.');}catch{await writeFile('data/projects.json',JSON.stringify(projects,null,2));console.log('Seeded 12 clearly labeled studio studies.');}
await mkdir('data/test-fixtures',{recursive:true});
for(const [name,size] of [['landscape','640x360'],['portrait','360x640']]){
 const out=path.join(root,'data/test-fixtures',`${name}.mp4`);try{await access(out);}catch{execFileSync(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i',`gradients=size=${size}:rate=24:c0=0x0566a2:c1=0xbb245d:c2=0xf4ab59:duration=4:speed=0.1`,'-t','4','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',out]);}}
await copyFile('data/test-fixtures/landscape.mp4','public/studies/chromatic-motion.mp4');
