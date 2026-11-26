/* Independent verification harness for WARTEG! (2026-11-27-warteg).
 * Loads the exported src/index.html in jsdom with a stubbed 2D canvas
 * context, drives requestAnimationFrame manually, and plays the game via
 * keyboard + pointer events, asserting state transitions against the spec.
 */
const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.html'), 'utf8');

const errors = [];
const vConsole = new VirtualConsole();
vConsole.on('jsdomError', (e) => errors.push('jsdomError: ' + (e && e.message ? e.message : e)));
vConsole.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

let rafCb = null;
const drawnTexts = []; // fillText strings seen in the most recent frames
let ctxStub;
const canvasProto = {};

const dom = new JSDOM(html, {
  url: 'http://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vConsole,
  beforeParse(window) {
    ctxStub = new Proxy({}, {
      get(_t, p) {
        if (p === 'measureText') return () => ({ width: 40 });
        if (p === 'fillText') return (str) => { drawnTexts.push(String(str)); };
        if (typeof p === 'string') return () => undefined;
        return undefined;
      },
      set(t, p, v) { t[p] = v; return true; },
    });
    window.HTMLCanvasElement.prototype.getContext = function () { return ctxStub; };
    window.requestAnimationFrame = (cb) => { rafCb = cb; return 1; };
    window.cancelAnimationFrame = () => {};
  },
});

const { window } = dom;
const { document } = window;
const canvas = document.getElementById('game');
canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 420, height: 740, right: 420, bottom: 740, x: 0, y: 0 });

let ts = 16;
function stepFrames(n) {
  for (let i = 0; i < n; i++) {
    ts += 50; // 50ms per frame -> dt capped at 0.05
    const cb = rafCb;
    if (!cb) throw new Error('no rAF callback registered');
    rafCb = null;
    cb(ts);
  }
}
function stepSeconds(s) { stepFrames(Math.ceil(s / 0.05)); }
function key(k) {
  window.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  stepFrames(1);
}
function tap(x, y) {
  canvas.dispatchEvent(new window.MouseEvent('pointerdown', { clientX: x, clientY: y, bubbles: true, cancelable: true }));
  stepFrames(1);
}
function rectCenter(r) { return [r.x + r.w / 2, r.y + r.h / 2]; }

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra !== undefined ? '  [' + extra + ']' : '')); }
}
function waitSeated(maxSeconds) {
  const frames = Math.ceil(maxSeconds / 0.05);
  for (let i = 0; i < frames; i++) {
    stepFrames(1);
    const c = window.G.customers.find((cu) => cu.state === 'seated');
    if (c) return c;
    if (window.G.state !== 'PLAYING') return null;
  }
  return null;
}
function serveSeatedCustomer(c) {
  // select via chair key, add every dish in the order, serve via Enter
  const chairKeys = ['q', 'w', 'e', 'r'];
  key(chairKeys[c.chair]);
  check('select customer chair ' + c.chair, window.G.selected === c);
  for (const dishId of c.order) {
    const idx = window.DISHES.findIndex((d) => d.id === dishId);
    const d = window.DISHES[idx];
    if (d.key) key(d.key);
    else { const [x, y] = rectCenter(window.cellRect(idx)); tap(x, y); }
  }
  check('tray matches order (' + c.order.join('+') + ')', window.trayMatches(c), 'tray=' + c.tray.join(','));
  const before = window.G.served;
  key('Enter');
  check('serve increases served count', window.G.served === before + 1, 'served=' + window.G.served);
  return window.G.served === before + 1;
}

try {
  // ---- T1: boot to MENU ----
  stepFrames(5);
  check('boot: state MENU', window.G.state === 'MENU', window.G.state);
  check('boot: high-score loads as 0', window.G.high === 0);

  // ---- T2: start day 1 ----
  key('Enter');
  check('Enter on MENU starts day 1', window.G.state === 'PLAYING' && window.G.day === 1, window.G.state);
  check('day 1 target 120000', window.DAY_TARGET[1] === 120000);

  // ---- T3: customer arrives, sits, serve correctly ----
  stepSeconds(2); // day card clears
  const c1 = waitSeated(12);
  check('customer arrives and sits', !!c1, 'customers=' + window.G.customers.length);
  if (c1) {
    const ok = serveSeatedCustomer(c1);
    check('coins earned after serve', window.G.wallet > 0 && window.G.dayMoney > 0, 'wallet=' + window.G.wallet);
    // floating +Rp text drawn shortly after serve
    stepFrames(3);
    check('floating +Rp text drawn', drawnTexts.some((t) => t.startsWith('+Rp')), drawnTexts.slice(-8).join('|'));
  }

  // ---- T4: wrong serve is blocked, tray item removable ----
  const c2 = waitSeated(12);
  check('second customer sits', !!c2);
  if (c2) {
    const chairKeys = ['q', 'w', 'e', 'r'];
    key(chairKeys[c2.chair]);
    const wrongId = window.SIDE_IDS.find((id) => !c2.order.includes(id)) || 'ayam';
    const wrongIdx = window.DISHES.findIndex((d) => d.id === wrongId);
    const wd = window.DISHES[wrongIdx];
    if (wd.key) key(wd.key); else { const [x, y] = rectCenter(window.cellRect(wrongIdx)); tap(x, y); }
    const servedBefore = window.G.served;
    key('Enter');
    check('wrong tray does NOT serve', window.G.served === servedBefore, 'served=' + window.G.served);
    check('wrong serve shows "Belum pas" msg', (window.G.msg || '').includes('Belum pas'), window.G.msg);
    // remove the wrong dish via tray tap
    const trayY = window.L.railY + 129;
    tap(34, trayY);
    check('tray item removable by tap', c2.tray.length === 0, 'tray=' + c2.tray.join(','));
    serveSeatedCustomer(c2);
    check('combo grows after consecutive serves', window.G.combo >= 2, 'combo=' + window.G.combo);
  }

  // ---- T5: pause / resume ----
  key('p');
  check('P pauses', window.G.state === 'PAUSED', window.G.state);
  key('p');
  check('P resumes', window.G.state === 'PLAYING', window.G.state);

  // ---- T6: angry leave drains a heart ----
  const heartsBefore = window.G.hearts;
  const angryBefore = window.G.leftAngry;
  let guard = 0;
  while (window.G.leftAngry === angryBefore && window.G.state === 'PLAYING' && guard < 2400) { stepFrames(1); guard++; }
  check('customer leaves angry when patience runs out', window.G.leftAngry > angryBefore, 'leftAngry=' + window.G.leftAngry);
  check('heart lost on angry leave', window.G.hearts === heartsBefore - 1, 'hearts=' + window.G.hearts);
  check('combo reset on angry leave', window.G.combo === 0, 'combo=' + window.G.combo);

  // ---- T7: hearts empty -> GAME_OVER (hearts) ----
  guard = 0;
  while (window.G.state === 'PLAYING' && guard < 6000) { stepFrames(1); guard++; }
  check('hearts empty -> GAME_OVER', window.G.state === 'GAME_OVER', window.G.state);
  check('game over reason is hearts', window.G.overReason === 'hearts', window.G.overReason);
  const hs = window.localStorage.getItem('warteg-highscore');
  check('high-score persisted to localStorage', hs !== null && Number(hs) === window.G.totalMoney, 'hs=' + hs + ' total=' + window.G.totalMoney);
  stepFrames(3);
  check('GAME_OVER screen draws stats', drawnTexts.some((t) => t.includes('Pelanggan terlayani')) && drawnTexts.some((t) => t.includes('Total pendapatan')), drawnTexts.slice(-12).join('|'));

  // ---- T8: restart from GAME_OVER ----
  key('Enter');
  check('Enter on GAME_OVER restarts day 1', window.G.state === 'PLAYING' && window.G.day === 1 && window.G.hearts === 3, window.G.state + ' day=' + window.G.day);

  // ---- T9: day target met -> SHOP, buy upgrade, continue ----
  window.G.dayMoney = 120000;
  window.G.wallet = 50000;
  window.G.dayTime = 0.3;
  stepSeconds(3); // 1.8s day card must clear before the day timer ticks
  check('target met -> SHOP', window.G.state === 'SHOP', window.G.state);
  const [bx, by] = rectCenter(window.shopBuyRect(0));
  tap(bx, by);
  check('buy Kipas Angin with coins', window.G.upgrades.kipas === true && window.G.wallet === 10000, 'wallet=' + window.G.wallet);
  const [lx, ly] = rectCenter(window.BTN2.lanjutShop);
  tap(lx, ly);
  check('LANJUT starts day 2', window.G.state === 'PLAYING' && window.G.day === 2, window.G.state + ' day=' + window.G.day);

  // ---- T10: win on day 3 ----
  window.startDay(3);
  window.G.dayMoney = 300000;
  window.G.dayTime = 0.3;
  stepSeconds(3); // 1.8s day card must clear before the day timer ticks
  check('day 3 target met -> WIN', window.G.state === 'WIN', window.G.state);
  stepFrames(3);
  check('WIN screen draws Juragan title', drawnTexts.some((t) => t.includes('JURAGAN WARTEG')) && drawnTexts.some((t) => t.includes('SEJATI!')), drawnTexts.slice(-12).join('|'));
  const [mx, my] = rectCenter(window.BTN2.mainLagi);
  tap(mx, my);
  check('MAIN LAGI restarts from WIN', window.G.state === 'PLAYING' && window.G.day === 1, window.G.state);

  // ---- T11: no softlock — ENTER with nothing selected is a no-op ----
  window.G.selected = null;
  key('Enter');
  check('Enter with no selection does not crash', window.G.state === 'PLAYING');
} catch (e) {
  fail++;
  console.log('FAIL  harness threw: ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : e));
}

console.log('---');
console.log('checks passed: ' + pass + ', failed: ' + fail);
console.log('runtime errors captured: ' + errors.length);
errors.slice(0, 5).forEach((e) => console.log('  ERR ' + e));
process.exit(fail > 0 || errors.length > 0 ? 1 : 0);
