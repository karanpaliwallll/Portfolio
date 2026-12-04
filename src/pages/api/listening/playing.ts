import type { APIRoute } from 'astro';

export const prerender = false;

type Track = {
  title: string;
  artist: string;
  album: string;
  albumArt: string | null;
  url: string;
  progressMs?: number;
  durationMs?: number;
};
type Payload =
  | { source: 'none' }
  | { source: 'spotify' | 'mock'; isPlaying: boolean; track: Track };

const env = (k: string): string | undefined => import.meta.env[k] ?? process.env[k];

let cachedToken: { value: string; expires: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expires > Date.now()) return cachedToken.value;
  const id = env('SPOTIFY_CLIENT_ID');
  const secret = env('SPOTIFY_CLIENT_SECRET');
  const refresh = env('SPOTIFY_REFRESH_TOKEN') ?? '';
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!res.ok) throw new Error('spotify token ' + res.status);
  const json = await res.json();
  cachedToken = { value: json.access_token, expires: Date.now() + (json.expires_in - 60) * 1000 };
  return cachedToken.value;
}

function toTrack(item: any): Track {
  return {
    title: item.name,
    artist: item.artists.map((a: any) => a.name).join(', '),
    album: item.album.name,
    albumArt: item.album.images?.at(-2)?.url ?? item.album.images?.[0]?.url ?? null,
    url: item.external_urls.spotify,
    durationMs: item.duration_ms,
  };
}

async function fromSpotify(): Promise<Payload> {
  const token = await getAccessToken();
  const headers = { Authorization: `Bearer ${token}` };
  const now = await fetch('https://api.spotify.com/v1/me/player/currently-playing', { headers });
  if (now.status === 200) {
    const json = await now.json();
    if (json?.item && json.currently_playing_type === 'track') {
      return {
        source: 'spotify',
        isPlaying: Boolean(json.is_playing),
        track: { ...toTrack(json.item), progressMs: json.progress_ms },
      };
    }
  }
  const recent = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=1', { headers });
  if (recent.ok) {
    const json = await recent.json();
    const item = json.items?.[0]?.track;
    if (item) return { source: 'spotify', isPlaying: false, track: toTrack(item) };
  }
  return { source: 'none' };
}

// Local-only sample data so the widget looks alive without Spotify keys.
const MOCK: Track[] = [
  { title: 'Midnight City', artist: 'M83', album: "Hurry Up, We're Dreaming", albumArt: null, url: 'https://open.spotify.com/', durationMs: 243000 },
  { title: 'Intro', artist: 'The xx', album: 'xx', albumArt: null, url: 'https://open.spotify.com/', durationMs: 128000 },
  { title: 'Nightcall', artist: 'Kavinsky', album: 'OutRun', albumArt: null, url: 'https://open.spotify.com/', durationMs: 258000 },
];
function fromMock(): Payload {
  const minute = Math.floor(Date.now() / 60000);
  const track = MOCK[minute % MOCK.length];
  const progressMs = ((Date.now() % 60000) / 60000) * (track.durationMs ?? 0);
  return { source: 'mock', isPlaying: true, track: { ...track, progressMs } };
}

export const GET: APIRoute = async () => {
  let payload: Payload;
  try {
    // Sample tracks only on localhost; the live site never shows made-up listening.
    payload = env('SPOTIFY_REFRESH_TOKEN') ? await fromSpotify() : import.meta.env.DEV ? fromMock() : { source: 'none' };
  } catch {
    payload = { source: 'none' };
  }
  return new Response(JSON.stringify({ listening: payload }), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=10, stale-while-revalidate=20' },
  });
};
