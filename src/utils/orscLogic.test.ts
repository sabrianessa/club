import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapIndex,
  shortestCircularOffset,
  computeArcCardTransform,
  expDamp,
  formatSessionTimer,
  formatAlgiersClock,
  detectSourceOS,
  computeScrambleText,
  buildTickBar,
  parseRoute,
  routeToPath,
  normalizeClubConfig,
  computeIntroDollyState,
} from './orscLogic';

test('wrapIndex handles positive and negative indices cleanly', () => {
  assert.equal(wrapIndex(0, 6), 0);
  assert.equal(wrapIndex(6, 6), 0);
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(wrapIndex(-7, 6), 5);
  assert.equal(wrapIndex(2, 0), 0);
});

test('shortestCircularOffset picks minimal ring delta', () => {
  assert.equal(shortestCircularOffset(5, 0, 6), -1);
  assert.equal(shortestCircularOffset(0, 5, 6), 1);
  assert.equal(shortestCircularOffset(2, 2, 6), 0);
});

test('computeArcCardTransform centers index 0 upright and dims/tilts sides symmetrically', () => {
  const center = computeArcCardTransform(0);
  const left = computeArcCardTransform(-1);
  const right = computeArcCardTransform(1);

  assert.equal(center.x, 0);
  assert.equal(center.rotZ, 0);
  assert.equal(center.scale, 1);
  assert.equal(center.brightness, 1);

  assert.ok(left.x < 0 && right.x > 0);
  assert.equal(Math.round(left.x * 100), Math.round(-right.x * 100));
  assert.ok(left.rotZ > 0 && right.rotZ < 0);
  assert.ok(left.brightness < center.brightness);
  assert.ok(left.z < center.z);
});

test('expDamp approaches target smoothly and monotonically', () => {
  const step1 = expDamp(0, 10, 8, 1 / 60);
  const step2 = expDamp(step1, 10, 8, 1 / 60);
  assert.ok(step1 > 0 && step1 < 10);
  assert.ok(step2 > step1 && step2 < 10);
});

test('formatSessionTimer pads hours, minutes, seconds with tabular clarity', () => {
  assert.equal(formatSessionTimer(0), '00:00:00');
  assert.equal(formatSessionTimer(65), '00:01:05');
  assert.equal(formatSessionTimer(3661), '01:01:01');
});

test('formatAlgiersClock formats Africa/Algiers 24h time with CET suffix', () => {
  const sample = new Date('2026-06-15T11:11:00Z');
  assert.equal(formatAlgiersClock(sample), '12:11 CET');
});

test('detectSourceOS maps user agents accurately', () => {
  assert.equal(detectSourceOS('Mozilla/5.0 (Macintosh; Intel Mac OS X)'), 'MAC');
  assert.equal(detectSourceOS('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'WINDOWS');
  assert.equal(detectSourceOS('Mozilla/5.0 (X11; Linux x86_64)'), 'LINUX');
  assert.equal(detectSourceOS('Mozilla/5.0 (Linux; Android 14)'), 'ANDROID');
  assert.equal(detectSourceOS('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)'), 'IOS');
});

test('computeScrambleText starts at source, scrambles mid-way, and settles on target', () => {
  assert.equal(computeScrambleText('B&W [OFF]', 'B&W [ON] ', 0), 'B&W [OFF]');
  assert.equal(computeScrambleText('B&W [OFF]', 'B&W [ON]', 1), 'B&W [ON]');
  const mid = computeScrambleText('B&W [OFF]', 'B&W [ON]', 0.45);
  assert.notEqual(mid, 'B&W [OFF]');
  assert.notEqual(mid, 'B&W [ON]');
});

test('buildTickBar computes filled vertical ticks and dashed remainder', () => {
  const zero = buildTickBar(0, 20);
  assert.equal(zero.filledCount, 0);
  assert.equal(zero.emptyCount, 20);
  assert.equal(zero.percent, 0);

  const half = buildTickBar(0.5, 20);
  assert.equal(half.filledCount, 10);
  assert.equal(half.emptyCount, 10);
  assert.equal(half.ticks[9], 'filled');
  assert.equal(half.ticks[10], 'dash');

  const full = buildTickBar(1.2, 20);
  assert.equal(full.filledCount, 20);
  assert.equal(full.percent, 100);
});

test('parseRoute and routeToPath round-trip all 5 app routes', () => {
  assert.deepEqual(parseRoute('/'), { name: 'home' });
  assert.deepEqual(parseRoute('/profile'), { name: 'profile' });
  assert.deepEqual(parseRoute('/news-watch'), { name: 'news-watch' });
  assert.deepEqual(parseRoute('/contact'), { name: 'contact' });
  assert.deepEqual(parseRoute('/work/intelliroute'), { name: 'work', slug: 'intelliroute' });
  assert.equal(routeToPath({ name: 'work', slug: 'monte-carlo' }), '/work/monte-carlo');
});

test('normalizeClubConfig preserves recruitment toggle and safe defaults', () => {
  const cfg = normalizeClubConfig({ recruitment: { isOpen: true } as never });
  assert.equal(cfg.recruitment.isOpen, true);
  assert.equal(cfg.club.shortName, 'ORSC');
  assert.deepEqual(cfg.tapes, []);
});

test('computeIntroDollyState diverges foreground, midground, and sky planes smoothly', () => {
  const start = computeIntroDollyState(0);
  const mid = computeIntroDollyState(0.5);
  const end = computeIntroDollyState(1);

  assert.equal(start.skyScale, 1);
  assert.equal(start.grassPartSpread, 0);
  assert.equal(start.menuOpacity, 1);
  assert.equal(start.isComplete, false);

  // Foreground parts faster than sky; menu fades out cleanly
  assert.ok(mid.grassScale > mid.skyScale);
  assert.ok(mid.grassPartSpread > 0);
  assert.equal(mid.menuOpacity, 0);
  assert.ok(mid.vistaTranslateX < 0);

  assert.equal(end.isComplete, true);
  assert.equal(end.crtFlashOpacity, 1);
});
