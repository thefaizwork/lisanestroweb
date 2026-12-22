import 'server-only';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { creativeCategories, projectSchema, type Project } from './types';
import bundledProjects from '../../data/projects.json';
export const dataDir = path.resolve(process.env.DATA_DIR || './data');
const publishedSnapshot = projectSchema.array().parse(bundledProjects).sort((a,b)=>a.order-b.order);
const snapshotCategories = new Map(publishedSnapshot.map(project => [project.id, project.category]));
function readProjectList(value: unknown): Project[] {
  if (!Array.isArray(value)) return projectSchema.array().parse(value);
  const projects = value.flatMap((entry: unknown) => {
    if (!entry || typeof entry !== 'object') return [entry];
    const project = entry as Record<string, unknown>;
    if (project.genre === 'Technology') return [];
    if (creativeCategories.some(category => category === project.category)) return [project];
    const legacy = String(project.category ?? '');
    if (/technology|development|web design|software|web application|automation|ui\/ux/i.test(legacy)) return [];
    const label = `${project.title ?? ''} ${legacy}`;
    const category = snapshotCategories.get(String(project.id)) ?? (
      /long[ -]?(form|video)/i.test(label) ? 'Long Videos' :
      /banner|graphic design|campaign/i.test(label) ? 'Banners' :
      /logo|brand identity/i.test(label) ? 'Logos' :
      project.type === 'video' ? 'Shorts' : 'Banners'
    );
    return [{ ...project, category }];
  });
  return projectSchema.array().parse(projects);
}
let queue: Promise<unknown> = Promise.resolve();
export async function getProjects(): Promise<Project[]> {
  try { return readProjectList(JSON.parse(await readFile(path.join(dataDir,'projects.json'),'utf8'))).sort((a,b)=>a.order-b.order); }
  catch(error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return publishedSnapshot; throw error; }
}
export async function mutateProjects(fn:(projects:Project[])=>Project[]) {
  const task = queue.then(async()=>{const next = projectSchema.array().parse(fn(await getProjects())); await mkdir(dataDir,{recursive:true}); const temp = path.join(dataDir,`projects-${crypto.randomUUID()}.tmp`); await writeFile(temp,JSON.stringify(next,null,2)); await rename(temp,path.join(dataDir,'projects.json')); return next;});
  queue = task.catch(()=>{}); return task;
}
