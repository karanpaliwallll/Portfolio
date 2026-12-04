// One-time helper: gets a Spotify refresh token for the "Listening" widget.
//
// 1. Create an app at https://developer.spotify.com/dashboard
//    Redirect URI: http://127.0.0.1:8888/callback   (APIs used: Web API)
// 2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in a local .env file
//    (git-ignored), or set them in the terminal.
// 3. Run:  node scripts/spotify-refresh-token.mjs
//    Approve in the browser; the refresh token is printed here.
//
// Nothing is sent anywhere except Spotify, and nothing is written to disk.

import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { exec } from 'node:child_process';

// Load .env (simple KEY=VALUE lines) without extra dependencies.
if (existsSync('.env')) {
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
const SCOPES = 'user-read-currently-playing user-read-recently-played';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Missing SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET (put them in .env).');
  process.exit(1);
}

const state = randomBytes(12).toString('hex');
const authUrl =
  'https://accounts.spotify.com/authorize?' +
  new URLSearchParams({ client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT_URI, scope: SCOPES, state });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  if (url.pathname !== '/callback') return res.writeHead(404).end();
  const finish = (msg) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(msg);
    server.close();
  };
  if (url.searchParams.get('state') !== state) return finish('State mismatch. Run the script again.');
  const code = url.searchParams.get('code');
  if (!code) return finish('Spotify did not return a code: ' + (url.searchParams.get('error') ?? 'unknown error'));

  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64'),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI }),
  });
  const json = await tokenRes.json();
  if (!tokenRes.ok || !json.refresh_token) {
    console.error('Token exchange failed:', json);
    return finish('Token exchange failed. See the terminal.');
  }
  console.log('\nSPOTIFY_REFRESH_TOKEN=' + json.refresh_token + '\n');
  console.log('Copy that value into Vercel → Settings → Environment Variables, then redeploy.');
  finish('Done! Go back to the terminal and copy the refresh token. You can close this tab.');
});

server.listen(8888, '127.0.0.1', () => {
  console.log('Opening Spotify to approve access...\nIf nothing opens, visit:\n' + authUrl + '\n');
  const open = process.platform === 'win32' ? `start "" "${authUrl}"` : process.platform === 'darwin' ? `open "${authUrl}"` : `xdg-open "${authUrl}"`;
  exec(open);
});
