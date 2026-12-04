import type { APIRoute } from 'astro';
import { site } from '../../data/site';

export const prerender = false;

// WMO weather codes → short words.
const CODES: [number[], string][] = [
  [[0], 'clear'], [[1, 2], 'partly cloudy'], [[3], 'overcast'], [[45, 48], 'fog'],
  [[51, 53, 55, 56, 57], 'drizzle'], [[61, 63, 65, 66, 67, 80, 81, 82], 'rain'],
  [[71, 73, 75, 77, 85, 86], 'snow'], [[95, 96, 99], 'storm'],
];
const describe = (c: number) => CODES.find(([cs]) => cs.includes(c))?.[1] ?? 'unknown';

let cache: { at: number; body: string } | null = null;

export const GET: APIRoute = async () => {
  if (cache && Date.now() - cache.at < 10 * 60 * 1000) {
    return new Response(cache.body, { headers: { 'Content-Type': 'application/json' } });
  }
  const { latitude, longitude, city } = site.weather;
  let body: string;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('weather ' + res.status);
    const { current } = await res.json();
    body = JSON.stringify({
      city,
      temp: Math.round(current.temperature_2m),
      feels: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      wind: Math.round(current.wind_speed_10m),
      condition: describe(current.weather_code),
      isDay: Boolean(current.is_day),
    });
  } catch {
    // Never show made-up weather; let the widget hide itself, and don't cache the failure.
    return new Response(JSON.stringify({ error: 'unavailable' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
  cache = { at: Date.now(), body };
  return new Response(body, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=600' },
  });
};
