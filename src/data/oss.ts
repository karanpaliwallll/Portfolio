export type Contribution = {
  repo: string;
  title: string;
  status: 'merged' | 'open' | 'reviewed' | 'closed';
  year: string;
  href: string;
};

// Real pull requests go here. While this list is empty, the OSS page shows
// the "getting into open source" note below instead.
export const contributions: Contribution[] = [];

export const ossComingSoon = {
  label: 'In progress',
  title: 'Getting into open source.',
  body: [
    "No merged PRs to show yet. I'm picking projects worth caring about, reading through their codebases, and working toward my first contributions.",
    "Taking it slow and doing it properly. They'll land here as they ship.",
  ],
  status: 'Coming soon',
};
