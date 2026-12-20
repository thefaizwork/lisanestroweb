import 'server-only';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { projectSchema, type Project } from './types';
import bundledProjects from '../../data/projects.json';
export const dataDir = path.resolve(process.env.DATA_DIR || './data');
const publishedSnapshot = projectSchema.array().parse(bundledProjects).sort((a,b)=>a.order-b.order);
let queue: Promise<unknown> = Promise.resolve();
export async function getProjects(): Promise<Project[]> {
  try { return projectSchema.array().parse(JSON.parse(await readFile(path.join(dataDir,'projects.json'),'utf8'))).sort((a,b)=>a.order-b.order); }
  catch(error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return publishedSnapshot; throw error; }
}
export async function mutateProjects(fn:(projects:Project[])=>Project[]) {
  const task = queue.then(async()=>{const next = projectSchema.array().parse(fn(await getProjects())); await mkdir(dataDir,{recursive:true}); const temp = path.join(dataDir,`projects-${crypto.randomUUID()}.tmp`); await writeFile(temp,JSON.stringify(next,null,2)); await rename(temp,path.join(dataDir,'projects.json')); return next;});
  queue = task.catch(()=>{}); return task;
}
