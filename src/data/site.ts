// ─────────────────────────────────────────────────────────────
//  Everything personal lives here. Edit this file (and the
//  markdown in src/content/) to make the site yours — layout
//  code never needs to change.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Karan Paliwal',
  /** Portfolio edition year: footer © and the "Coming soon" lines. */
  year: 2027,
  /** Name shown top-left in the header. */
  handle: 'KARAN',
  /** Letters stacked vertically on the home page rail. */
  railLetters: 'KXRAN',
  title: 'Karan Paliwal — Agentic Engineer',
  description: 'Agentic engineer building breakthrough systems. Projects, writing and notes.',
  /** Big uppercase tagline, top-left of the home page (one line per entry). */
  tagline: ['Agentic', 'Engineer', 'Building', 'Breakthrough', 'Systems.'],
  /** How many of the last tagline lines are highlighted in the accent colour. */
  taglineHighlight: 2,
  bio: [
    'I like building things and figuring out how they work.',
    'Usually somewhere between prompts, pipelines, and production.',
    'Occasionally, I write about it.',
  ],
  sayHi: {
    headline: 'Currently shipping things I find interesting.',
    email: 'karanpaliwal.work@gmail.com',
    bookCallUrl: 'https://calendly.com/karanpaliwalll/new-meeting',
  },
  /** City for the weather widget (Open-Meteo, no key needed). */
  weather: { city: 'New Delhi', latitude: 28.61, longitude: 77.21 },
  githubUsername: 'karanpaliwallll',
  socials: [
    { label: 'GitHub', short: 'github', href: 'https://github.com/karanpaliwallll' },
    { label: 'X / Twitter', short: 'x', href: 'https://x.com/karanpaliwalll' },
    { label: 'LinkedIn', short: 'linkedin', href: 'https://www.linkedin.com/in/karanpaliwalll/' },
  ],
  /** Placeholder GIFs — swap for your own before going public. */
  gifs: {
    top: '/gifs/nyan.gif',
    bottom: '/gifs/bee.webp',
    /** Courage sprite strip (32 frames) used by the hover animation on the home page. */
    hover: '/gifs/courage-sprite.png',
  },
};

export const nav = [
  { label: 'Work', href: '/work' },
  { label: 'OSS', href: '/oss' },
  { label: 'Projects', href: '/projects' },
  { label: 'Writing', href: '/writing' },
];

/** Page number shown above each page title ("/01"…), taken from the nav order. */
export const pageNo = (href: string) => String(nav.findIndex((n) => n.href === href) + 1).padStart(2, '0');
