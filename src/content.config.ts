import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  status: z.enum(['published', 'draft']).default('published'),
  tags: z.array(z.string()).default([]),
});

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: writing,
});

const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
  schema: writing,
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    /** One italic line under the title. */
    summary: z.string(),
    /** Short paragraph shown on the Projects list and at the top of the project page. */
    description: z.string().optional(),
    /** Optional one-line callout under the description (blue, with a left rule). */
    highlight: z.string().optional(),
    year: z.string(),
    /** Main language, shown in the meta line (e.g. "TypeScript"). */
    language: z.string().optional(),
    status: z.enum(['active', 'wip', 'shipped', 'archived']),
    order: z.number(),
    /** Stack: shown as chips on the list and in the project page header. */
    tags: z.array(z.string()).default([]),
    /** Topics: small labels at the end of the project page. */
    topics: z.array(z.string()).default([]),
    url: z.string().optional(),
    repo: z.string().optional(),
    /** Path under /public (or a URL) to a case study, e.g. the full PDF deck. */
    caseStudy: z.string().optional(),
    /** Path under /public, e.g. /projects/foo.png. Falls back to a generated preview. */
    image: z.string().optional(),
    /** Path under /public to a short muted .mp4 preview; plays while on screen (image = poster). */
    video: z.string().optional(),
    /** Hidden from the site while true. */
    draft: z.boolean().default(false),
  }),
});

const books = defineCollection({
  loader: glob({ base: './src/content/books', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    status: z.enum(['reading', 'finished', 'queued']),
    order: z.number(),
    cover: z.string().optional(),
    /** Accent colour for the generated cover when no image is given. */
    color: z.string().default('#d9d4c7'),
  }),
});

export const collections = { blog, notes, projects, books };
