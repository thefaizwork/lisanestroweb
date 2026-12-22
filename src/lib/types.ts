import { z } from 'zod';
export const creativeCategories = ['Banners', 'Logos', 'Shorts', 'Long Videos'] as const;
export type CreativeCategory = typeof creativeCategories[number];
export const projectSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9-]+$/), title: z.string().min(1).max(180),
  client: z.string().max(180).default(''), category: z.enum(creativeCategories).default('Banners'),
  year: z.string().max(30).default(''), description: z.string().max(3000).default(''),
  services: z.array(z.string().max(100)).default([]), src: z.string(), type: z.enum(['image','video']),
  width: z.number().positive(), height: z.number().positive(), poster: z.string().optional(),
  variants: z.array(z.object({src:z.string(),width:z.number(),format:z.string()})).default([]),
  original: z.string().optional(), featured: z.boolean().default(false), order:z.number().default(0),
  published:z.boolean().default(false), externalLink:z.union([z.literal(''),z.url().refine(v => /^https?:\/\//.test(v))]).default(''),
  demo:z.boolean().default(false), animated:z.boolean().default(false),
});
export type Project = z.infer<typeof projectSchema>;
