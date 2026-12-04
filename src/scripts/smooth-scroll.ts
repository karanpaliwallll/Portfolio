import Lenis from 'lenis';

// One Lenis instance for the whole session; survives ClientRouter page swaps.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis = new Lenis({
  duration: 1.15,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !reduce,
});

function raf(time: number) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

(window as any).__lenis = lenis;

document.addEventListener('astro:after-swap', () => {
  lenis.scrollTo(0, { immediate: true, force: true });
  lenis.resize();
});
