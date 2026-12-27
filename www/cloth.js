// One day is one cloth. Strips go on from the middle outwards; the answer decides how a strip is cut.
const SHADE = ['#CFC1EC', '#F4D5E4', '#FCF9FF', '#D2E1F5', '#B9A9E2', '#FBDCCD'], ROSE = ['#E993B3', '#F8D3E0'];
const STRIP = [[.23, .2, .5082, .584, 1], [.7382, .2, .2618, .584, 0], [.23, .784, .77, .216, 1], [0, .2, .23, .8, 0], [0, 0, 1, .2, 1]];
const CUT = [[.6], [.32, .58], [.24, .5, .82], [.45, .7], [.38], [.2, .66]];
const cut = (q, i, rose) => { const c = [0, ...CUT[i % 6], 1]; return c.slice(1).map((to, n) => ({ at: c[n], len: to - c[n], col: rose ? ROSE[n % 2] : SHADE[(q * 2 + n + i) % 6] })); };
// answers: [{ i, rose }]
const patches = (answers) => answers.flatMap((a, q) => { const [x, y, w, h, flat] = STRIP[q]; return cut(q, a.i, a.rose).map((p, n) => ({ k: q * 4 + n, col: p.col, r: flat ? [x + w * p.at, y, w * p.len, h] : [x, y + h * p.at, w, h * p.len] })); });
const smallCloth = (answers) => `<svg viewBox="0 0 100 100" aria-hidden="true">${patches(answers).map(({ r: [x, y, w, h], col }) => `<rect x="${x * 100 - 1}" y="${y * 100 - 1}" width="${w * 100 + 2}" height="${h * 100 + 2}" fill="${col}"/>`).join('')}</svg>`;

const Quilt = {
  start(el) {
    el.innerHTML = '<div class="gap"></div>'.repeat(5) + '<div class="pc"></div>'.repeat(20);
    this.pc = [...el.querySelectorAll('.pc')]; this.gap = [...el.querySelectorAll('.gap')];
    STRIP.forEach((s, q) => this.put(this.gap[q], s, 0));
  },
  put(el, [x, y, w, h], e) { Object.assign(el.style, { left: `calc(${x * 100}% - ${e}px)`, top: `calc(${y * 100}% - ${e}px)`, width: `calc(${w * 100}% + ${2 * e}px)`, height: `calc(${h * 100}% + ${2 * e}px)` }); },
  // list: pieces to show. open: first strip still to sew (dashed), or -1. now: no reveal, the piece has just landed
  lay(list, open = -1, now = false) {
    const has = new Map(list.map((p) => [p.k, p]));
    this.pc.forEach((el, k) => {
      const p = has.get(k);
      if (!p) { el.style.opacity = 0; el.dataset.on = ''; return; }
      if (!el.dataset.on) { el.style.transition = 'none'; this.put(el, p.r, 2.5); el.style.backgroundColor = p.col; el.style.clipPath = now ? 'inset(0)' : 'inset(0 100% 0 0)'; if (now) el.style.opacity = 1; el.offsetWidth; el.style.transition = ''; }
      el.style.transitionDelay = now ? '0s' : (k % 4) * 60 + 'ms';
      this.put(el, p.r, 2.5); Object.assign(el.style, { backgroundColor: p.col, opacity: 1, clipPath: 'inset(0)' }); el.dataset.on = 1;
    });
    this.gap.forEach((g, q) => { g.style.opacity = open > -1 && q >= open ? 1 : 0; g.classList.toggle('next', q === open); });
  }
};
