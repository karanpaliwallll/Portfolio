import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = (CollectionEntry<'blog'> | CollectionEntry<'notes'>) & { kind: 'blog' | 'note' };

export function readingTime(body = ''): number {
  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

// Drafts stay hidden everywhere (dev too), so the site shows exactly what ships.
const visible = ({ data }: { data: { status: string } }) =>
  data.status === 'published';

export async function getPosts(): Promise<Post[]> {
  const [blog, notes] = await Promise.all([getCollection('blog', visible), getCollection('notes', visible)]);
  return [
    ...blog.map((p) => ({ ...p, kind: 'blog' as const })),
    ...notes.map((p) => ({ ...p, kind: 'note' as const })),
  ].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getProjects() {
  return (await getCollection('projects', ({ data }) => !data.draft)).sort((a, b) => a.data.order - b.data.order);
}

export async function getBooks() {
  return (await getCollection('books')).sort((a, b) => a.data.order - b.data.order);
}

export const postHref = (p: Post) => `/writing/${p.id}`;

/** "owner/name" for a GitHub URL, else the given fallback. */
export function repoLabel(repo: string | undefined, fallback: string): string {
  const m = repo?.match(/github\.com\/([^/]+\/[^/?#]+)/);
  return m ? m[1] : fallback;
}
