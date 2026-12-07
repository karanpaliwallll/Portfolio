import type { APIRoute } from 'astro';
import { site } from '../../../data/site';

export const prerender = false;

type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const env = (k: string): string | undefined => import.meta.env[k] ?? process.env[k];
let cache: { at: number; body: string } | null = null;

const LEVELS: Record<string, Day['level']> = {
  NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4,
};

async function fromGitHub(year: number) {
  const query = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${env('GITHUB_TOKEN')}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio' },
    body: JSON.stringify({
      query,
      variables: { login: site.githubUsername, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` },
    }),
  });
  if (!res.ok) throw new Error('github ' + res.status);
  const json = await res.json();
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  const days: Day[] = cal.weeks.flatMap((w: any) =>
    w.contributionDays.map((d: any) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  return { contributions: cal.totalContributions as number, days, mock: false };
}

// Deterministic fake calendar so the heatmap looks real during local development.
function fromMock(year: number) {
  let seed = year;
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const days: Day[] = [];
  const today = new Date();
  for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
    const future = d > today;
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const r = rand();
    const count = future || r < (weekend ? 0.45 : 0.15) ? 0 : Math.floor(r * r * 22);
    const level = (count === 0 ? 0 : count < 4 ? 1 : count < 9 ? 2 : count < 15 ? 3 : 4) as Day['level'];
    days.push({ date: d.toISOString().slice(0, 10), count, level });
  }
  return { contributions: days.reduce((s, d) => s + d.count, 0), days, mock: true };
}

export const GET: APIRoute = async () => {
  // Short cache so a fresh push shows up within ~10 minutes.
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) {
    return new Response(cache.body, { headers: { 'Content-Type': 'application/json' } });
  }
  const year = new Date().getFullYear();
  let data;
  try {
    if (env('GITHUB_TOKEN')) data = await fromGitHub(year);
    else if (import.meta.env.DEV) data = fromMock(year); // sample calendar on localhost only
    else throw new Error('GITHUB_TOKEN not set');
  } catch {
    // Never show fake numbers on the live site, and don't cache the failure.
    return new Response(JSON.stringify({ error: 'unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
  const body = JSON.stringify({
    username: site.githubUsername,
    year,
    profileUrl: `https://github.com/${site.githubUsername}`,
    ...data,
  });
  cache = { at: Date.now(), body };
  return new Response(body, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=600, stale-while-revalidate=600' },
  });
};
