import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getProjects,mutateProjects } from '@/lib/store';
import { AuthError,requireAdmin,authenticated } from '@/lib/auth';
import { projectSchema } from '@/lib/types';
export const dynamic='force-dynamic';
export async function GET(request:Request) {const admin=new URL(request.url).searchParams.has('admin')&&await authenticated();return NextResponse.json((await getProjects()).filter(p=>admin||p.published).map(p=>admin?p:{...p,original:undefined}),{headers:{'Cache-Control':'no-store'}});}
export async function PATCH(request:Request) {try{await requireAdmin(request); const body=await request.json(); if(!Array.isArray(body))throw new Error('Expected project list');const edits=projectSchema.array().parse(body);const result=await mutateProjects(existing=>edits.map(edit=>{const original=existing.find(p=>p.id===edit.id);if(!original)throw new Error('Unknown project');return {...original,title:edit.title,client:edit.client,category:edit.category,year:edit.year,description:edit.description,services:edit.services,featured:edit.featured,order:edit.order,published:edit.published,externalLink:edit.externalLink};}));revalidatePath('/');return NextResponse.json(result);}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Save failed'},{status:e instanceof AuthError?e.status:400});}}
