// Home page "page-turn" stage.
//
// While the page sits at the very top (desktop only), wheel / arrow-key input
// is captured and steps through the items of the active section instead of
// scrolling. Reaching the end of a section pauses briefly, then continued
// scrolling turns the page. Past the very last item the page scrolls
// normally.

let cleanup: (() => void) | null = null;

const pad = (n: number) => String(n).padStart(2, '0');
const DESKTOP = '(min-width: 1024px)';
const STEP_DELTA = 200; // px of wheel delta per step (~2 mouse notches)
const MIN_GAP = 40; // ms between steps
const EDGE_HOLD = 260; // ms pause on a section's last item
const TURN_HOLD = 550; // ms pause after turning to a new section

function tick(ctx: AudioContext | null) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.value = 1500;
  g.gain.setValueAtTime(0.03, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.06);
}

export function initStage() {
  cleanup?.();
  cleanup = null;
  const found = document.querySelector<HTMLElement>('[data-stage]');
  if (!found) return;
  const root: HTMLElement = found;

  const secs = [...root.querySelectorAll<HTMLElement>('[data-sec]')];
  const counts = secs.map((s) => s.querySelectorAll('[data-item]').length);
  const secNo = root.querySelector<HTMLElement>('[data-sec-no]')!;
  const dot = root.querySelector<HTMLElement>('[data-dot]')!;
  const wires = root.querySelector<SVGSVGElement>('[data-wires]')!;
  const soundBtn = root.querySelector<HTMLButtonElement>('[data-sound]')!;
  const mq = window.matchMedia(DESKTOP);

  // ── Sound toggle (persisted) ──
  let audio: AudioContext | null = null;
  const soundOn = () => soundBtn.getAttribute('aria-pressed') === 'true';
  const setSound = (on: boolean) => {
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.textContent = on ? 'Sound on' : 'Sound off';
    localStorage.setItem('sound', on ? '1' : '0');
  };
  setSound(localStorage.getItem('sound') === '1');
  const onSound = () => {
    setSound(!soundOn());
    if (soundOn() && !audio) audio = new AudioContext();
  };
  soundBtn.addEventListener('click', onSound);

  // ── Wires ──
  const NS = 'http://www.w3.org/2000/svg';
  wires.innerHTML = '';
  const paths = secs.map(() => wires.appendChild(document.createElementNS(NS, 'path')));
  const circle = wires.appendChild(document.createElementNS(NS, 'circle'));
  circle.setAttribute('r', '4.5');

  // ── State ──
  let sec = 0;
  let item = 0;

  function drawWires() {
    const base = root.getBoundingClientRect();
    const d = dot.getBoundingClientRect();
    const x0 = d.left + d.width / 2 - base.left;
    const y0 = d.top + d.height / 2 - base.top;
    circle.setAttribute('cx', String(x0));
    circle.setAttribute('cy', String(y0));
    secs.forEach((s, i) => {
      const b = s.querySelector<HTMLElement>('[data-bullet]')!.getBoundingClientRect();
      const x2 = b.left - base.left - 12;
      const y2 = b.top + b.height / 2 - base.top;
      paths[i].setAttribute('d', `M ${x0} ${y0} L ${x2 - 36} ${y2} L ${x2} ${y2}`);
      const on = i === sec;
      paths[i].setAttribute('stroke-width', on ? '1.6' : '0.8');
      paths[i].setAttribute('stroke-opacity', on ? '1' : String(0.18 - i * 0.01));
    });
  }
  // Follow layout while sections animate open/closed.
  let followUntil = 0;
  let followRaf = 0;
  function follow(ms = 1100) {
    followUntil = performance.now() + ms;
    cancelAnimationFrame(followRaf);
    const loop = () => {
      drawWires();
      if (performance.now() < followUntil) followRaf = requestAnimationFrame(loop);
    };
    loop();
  }

  function render(prevSec: number) {
    secs.forEach((s, i) => s.classList.toggle('on', i === sec));
    const s = secs[sec];
    const rows = [...s.querySelectorAll<HTMLElement>('[data-item]')];
    rows.forEach((r, k) => r.classList.toggle('on', k === item));
    s.querySelectorAll<HTMLElement>('[data-preview]').forEach((p) =>
      p.classList.toggle('on', Number(p.dataset.preview) === item),
    );
    // Keep the active row centred inside the list window.
    const list = s.querySelector<HTMLElement>('[data-list]')!;
    const row = rows[item];
    const target = Math.max(0, row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2);
    list.scrollTo({ top: target, behavior: 'smooth' });
    s.querySelector<HTMLElement>('[data-item-no]')!.textContent = pad(item + 1);
    s.querySelector<HTMLElement>('[data-bar]')!.style.width = `${((item + 1) / rows.length) * 100}%`;
    secNo.textContent = pad(sec + 1);
    if (prevSec !== sec) follow();
    else drawWires();
  }

  function go(nextSec: number, nextItem: number) {
    if (nextSec === sec && nextItem === item) return;
    const prev = sec;
    sec = nextSec;
    item = nextItem;
    render(prev);
    if (soundOn()) tick(audio);
  }

  function step(dir: 1 | -1): boolean {
    if (dir > 0) {
      if (item < counts[sec] - 1) return go(sec, item + 1), true;
      if (sec < secs.length - 1) return go(sec + 1, 0), true;
    } else {
      if (item > 0) return go(sec, item - 1), true;
      if (sec > 0) return go(sec - 1, counts[sec - 1] - 1), true;
    }
    return false;
  }
  const atBoundary = (dir: 1 | -1) => (dir > 0 ? item === counts[sec] - 1 : item === 0);
  const atFinalEdge = (dir: 1 | -1) =>
    dir > 0 ? sec === secs.length - 1 && atBoundary(1) : sec === 0 && item === 0;

  // ── Wheel ──
  // Pauses are fixed-length and expire on their own, even while the wheel
  // keeps spinning (or a trackpad is still coasting), so continuous
  // scrolling flows WRITE → BUILD → READ → page without getting stuck.
  let acc = 0;
  let lastStep = 0;
  let holdUntil = 0;
  const engaged = () => mq.matches && window.scrollY <= 4;

  function onWheel(e: WheelEvent) {
    if (!engaged() || e.ctrlKey) return;
    const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(dy) < Math.abs(e.deltaX)) return;
    const dir = Math.sign(dy) as 1 | -1 | 0;
    if (!dir) return;

    const now = performance.now();
    const holding = now < holdUntil;

    // Past the very first/last item: hand the wheel back to the page.
    if (atFinalEdge(dir) && !holding) return;

    e.preventDefault();
    e.stopPropagation(); // keep Lenis from also scrolling
    if (holding) {
      acc = 0;
      return;
    }

    if (Math.sign(acc) !== dir) acc = 0; // direction changed
    acc += dy;
    let n = Math.trunc(Math.abs(acc) / STEP_DELTA);
    if (!n || now - lastStep < MIN_GAP) return;
    acc -= n * STEP_DELTA * dir;
    lastStep = now;

    while (n-- > 0) {
      const turning = atBoundary(dir);
      step(dir);
      if (turning) {
        // New section is opening: give the animation a moment to land.
        holdUntil = now + TURN_HOLD;
        acc = 0;
        break;
      }
      if (atBoundary(dir)) {
        // Brief beat on the last item so it can be seen before the turn.
        holdUntil = now + EDGE_HOLD;
        acc = 0;
        break;
      }
    }
  }

  // ── Keyboard ──
  function onKey(e: KeyboardEvent) {
    if (!engaged()) return;
    if ((e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')) return;
    const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (!down && !up) return;
    if (step(down ? 1 : -1)) e.preventDefault();
  }

  // ── Click a collapsed header to jump to it ──
  function onClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const head = t.closest('[data-sec-head]');
    if (!head || t.closest('a')) return;
    const i = Number(head.closest<HTMLElement>('[data-sec]')!.dataset.sec);
    if (i !== sec) go(i, 0);
  }

  const onResize = () => drawWires();
  window.addEventListener('wheel', onWheel, { passive: false, capture: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  root.addEventListener('click', onClick);
  const ro = new ResizeObserver(() => drawWires());
  ro.observe(root);

  render(-1);
  follow(1400); // entrance animations shift things briefly
  document.fonts?.ready.then(() => drawWires());

  cleanup = () => {
    window.removeEventListener('wheel', onWheel, { capture: true });
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    root.removeEventListener('click', onClick);
    soundBtn.removeEventListener('click', onSound);
    cancelAnimationFrame(followRaf);
    ro.disconnect();
  };
}

document.addEventListener('astro:before-swap', () => {
  cleanup?.();
  cleanup = null;
});
