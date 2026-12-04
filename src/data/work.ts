export type JobLink = { label: string; href: string };

export type Job = {
  /** "Mon YYYY", e.g. "Jun 2025". Used for display and for sorting. */
  start: string;
  /** "Mon YYYY" or "Present". */
  end: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  points: string[];
  tags: string[];
  /** Proof links shown under the entry: offer letter, certificate, website… */
  links: JobLink[];
};

// Shown newest → oldest on the Work page (sorted automatically; "Present" first).
export const jobs: Job[] = [
  {
    start: 'Jun 2026',
    end: 'Present',
    role: 'Personal goal pursuit',
    company: 'Career break',
    location: '',
    summary: '',
    points: [],
    tags: [],
    links: [],
  },
  {
    start: 'Jun 2025',
    end: 'Aug 2025',
    role: 'UI/UX Designer Intern',
    company: 'SGCA Technologies',
    location: 'Remote',
    summary:
      'Contributed to the design department through UI/UX design work, interface planning, and visual design support during a remote internship with SGCA Technologies.',
    points: [
      'Worked on UI/UX design for the design department.',
      'Planned interfaces and screen layouts.',
      'Provided visual design support to the team.',
    ],
    tags: ['Figma', 'Wireframing', 'Visual Design', 'Design Systems'],
    links: [
      { label: 'Offer Letter', href: '/docs/sgca-offer-letter.pdf' },
      { label: 'Certificate', href: '/docs/sgca-internship-certificate.pdf' },
      { label: 'Website', href: 'https://sgca.live/' },
    ],
  },
  {
    start: 'Sep 2025',
    end: 'Mar 2026',
    role: 'n8n Lead Generation Specialist Intern',
    company: 'BrightCanvas',
    location: 'Remote',
    summary:
      'Designed n8n lead generation workflows, automated data collection, enrichment, and outreach processes, researched qualified prospects, and prepared performance reports to improve automation workflows.',
    points: [
      'Designed n8n lead generation workflows.',
      'Automated data collection, enrichment, and outreach processes.',
      'Researched and built lists of qualified prospects.',
      'Prepared performance reports to improve automation workflows.',
    ],
    tags: ['AI Automation', 'Context Engineering', 'n8n', 'Airtable', 'Custom API', 'Workflow Designing', 'Web Scraping'],
    links: [
      { label: 'Offer Letter', href: '/docs/brightcanvas-offer-letter.pdf' },
      { label: 'Certificate', href: '/docs/brightcanvas-internship-certificate.pdf' },
      { label: 'Website', href: 'https://brightcanvas.in/' },
    ],
  },
  {
    start: 'Dec 2025',
    end: 'Feb 2026',
    role: 'AI Automation Engineer Intern',
    company: 'Oqulix',
    location: 'Remote',
    summary:
      'Developed an AI-powered automated content generator and implemented AI-driven workflow improvements for a VR product team focused on healthcare, education, and immersive experiences.',
    points: [
      'Developed an AI-powered automated content generator.',
      'Implemented AI-driven workflow improvements.',
      'Worked with a VR product team focused on healthcare, education, and immersive experiences.',
    ],
    tags: [
      'n8n',
      'Context Engineering',
      'Workflow Designing',
      'Airtable',
      'APIs',
      'AI Automation',
      'Content Generation',
      'LLMs / Generative AI',
      'Workflow Automation',
    ],
    links: [
      { label: 'Offer Letter', href: '/docs/oqulix-offer-letter.pdf' },
      { label: 'Certificate', href: '/docs/oqulix-internship-certificate.pdf' },
      { label: 'Website', href: 'https://www.oqulix.com/' },
    ],
  },
  {
    start: 'Feb 2026',
    end: 'May 2026',
    role: 'AI Engineering Intern',
    company: 'Growleads',
    location: 'Remote',
    summary:
      'Built and optimized outbound automation systems, researched emerging AI tools, supported internal product development, and developed AI agents to improve operational efficiency for a B2B demand intelligence team.',
    points: [
      'Built and optimized outbound automation systems.',
      'Researched emerging AI tools.',
      'Supported internal product development.',
      'Developed AI agents to improve operational efficiency.',
    ],
    tags: [
      'Context Engineering',
      'Agentic Engineering',
      'Product Building',
      'Claude Maxxing',
      'Skills Building',
      'UI',
      'AI Agents',
      'Outbound Automation',
      'AI Research',
    ],
    links: [
      { label: 'Offer Letter', href: '/docs/growleads-offer-letter.pdf' },
      { label: 'Experience Letter', href: '/docs/growleads-experience-letter.pdf' },
      { label: 'Website', href: 'https://growleads.io/' },
    ],
  },
];

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const toKey = (d: string) => {
  const [m, y] = d.trim().toLowerCase().split(/\s+/);
  return Number(y) * 12 + Math.max(0, MONTHS.indexOf(m.slice(0, 3)));
};

const isCurrent = (j: Job) => j.end.trim().toLowerCase() === 'present';

/** Jobs sorted newest first: current roles on top, then by start date. */
export const jobsNewestFirst = [...jobs].sort(
  (a, b) => Number(isCurrent(b)) - Number(isCurrent(a)) || toKey(b.start) - toKey(a.start),
);
