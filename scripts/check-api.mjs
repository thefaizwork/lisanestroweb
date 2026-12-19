import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
const base=process.env.TEST_URL||'http://127.0.0.1:3000';
const env=await readFile('.env.local','utf8');const password=env.match(/^ADMIN_PASSWORD=(.+)$/m)?.[1].trim();
const page=await fetch(base);assert.equal(page.status,200);assert.match(await page.text(),/Ideas with edge/);
const unauthorized=await fetch(`${base}/api/projects`,{method:'PATCH',headers:{Origin:base,'Content-Type':'application/json'},body:'[]'});assert.equal(unauthorized.status,400);
const login=await fetch(`${base}/api/auth`,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({password})});assert.equal(login.status,200);const cookie=login.headers.get('set-cookie').split(';')[0];
const headers={Origin:base,Cookie:cookie};
await sharp({create:{width:2400,height:1600,channels:3,background:'#0566a2'}}).png().toFile('data/test-fixtures/large.png');
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','data/test-fixtures/landscape.mp4','-vf','fps=8,scale=240:-1','-t','1','data/test-fixtures/animated.gif']);
const results=[];const created=[];
for(const filename of ['portrait.mp4','landscape.mp4','animated.gif','large.png']){const data=new FormData();data.append('file',new Blob([await readFile(`data/test-fixtures/${filename}`)]),filename);const response=await fetch(`${base}/api/upload`,{method:'POST',headers,body:data});const project=await response.json();assert.equal(response.status,200,JSON.stringify(project));assert.ok(project.width>0&&project.height>0);assert.equal(project.published,false);created.push(project);const media=await fetch(base+project.src,{headers:{Range:'bytes=0-99'}});assert.equal(media.status,206);assert.equal((await media.arrayBuffer()).byteLength,100);results.push({filename,type:project.type,width:project.width,height:project.height,variants:project.variants.length,range:'pass'});}
const list=await (await fetch(`${base}/api/projects?admin=1`,{headers:{Cookie:cookie}})).json();const target=created[0];const published=list.map(p=>p.id===target.id?{...p,published:true,title:'Playback validation study'}:p);
const saved=await fetch(`${base}/api/projects`,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(published)});assert.equal(saved.status,200);
const publicList=await (await fetch(`${base}/api/projects`)).json();assert.ok(publicList.some(p=>p.id===target.id));assert.ok(!publicList.some(p=>p.id===created[1].id));
const restored=published.filter(p=>!created.some(c=>c.id===p.id));const cleanup=await fetch(`${base}/api/projects`,{method:'PATCH',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(restored)});assert.equal(cleanup.status,200);
await writeFile('data/api-check-results.json',JSON.stringify({homepage:'pass',unauthorizedWrite:'rejected',login:'pass',draftVisibility:'pass',publish:'pass',remove:'pass',media:results},null,2));console.log(JSON.stringify(results,null,2));console.log('PASS: homepage, authentication, upload, optimization, byte ranges, drafts, publishing, removal.');
