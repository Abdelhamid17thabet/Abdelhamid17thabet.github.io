/* Everything that is drawn: small canvases that the browser enlarges without smoothing, so every dot stays square.
   pen(canvas) gives the drawing tools. The scenes at the end are the little screens on the chips, 64 x 40 dots. */
const { sin, cos, floor, ceil, abs, min, max, PI, round, hypot, atan2, acos } = Math;
const FONT = { A: 25755, B: 65656, C: 34443, D: 65556, E: 74647, F: 74644, G: 34553, H: 55755, I: 72227, J: 11152, K: 55655, L: 44447, M: 57755, N: 65555, O: 25552, P: 65644, Q: 25563, R: 65655, S: 34216, T: 72222, U: 55557, V: 55552, W: 55775, X: 55255, Y: 55222, Z: 71247, 0: 75557, 1: 26227, 2: 71747, 3: 71717, 4: 55711, 5: 74717, 6: 74757, 7: 71111, 8: 75757, 9: 75717, '.': 2, '-': 700, '%': 51245, ':': 2020, '/': 11244, '+': 2720 };
/* the order in which dots of a 4 x 4 block change colour: this gives the checkered shading of old games */
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const STEEL = ['#4c5661', '#7d8a96', '#aab6bf', '#d3dbe0', '#f6f9fa'], GOLD = ['#7a5318', '#b9852c', '#e5b54b', '#ffe08a'], CARD = ['#8a5a2e', '#b57b40', '#d39a58', '#ecc084'];

function pen(canvas) {
  const c = canvas.getContext('2d');
  const d = {
    c, w: canvas.width, h: canvas.height,
    r(x, y, w, h, colour) { c.fillStyle = colour; c.fillRect(round(x), round(y), round(w), round(h)); },
    box(x, y, w, h, fill, edge) { d.r(x, y, w, h, edge); d.r(x + 1, y + 1, w - 2, h - 2, fill); },
    line(x0, y0, x1, y1, colour, w = 1) {
      const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))));
      for (let i = 0; i <= n; i++) d.r(x0 + ((x1 - x0) * i) / n - floor(w / 2), y0 + ((y1 - y0) * i) / n - floor(w / 2), w, w, colour);
    },
    disc(x, y, r, colour) { for (let j = -ceil(r); j <= r; j++) { const w = floor(Math.sqrt(max(0, r * r + r * 0.6 - j * j))); if (abs(j) <= r) d.r(x - w, y + j, 2 * w + 1, 1, colour); } },
    ring(x, y, r, colour, w = 1) { d.disc(x, y, r, colour); c.save(); c.globalCompositeOperation = 'destination-out'; d.disc(x, y, r - w, '#000'); c.restore(); },
    /* a ball or cap lit from the top left; colours run from dark to light */
    ball(x, y, r, colours) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r * 0.6) d.r(x + i, y + j, 1, 1, d.shade(colours, 0.52 - (i * 0.42 + j * 0.62) / r / 1.1, x + i, y + j));
    },
    shade(colours, k, x, y) { return colours[max(0, min(colours.length - 1, floor(k * (colours.length - 1) + (DITHER[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))]; },
    slope(x, y, w, h, colours, down = true) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d.r(x + i, y + j, 1, 1, d.shade(colours, down ? j / h : i / w, x + i, y + j)); },
    text(s, x, y, colour, size = 1) {
      for (const ch of String(s).toUpperCase()) {
        const rows = String(FONT[ch] ?? 0).padStart(5, '0');
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if ((rows[j] >> (2 - i)) & 1) d.r(x + i * size, y + j * size, size, size, colour);
        x += 4 * size;
      }
    },
    /* rows of letters, one colour per letter, turned by an angle */
    sprite(rows, colours, x, y, turn = 0) {
      const w = rows[0].length, h = rows.length, R = ceil(hypot(w, h) / 2), s = sin(turn), k = cos(turn);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = round(i * k + j * s + (w - 1) / 2), v = round(-i * s + j * k + (h - 1) / 2), colour = colours[rows[v]?.[u]]; if (colour) d.r(x + i, y + j, 1, 1, colour); }
    },
  };
  return d;
}

/* ---- the first screen: 112 x 84 dots, the power button is in the middle ---- */
function drawSupply(canvas, on, blink) {
  const d = pen(canvas), copper = (...p) => { for (const [colour, w] of [['#5a2f14', 5], ['#c47a3c', 3], ['#eab077', 1]]) for (let i = 2; i < p.length; i += 2) d.line(p[i - 2], p[i - 1], p[i], p[i + 1], colour, w); };
  d.c.clearRect(0, 0, 112, 84);
  copper(14, 16, 14, 30, 24, 40, 40, 40); copper(98, 24, 98, 32, 90, 40, 70, 40); copper(16, 66, 26, 66, 38, 54); copper(96, 66, 86, 66, 74, 54);
  /* usb socket */
  d.r(5, 5, 22, 15, '#0006'); d.slope(3, 0, 22, 17, STEEL.slice(1).reverse()); d.r(3, 16, 22, 1, STEEL[0]); d.r(7, 6, 14, 5, STEEL[0]); d.r(9, 8, 10, 1, '#1a2027'); d.r(5, 17, 3, 3, GOLD[2]); d.r(20, 17, 3, 3, GOLD[2]);
  /* two capacitors seen from above */
  for (const [x, y, r] of [[98, 14, 10], [100, 65, 8]]) { d.disc(x + 2, y + 2, r, '#0006'); d.disc(x, y, r, '#20252d'); d.ball(x, y, r - 2, STEEL.slice(1)); for (let j = -r + 2; j <= r - 2; j++) { const w = floor(Math.sqrt((r - 2) ** 2 + (r - 2) * 0.6 - j * j)); if (w > r * 0.45) d.r(x - w, y + j, w - r * 0.4, 1, '#20252d'); } d.r(x - 1, y - 3, 1, 7, STEEL[1]); d.r(x - 3, y, 6, 1, STEEL[1]); }
  /* coil */
  d.r(5, 59, 21, 19, '#0006'); d.box(3, 57, 21, 19, '#3d444d', '#1d2228'); d.ball(13, 66, 7, ['#8f4f22', '#c47a3c', '#eab077']); d.ball(13, 66, 3, ['#20252d', '#3d444d']);
  /* power lamp */
  d.r(2, 39, 9, 6, '#0006'); d.r(1, 38, 9, 5, STEEL[3]); d.r(3, 38, 5, 5, on ? '#5dff8f' : '#55675c'); if (on) { d.r(2, 36, 7, 1, '#5dff8f88'); d.r(2, 44, 7, 1, '#5dff8f88'); }
  /* the button */
  d.r(33, 19, 52, 52, '#0006'); d.box(30, 15, 52, 52, '#2b3139', '#0c0f13'); d.r(31, 16, 50, 1, '#4b545f'); d.r(31, 16, 1, 50, '#4b545f');
  for (const x of [34, 77]) for (const y of [19, 62]) { d.disc(x, y, 2, STEEL[2]); d.r(x - 1, y - 1, 2, 1, STEEL[4]); }
  d.disc(56, 41, 21, '#0c0f13'); d.ring(56, 41, 20, on ? '#5dff8f' : blink ? '#ffd23f' : '#7a6420', 2); d.disc(56, 41, 18, '#0c0f13');
  const y = on ? 42 : 39;
  if (!on) d.disc(56, 43, 16, '#7d1710');
  d.ball(56, y, 16, on ? ['#a31f14', '#d93a22', '#f4573a'] : ['#b3261a', '#e2412a', '#ff6242', '#ff9a78']);
  for (const [r, colour] of [[8, '#fff']]) for (let a = -0.95; a < 4.1; a += 0.05) d.r(56 + cos(a) * r - 0.5, y + 1 + sin(a) * r - 0.5, 2, 2, colour);
  d.r(54, y - 11, 5, 11, on ? '#d93a22' : '#e2412a'); d.r(55, y - 9, 3, 9, '#fff');
}

/* ---- the conveyor near the end. t is the time in seconds, on = the signal has arrived ---- */
/* the wall and the floor behind the conveyor never change, so they are drawn once for each width */
const halls = {};
function hall(W, mid) {
  if (halls[W]) return halls[W];
  const canvas = halls[W] = Object.assign(document.createElement('canvas'), { width: W, height: 84 }), d = pen(canvas);
  d.slope(0, 0, W, 60, ['#8fa3b3', '#b4c4cf', '#d2dde3']); d.r(0, 60, W, 24, '#5d6b78');
  for (let x = 0; x < W; x += 24) { d.r(x, 0, 1, 60, '#8fa3b3'); d.r(x + 1, 0, 1, 60, '#dbe5ea'); }
  for (let x = -8; x < W; x += 12) for (let j = 0; j < 5; j++) d.r(x + j, 79 + j, 6, 1, '#f3bd35');
  d.r(0, 78, W, 1, '#2a323b');
  for (const x of [12, mid - 60, mid + 56, W - 18]) { d.r(x, 56, 6, 24, '#2a323b'); d.r(x + 1, 56, 2, 24, '#48545f'); }
  return canvas;
}
/* The conveyor. Every box is one certificate and carries its number. It passes the sensor, stops under the press and gets its stamp.
   Gives back where the boxes are, so that they can be pressed. */
function drawMachine(canvas, t, on, count) {
  const d = pen(canvas), W = d.w, step = 44, mid = floor(W / 2), boxes = [];
  /* a round is all the boxes and then free places, so that the same box is never seen twice at once */
  const round1 = max(count, ceil(W / step) + 1), busy = count * 2.2, whole = busy + (round1 - count) * 0.8, rest = t % whole, full = rest < busy;
  const place = full ? rest / 2.2 : count + (rest - busy) / 0.8, turn = floor(t / whole) * round1 + floor(place), k = place % 1;
  const go = full ? min(1, k / 0.62) : k, ease = full ? go * go * (3 - 2 * go) : go, press = full && k > 0.64 ? sin(((k - 0.64) / 0.36) * PI) : 0;
  canvas.getContext('2d').drawImage(hall(W, mid), 0, 0);
  /* the lamp tower stands behind the belt */
  const L = mid - (W > 200 ? 52 : 46); d.r(L + 3, 27, 2, 21, '#4c5661');
  for (const [i, off, lit] of [[0, '#6b2c26', !on && '#ff4d3a'], [1, '#6b5a22', false], [2, '#1f5a39', on && '#5dff8f']]) d.box(L, 6 + i * 7, 8, 8, lit || off, '#1d2228');
  for (let i = -ceil(mid / step) - 1; i <= ceil(mid / step) + 1; i++) {
    const n = turn - i, which = n % round1, x = round(mid - 11 + (i - 1 + ease) * step), y = 31;
    if (n < 0 || which >= count) continue;
    boxes.push([which, x + 11]);
    const done = i > 0 || (i === 0 && k > 0.82), number = String(which + 1);
    d.box(x, y, 22, 17, CARD[[2, 1, 3][which % 3]], CARD[0]); d.r(x + 1, y + 1, 20, 1, CARD[3]);
    d.r(x + 11 - number.length * 2 - 1, y + 2, number.length * 4 + 1, 7, '#fff8e6'); d.text(number, x + 11 - number.length * 2, y + 3, '#2a1c04');
    if (done) { d.box(x + 5, y + 9, 12, 7, '#e9fff0', '#1f9d55'); d.line(x + 8, y + 12, x + 10, y + 14, '#1f9d55'); d.line(x + 10, y + 14, x + 14, y + 10, '#1f9d55'); }
  }
  /* the sensor, its beam stops at a box */
  const S = mid - 28, seen = boxes.some(([, x]) => abs(x - S) < 12);
  d.r(S - 1, 0, 2, 17, STEEL[1]); d.box(S - 4, 15, 8, 7, seen ? '#5dff8f' : '#f3bd35', '#2a1c04');
  if (on) for (let y = 23; y < (seen ? 30 : 47); y += 3) d.r(S - 1, y, 1, 2, '#ff4d3a');
  /* belt and rollers */
  const run = (turn + ease) * step;
  d.r(0, 48, W, 11, '#14191f'); d.r(0, 50, W, 7, '#3b4651'); d.r(0, 50, W, 1, '#667481');
  for (let x = -8; x < W + 8; x += 8) { d.r(x + (run % 8), 48, 3, 1, '#4a5662'); d.r(x + 8 - (run % 8), 58, 3, 1, '#4a5662'); }
  for (let x = 10; x < W; x += 22) { d.disc(x, 53, 3, '#14191f'); d.disc(x, 53, 2, STEEL[2]); d.r(x + cos(run / 3) * 1.5, 53 + sin(run / 3) * 1.5, 1, 1, '#14191f'); }
  /* press */
  const down = round(press * 8);
  const half = W < 110 ? 12 : 16;
  d.r(mid - half, 0, 2 * half, 9, '#2f6fb5'); d.r(mid - half, 0, 2 * half, 1, '#7db4ea'); d.r(mid - half, 8, 2 * half, 1, '#1b4778'); d.r(mid - 3, 9, 6, 8 + down, STEEL[2]); d.r(mid - 3, 9, 1, 8 + down, STEEL[4]); d.r(mid + 2, 9, 1, 8 + down, STEEL[1]); d.box(mid - 9, 16 + down, 18, 7, '#e2412a', '#7d1710'); d.r(mid - 8, 17 + down, 16, 1, '#ff9a78');
  const C = min(mid + 26, W - 36);
/* how many certificates there are */
  d.box(C, 4, 34, 17, '#0c0f13', '#4c5661'); d.text(String(on ? min(count, 999) : 0).padStart(3, '0'), C + 6, 8, on ? '#ff5a42' : '#552420', 2); d.text('total', C + 8, 23, '#2a323b');
  /* motor under the belt, its wheel turns with the belt */
  d.box(mid - 20, 62, 28, 15, '#2f6fb5', '#1b4778'); d.r(mid - 19, 63, 26, 2, '#7db4ea'); for (let i = 0; i < 5; i++) d.r(mid - 16 + i * 4, 66, 1, 9, '#1b4778'); d.r(mid + 8, 68, 5, 3, STEEL[1]);
  d.disc(mid + 19, 69, 7, '#14191f'); d.disc(mid + 19, 69, 6, STEEL[2]); for (let i = 0; i < 4; i++) d.line(mid + 19, 69, mid + 19 + cos(run / 7 + i * PI / 2) * 5, 69 + sin(run / 7 + i * PI / 2) * 5, STEEL[0]); d.disc(mid + 19, 69, 1, '#14191f');
  return boxes;
}

/* ---- parts that sit on the copper ---- */
function drawPart(d, x, y, kind, shadow = false) {
  if (shadow) d.r(x - 7, y - 3, 17, 9, '#0006'); d.r(x - 8, y - 4, 16, 8, STEEL[3]); d.r(x - 8, y + 3, 16, 1, STEEL[1]);
  if (kind === 0) { d.r(x - 10, y - 4, 20, 8, STEEL[3]); d.r(x - 10, y + 3, 20, 1, STEEL[1]); d.r(x - 7, y - 4, 14, 8, '#1a1f25'); d.r(x - 7, y - 4, 14, 1, '#454e58'); d.text('103', x - 5, y - 2, '#cfd6da'); }
  if (kind === 1) { d.r(x - 6, y - 4, 12, 8, '#b98a5a'); d.r(x - 6, y - 4, 12, 1, '#e0b98c'); d.r(x - 6, y + 3, 12, 1, '#7c5630'); }
  if (kind === 2) { d.r(x - 6, y - 4, 12, 8, '#f3f6ef'); d.r(x - 6, y + 3, 12, 1, '#b6bfb3'); d.r(x + 2, y - 4, 2, 8, '#2fae5f'); }
}

const ROBOT = ['..rr.rrr.rr..', '.ggggggggggg.', '.gggwwwwwggg.', 'kkggwbbbwggkk', 'kkggwbbbwggkk', 'kkggwwwwwggkk', 'kkgggggggggkk', 'kkgyyyyyyygkk', '.ggyyyyyyygg.', '.ggyyyyyyygg.', '.ggggggggggg.', '..ggggggggg..'];

const SCENES = {
  /* seen from above: the track runs down the screen and the robot stays on it */
  follower(d, t) {
    d.r(0, 0, 64, 40, '#e9e4d2'); for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) d.r(i * 8 - 4 + (j % 2) * 4, (j * 8 + t * 9) % 40, 1, 1, '#c6bfa6');
    const at = y => 32 + sin(y / 8 - t * 1.2) * 9 + sin(y / 17 - t * 0.55) * 7;
    for (let y = 0; y < 40; y++) d.r(at(y) - 2, y, 4, 1, '#20252d');
    const turn = atan2(at(26) - at(15), 11) * -0.8;
    d.sprite(ROBOT, { k: '#4c5661', g: '#1f9d55', w: '#e9fff0', b: '#1b4778', y: '#ffd23f', r: '#ff3b30' }, at(20), 20, turn);
  },
  motor(d, t) {
    d.r(0, 0, 64, 40, '#1c2740'); d.r(0, 0, 64, 8, '#2d3d63'); d.text('RPM', 2, 2, '#9fc2ff');
    const wave = q => (q % 4 < 2 ? 1 - Math.exp(-(q % 4) * 4) * cos((q % 4) * 9) : Math.exp(-((q % 4) - 2) * 4) * cos(((q % 4) - 2) * 9));
    d.text(round(600 + 900 * wave(t)), 46, 2, '#ffd23f');
    for (let y = 13; y < 40; y += 6) d.r(0, y, 36, 1, '#27355a');
    for (let i = 0; i < 36; i++) { const q = max(0, t - (36 - i) / 12), y = 33 - wave(q) * 15, z = 33 - wave(max(0, q - 1 / 12)) * 15; d.r(i, min(y, z), 1, abs(y - z) + 1, '#5dff8f'); }
    d.disc(50, 25, 12, '#0c1220'); d.ball(50, 25, 11, STEEL); d.disc(50, 25, 8, '#2d3d63');
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.094; d.line(50, 25, 50 + cos(a) * 7, 25 + sin(a) * 7, '#ff6242', 2); }
    d.disc(50, 25, 2, '#ffd23f');
  },
  conveyor(d, t) {
    const run = t * 11;
    d.r(0, 0, 64, 40, '#c9d6dd'); d.r(0, 31, 64, 9, '#5d6b78'); d.r(0, 0, 64, 3, '#8fa3b3');
    for (let i = -1; i < 4; i++) { const n = i - floor(run / 24), tall = ((n % 3) + 3) % 3 === 0, x = i * 24 + (run % 24), h = tall ? 14 : 9; d.box(x, 25 - h, 12, h, CARD[tall ? 1 : 2], CARD[0]); d.r(x + 1, 26 - h, 10, 1, CARD[3]); d.r(x + 5, 25 - h, 2, h, '#f0e2c4'); }
    d.r(0, 25, 64, 7, '#14191f'); d.r(0, 26, 64, 5, '#3b4651'); for (let x = -6; x < 64; x += 6) d.r(x + (run % 6), 25, 2, 1, '#73818e'); for (let x = 5; x < 64; x += 11) { d.disc(x, 28, 2, STEEL[2]); d.r(x + cos(run / 2) * 1.2, 28 + sin(run / 2) * 1.2, 1, 1, '#14191f'); }
    d.box(41, 3, 9, 6, '#f3bd35', '#7a5318'); d.r(45, 6, 1, 1, '#ff3b30'); for (let y = 10; y < 25; y += 2) d.r(45, y, 1, 1, '#ff3b30');
  },
  /* seen from above: a box comes in, the table turns, and the box leaves up or down in turn */
  turntable(d, t) {
    const q = (t * 0.45) % 2, n = q % 1, up = q < 1, turn = n < 0.35 ? 0 : n < 0.5 ? (n - 0.35) / 0.15 : n < 0.85 ? 1 : 1 - (n - 0.85) / 0.15, a = turn * PI / 2;
    d.r(0, 0, 64, 40, '#c9d6dd'); d.r(0, 14, 26, 12, '#3b4651'); d.r(34, 0, 12, 40, '#3b4651');
    for (let x = 1; x < 26; x += 4) d.r(x, 15, 1, 10, '#73818e'); for (let y = 1; y < 40; y += 4) d.r(35, y, 10, 1, '#73818e');
    d.disc(40, 20, 12, '#14191f'); d.disc(40, 20, 11, STEEL[1]); for (let i = -2; i < 3; i++) { const c = cos(a), s = sin(a), k = i * 4; d.line(40 + c * k + s * 7, 20 + s * k - c * 7, 40 + c * k - s * 7, 20 + s * k + c * 7, STEEL[3]); }
    const x = n < 0.35 ? -8 + (n / 0.35) * 48 : 40, y = n < 0.5 ? 20 : 20 + (up ? -1 : 1) * min(1, (n - 0.5) / 0.33) * 28;
    if (n < 0.85) { d.box(x - 5, y - 5, 10, 10, CARD[2], CARD[0]); d.r(x - 1, y - 4, 2, 8, CARD[3]); }
  },
  /* seen by the car: the marker moves aside and the green frame follows it */
  marker(d, t) {
    const x = Math.round(22 + sin(t * 0.9) * 13), y = 9;
    d.r(0, 0, 64, 40, '#b9c4cc'); d.r(0, 30, 64, 10, '#6f7c88'); d.r(31, 0, 1, 40, '#8f9ba6');
    d.r(x, y, 20, 20, '#ffffff'); d.r(x + 2, y + 2, 16, 16, '#14191f');
    [[1, 0], [2, 0], [0, 1], [2, 2], [3, 2], [1, 3], [3, 3]].forEach(([a, c]) => d.r(x + 4 + a * 3, y + 4 + c * 3, 3, 3, '#ffffff'));
    d.r(x - 2, y - 2, 24, 1, '#35c46a'); d.r(x - 2, y + 21, 24, 1, '#35c46a'); d.r(x - 2, y - 2, 1, 24, '#35c46a'); d.r(x + 21, y - 2, 1, 24, '#35c46a');
    d.r(Math.min(31, x + 10), 34, Math.abs(x + 10 - 31) + 1, 2, '#ff3b30');
  },
  /* two green parts, then two blue parts, land on the tray */
  batching(d, t) {
    const n = (t * 0.7) % 8, x = n < 1 ? -8 + n * 27 : n < 3 ? 19 : n < 4 ? 19 + (n - 3) * 26 : n < 6 ? 45 : 45 + (n - 6) * 14;
    d.r(0, 0, 64, 40, '#e6dcc4'); d.r(0, 30, 64, 10, '#8f8874'); d.r(0, 28, 64, 6, '#14191f'); d.r(0, 29, 64, 4, '#3b4651'); for (let i = 2; i < 64; i += 7) d.r(i, 30, 2, 2, STEEL[2]);
    d.r(13, 0, 13, 8, '#1f7a45'); d.r(39, 0, 13, 8, '#1b4778'); d.r(17, 8, 5, 2, '#14191f'); d.r(43, 8, 5, 2, '#14191f');
    d.r(x - 8, 26, 17, 2, '#4c5661'); d.r(x - 8, 22, 1, 5, '#4c5661'); d.r(x + 8, 22, 1, 5, '#4c5661');
    [[1, '#35c46a'], [2, '#35c46a'], [4, '#4a9be8'], [5, '#4a9be8']].forEach(([at, c], i) => { if (n < at) return; const f = min(1, (n - at) * 2); d.r(x - 6 + (i % 2) * 7, (i < 2 ? 22 : 18) - (1 - f) * (i < 2 ? 12 : 8), 5, 4, c); });
  },
  /* the tank empties a little with every bottle */
  bottles(d, t) {
    const n = t * 0.8, k = n % 1, full = 1 - (floor(n) % 10) / 10, fills = k > 0.45 && k < 0.85, shift = k < 0.45 ? k / 0.45 : 1;
    d.r(0, 0, 64, 40, '#dfe9ef'); d.r(0, 34, 64, 6, '#5d6b78'); d.r(0, 32, 64, 3, '#14191f');
    d.box(20, 1, 24, 14, '#f6f9fa', '#4c5661'); const h = max(1, round(12 * full)); d.r(21, 14 - h, 22, h, '#4aa3e0'); d.r(21, 14 - h, 22, 1, '#a9dcff'); d.r(30, 15, 4, 3, '#4c5661');
    if (fills) d.r(31, 18, 2, 12, '#4aa3e0');
    for (let i = -2; i < 3; i++) { const x = 32 + (i - 1 + shift) * 18, f = i < 0 ? 0 : i === 0 ? (k < 0.45 ? 0 : min(1, (k - 0.45) / 0.4)) : 1, g = i > 0 ? 1 : f; d.r(x - 1, 18, 3, 3, '#8fa3b3'); d.box(x - 3, 21, 7, 11, '#ffffff', '#8fa3b3'); d.r(x - 2, 31 - round(9 * g), 5, round(9 * g), '#4aa3e0'); }
  },
  /* the platform carries a box from the lower belt to the upper one */
  lift(d, t) {
    const n = (t * 0.35) % 1, y = n < 0.25 ? 32 : n < 0.45 ? 32 - ((n - 0.25) / 0.2) * 20 : n < 0.75 ? 12 : 12 + ((n - 0.75) / 0.25) * 20, x = n < 0.25 ? -6 + (n / 0.25) * 38 : n < 0.45 ? 32 : 32 + ((n - 0.45) / 0.3) * 38;
    d.r(0, 0, 64, 40, '#d9cfe6'); d.r(22, 0, 2, 40, STEEL[1]); d.r(41, 0, 2, 40, STEEL[1]); for (let j = 2; j < 40; j += 5) { d.r(22, j, 2, 1, STEEL[3]); d.r(41, j, 2, 1, STEEL[3]); }
    d.r(0, 32, 21, 4, '#14191f'); d.r(0, 33, 21, 2, '#5d6b78'); d.r(44, 12, 20, 4, '#14191f'); d.r(44, 13, 20, 2, '#5d6b78');
    d.r(32, 0, 1, y, '#4c5661'); d.r(24, y, 17, 3, '#e0a21a'); d.r(24, y, 17, 1, '#ffe08a');
    if (n < 0.75) { d.box(x - 5, y - 9, 10, 9, CARD[2], CARD[0]); d.r(x - 1, y - 8, 2, 7, CARD[3]); }
    d.r(19, 29, 2, 2, y > 31 ? '#5dff8f' : '#7d1710'); d.r(44, 9, 2, 2, y < 13 ? '#5dff8f' : '#7d1710');
  },
  /* low and high light beams: small parts are pushed off the belt */
  heights(d, t) {
    d.r(0, 0, 64, 40, '#c9d6dd'); d.r(0, 26, 64, 7, '#14191f'); d.r(0, 27, 64, 5, '#3b4651'); d.r(0, 33, 64, 7, '#5d6b78');
    const run = t * 13, n0 = floor(run / 32); let low = false, high = false, push = 0;
    for (let i = -1; i < 3; i++) { const tall = (((i - n0) % 2) + 2) % 2 === 0, x = i * 32 + (run % 32), h = tall ? 17 : 9; if (x > 10 && x < 24) { low = true; high ||= tall; } const away = !tall && x > 40 ? min(1, (x - 40) / 9) : 0; if (away) push = max(push, sin(min(1, away) * PI)); d.box(away ? 40 : x, 26 - h + away * 20, 10, h, tall ? '#e2763a' : '#4a9be8', '#14191f'); }
    d.r(22, 6, 2, 21, STEEL[0]); d.r(21, 10, 4, 3, high ? '#5dff8f' : '#ff3b30'); d.r(21, 19, 4, 3, low ? '#5dff8f' : '#ff3b30');
    d.r(41, 0, 8, 5, STEEL[1]); d.r(44, 5, 2, 3 + push * 8, STEEL[3]); d.r(40, 8 + push * 8, 10, 2, STEEL[0]);
  },
  /* seen from above: green and blue parts leave at their own pusher */
  colors(d, t) {
    d.r(0, 0, 64, 40, '#ece7da'); d.r(0, 9, 64, 11, '#3b4651'); d.r(22, 20, 11, 20, '#3b4651'); d.r(46, 20, 11, 20, '#3b4651'); d.r(22, 36, 11, 4, '#1f7a45'); d.r(46, 36, 11, 4, '#1b4778');
    const run = t * 14, n0 = floor(run / 26), hit = [0, 0];
    for (let i = -1; i < 5; i++) { const kind = (((i - n0) % 3) + 3) % 3, x0 = i * 26 + (run % 26) - 10, stop = kind === 0 ? 24 : kind === 1 ? 48 : 99, off = max(0, x0 - stop); if (kind < 2 && off > 0 && off < 9) hit[kind] = sin((off / 9) * PI); d.box(min(x0, stop), 11 + off, 7, 7, ['#35c46a', '#4a9be8', '#f6f9fa'][kind], '#14191f'); }
    [[27, 0], [51, 1]].forEach(([x, k]) => { d.r(x - 3, 0, 7, 3, STEEL[1]); d.r(x, 3, 1, 2 + hit[k] * 6, STEEL[0]); d.r(x - 4, 5 + hit[k] * 6, 9, 2, '#b3261a'); });
  },
  /* a drive with its display: the speed goes up in steps and comes back down in reverse */
  drive(d, t) {
    const hz = [10, 30, 50, 30, 10, -10, -30, -50, -30, -10], n = t * 0.7, k = floor(n) % 10, v = hz[k], p = hz[(k + 9) % 10], now = p + (v - p) * min(1, (n % 1) * 3);
    d.r(0, 0, 64, 40, '#26324a'); d.box(3, 2, 25, 36, '#e8ecef', '#14191f'); d.r(6, 5, 19, 10, '#1a0b0b'); d.text(String(round(abs(now))).padStart(2, '0'), 8, 7, '#ff5a45', 1); d.text('HZ', 17, 7, '#ff5a45');
    d.r(6, 18, 5, 4, now > 0 ? '#5dff8f' : '#7d8a96'); d.r(13, 18, 5, 4, now < 0 ? '#ffd23f' : '#7d8a96'); d.r(20, 18, 5, 4, '#e2412a'); for (let y = 25; y < 36; y += 3) d.r(6, y, 19, 1, '#aab6bf');
    d.r(32, 20, 31, 1, '#4c5f86'); for (let i = 0; i < 31; i++) { const m = max(0, n - (30 - i) / 9), j = floor(m) % 10, b = hz[(j + 9) % 10], y = 20 - (b + (hz[j] - b) * min(1, (m % 1) * 3)) * 0.32; d.r(32 + i, min(y, 20), 1, abs(20 - y) + 1, '#3b5f8f'); d.r(32 + i, y - 1, 1, 2, '#5dff8f'); }
  },
  /* the stamp that matches the box comes down */
  stamp(d, t) {
    const n = t * 0.5, light = floor(n) % 2 === 0, k = n % 1, down = k > 0.45 && k < 0.8 ? sin(((k - 0.45) / 0.35) * PI) : 0, slide = light ? 0 : 1, s = k < 0.3 ? (light ? 1 - k / 0.3 : k / 0.3) : slide, off = s * -16, x = k < 0.3 ? -12 + (k / 0.3) * 38 : k > 0.85 ? 26 + ((k - 0.85) / 0.15) * 40 : 26;
    d.r(0, 0, 64, 40, '#c99a62'); for (let i = 0; i < 40; i += 8) d.r(0, i, 64, 1, '#b5834b'); d.r(0, 33, 64, 7, '#8a5a2e'); d.r(0, 33, 64, 1, '#ecc084'); d.r(8, 5, 50, 3, STEEL[1]); d.r(8, 5, 50, 1, STEEL[4]);
    [[32, '#4a9be8', light], [48, '#ffd23f', !light]].forEach(([c, colour, mine]) => { const y = mine ? down * 7 : 0, q = c + off; d.r(q - 4, 3, 9, 9, STEEL[2]); d.r(q - 4, 3, 9, 1, STEEL[4]); d.r(q - 1, 12, 3, 3 + y, STEEL[0]); d.r(q - 3, 14 + y, 7, 3, colour); });
    d.box(x, 23, 12, 10, light ? '#f6f9fa' : '#3a3f47', '#14191f'); if (k > 0.62) d.r(x + 4, 24, 4, 1, light ? '#4a9be8' : '#ffd23f');
  },
  sensor(d, t) {
    const v = q => 24 + sin(q * 0.5) * 3 + sin(q * 1.7) * 1.2, k = v(t);
    d.r(0, 0, 64, 40, '#123a4a'); for (let y = 6; y < 40; y += 7) d.r(20, y, 42, 1, '#1d5468');
    d.disc(9, 31, 6, '#f6f9fa'); d.r(6, 5, 7, 24, '#f6f9fa'); d.r(7, 4, 5, 1, '#f6f9fa'); d.disc(9, 31, 4, '#ff4d3a'); d.r(8, 7, 3, 20, '#b8c6cf'); const h = (k - 17) * 1.7; d.r(8, 28 - h, 3, h, '#ff4d3a'); d.r(7, 29, 1, 2, '#ffb3a6');
    for (let i = 0; i < 42; i++) { const y = 41 - (v(t - (42 - i) / 6) - 17) * 2.2; d.r(20 + i, y, 1, 40 - y, '#1f7f8f'); d.r(20 + i, y, 1, 2, '#7ff0e0'); }
    d.text(k.toFixed(1) + 'C', 42, 2, '#ffd23f');
  },
  arm(d, t) {
    const q = t * 0.8, x = 40 + cos(q) * 13, y = 21 + sin(q * 2) * 5, L = 19, r = min(2 * L - 1, hypot(x - 16, y - 32)), a = atan2(y - 32, x - 16) - acos(r / (2 * L)), ex = 16 + cos(a) * L, ey = 32 + sin(a) * L;
    d.r(0, 0, 64, 40, '#f2d9a8'); d.r(0, 34, 64, 6, '#a9743c'); d.r(0, 34, 64, 1, '#d39a58');
    d.r(8, 30, 17, 5, '#2b3139'); d.r(10, 28, 13, 3, '#4b545f');
    d.line(16, 30, ex, ey, '#a8430f', 6); d.line(16, 30, ex, ey, '#ff8a2a', 4); d.line(ex, ey, x, y, '#a8430f', 5); d.line(ex, ey, x, y, '#ffa64d', 3); d.disc(ex, ey, 3, '#2b3139'); d.disc(ex, ey, 1, STEEL[3]); d.disc(16, 30, 3, '#2b3139');
    d.r(x - 3, y, 7, 2, '#2b3139'); d.r(x - 3, y + 2, 2, 4, '#2b3139'); d.r(x + 2, y + 2, 2, 4, '#2b3139'); d.box(50, 27, 9, 8, '#5fa8e8', '#1b4778');
  },
  car(d, t) {
    d.r(0, 0, 64, 40, '#8fd3f4'); d.disc(52, 7, 4, '#ffe08a');
    for (let x = 0; x < 64; x++) { d.r(x, 20 - sin((x + t * 4) / 9) * 4, 1, 14, '#5aa86a'); d.r(x, 24 - sin((x + t * 9) / 5) * 2, 1, 10, '#3c8450'); }
    d.r(0, 29, 64, 11, '#4a5058'); for (let i = -1; i < 5; i++) d.r(i * 16 + 16 - ((t * 22) % 16), 35, 8, 1, '#f3f6ef');
    const y = 19 + (sin(t * 11) > 0.6 ? 1 : 0);
    d.r(22, y, 14, 6, '#b3261a'); d.r(24, y + 1, 5, 4, '#cdefff'); d.r(30, y + 1, 5, 4, '#cdefff'); d.r(16, y + 5, 28, 6, '#e2412a'); d.r(16, y + 5, 28, 1, '#ff9a78'); d.r(43, y + 6, 2, 2, '#ffe08a'); d.r(27, y - 3, 4, 3, '#20252d'); d.r(28 + ((t * 6) % 2), y - 2, 1, 1, '#5dff8f');
    for (const x of [22, 38]) { d.disc(x, 30, 3, '#14191f'); d.disc(x, 30, 1, STEEL[3]); }
    for (let i = 1; i < 4; i++) if ((t * 4) % 4 > i) for (let j = -i; j <= i; j++) d.r(46 + i * 4 - abs(j) / 2, y + 7 + j, 1, 1, '#ffffff');
  },
  drone(d, t) {
    const y = 18 + sin(t * 1.3) * 3, k = sin(t * 0.9) * 2;
    d.r(0, 0, 64, 40, '#5b6fd6'); d.r(0, 12, 64, 12, '#8f86e0'); d.r(0, 24, 64, 9, '#f0a6b8'); for (let x = 0; x < 64; x += 2) { d.r(x, 11, 1, 1, '#8f86e0'); d.r(x, 23, 1, 1, '#f0a6b8'); }
    for (let x = 0; x < 64; x++) d.r(x, 33 - abs(((x * 7) % 23) - 11) / 4, 1, 12, '#3a2f66');
    d.line(18, y + k, 46, y - k, '#14191f', 2); d.r(27, y - 3, 10, 6, '#f6f9fa'); d.r(27, y + 2, 10, 1, '#aab6bf'); d.r(30, y + 3, 4, 2, '#14191f'); d.r(28, y - 1, 2, 1, t % 1 < 0.5 ? '#ff3b30' : '#7d1710'); d.line(28, y + 3, 26, y + 7, '#14191f'); d.line(36, y + 3, 38, y + 7, '#14191f');
    for (const [x, s] of [[18, 1], [46, -1]]) { const w = 2 + floor((t * 19) % 3) * 2; d.r(x - 1, y + s * k - 3, 2, 3, '#14191f'); d.r(x - w, y + s * k - 4, 2 * w, 1, '#ffffff'); }
  },
  scope(d, t) {
    d.r(0, 0, 64, 40, '#0b2a22'); for (let x = 0; x < 64; x += 8) d.r(x, 0, 1, 40, '#164636'); for (let y = 4; y < 40; y += 8) d.r(0, y, 64, 1, '#164636');
    const f = (x, k) => (k ? 20 + (sin(x / 9 - t * 2) > 0 ? -6 : 6) : 20 - sin(x / 5 - t * 3) * 12 * (0.75 + 0.25 * sin(t)));
    for (const [k, colour] of [[1, '#ffd23f'], [0, '#5dff8f']]) for (let x = 0; x < 64; x++) { const a = f(x, k), b = f(x + 1, k); d.r(x, min(a, b), 1, abs(a - b) + 1, colour); }
  },
  lights(d, t) {
    const n = floor(t * 7) % 14, k = n < 8 ? n : 14 - n, C = ['#ff4d3a', '#ff8a2a', '#ffd23f', '#5dff8f', '#5dff8f', '#5fc8ff', '#7d8bff', '#e07dff'];
    d.r(0, 0, 64, 40, '#ece7da'); d.r(0, 18, 64, 3, '#cfc8b5'); for (let y = 24; y < 38; y += 4) for (let x = 2; x < 64; x += 4) d.r(x, y, 1, 1, '#8f8874'); d.r(0, 38, 64, 1, '#ff4d3a');
    for (let i = 0; i < 8; i++) { const x = 4 + i * 8, on = i === k; if (on) d.disc(x, 9, 4, C[i] + '66'); d.r(x - 2, 6, 5, 7, on ? C[i] : '#8a8f8c'); d.r(x - 1, 5, 3, 1, on ? C[i] : '#8a8f8c'); d.r(x - 1, 7, 1, 2, on ? '#ffffff' : '#c2c7c4'); d.r(x - 1, 13, 1, 11, '#6d757b'); d.r(x + 1, 13, 1, 13, '#6d757b'); }
  },
  code(d, t) {
    d.r(0, 0, 64, 40, '#231f36'); d.r(0, 0, 64, 6, '#3b3558'); for (const [i, c] of [[0, '#ff6242'], [1, '#ffd23f'], [2, '#5dff8f']]) d.r(2 + i * 4, 2, 2, 2, c);
    const rows = [[0, 5, 8], [0, 4, 6, 3], [2, 6, 3, 9], [2, 4, 11], [4, 9, 5], [2, 3], [0, 2], [0, 7, 4], [2, 5, 9, 2], [2, 13]], C = ['#ff8fb1', '#8fd3f4', '#ffd23f'], s = floor(t * 3);
    for (let j = 0; j < 7; j++) { const row = rows[(j + s) % rows.length]; let x = 3 + row[0] * 3; row.slice(1).forEach((w, i) => { const show = j < 6 ? w * 2 : min(w * 2, max(0, ((t * 3) % 1) * 40 - x)); d.r(x, 9 + j * 4, show, 2, C[(i + j) % 3]); x += w * 2 + 2; }); }
  },
};
/* a certificate without a picture of its own */
function paper(d, t) {
  d.r(0, 0, 64, 40, '#17305f'); d.r(8, 5, 50, 32, '#0006'); d.box(6, 3, 50, 32, '#fff8e6', '#c98f1d'); d.box(8, 5, 46, 28, '#fff8e6', '#e5b54b');
  d.r(18, 9, 26, 2, '#2a1c04'); d.r(23, 13, 16, 1, '#8a7a5a'); d.r(14, 18, 34, 1, '#b8a988'); d.r(14, 21, 34, 1, '#b8a988'); d.r(14, 24, 20, 1, '#b8a988'); d.r(12, 29, 14, 1, '#2a1c04');
  d.r(42, 27, 3, 9, '#b5301f'); d.r(47, 27, 3, 9, '#b5301f'); d.disc(46, 25, 5, '#c98f1d'); d.disc(46, 25, 4, '#ffd23f'); d.disc(46, 25, 2, '#ffeb9c');
  const s = floor(t * 9) % 40; if (s < 7) d.r(43 + s, 28 - s, 1, 1, '#fff');
}
/* the reset button: a push button with a steel body, soldered on the board */
function drawReset(canvas, down) {
  const d = pen(canvas);
  d.c.clearRect(0, 0, 40, 36);
  for (const y of [8, 23]) for (const x of [0, 34]) { d.r(x, y, 6, 5, STEEL[1]); d.r(x, y, 6, 1, STEEL[4]); d.r(x, y + 4, 6, 1, STEEL[0]); }
  d.r(7, 5, 30, 31, '#0006'); d.box(5, 2, 30, 31, STEEL[2], '#0c0f13'); d.slope(6, 3, 28, 29, STEEL.slice(1).reverse()); d.r(6, 3, 28, 1, '#fff'); d.r(6, 31, 28, 1, STEEL[0]);
  for (const x of [9, 30]) for (const y of [6, 28]) d.r(x - 1, y - 1, 3, 3, '#2b3139');
  d.disc(20, 18, 11, '#0c0f13');
  if (down) d.ball(20, 18, 8, ['#14171b', '#22272e', '#333b45']);
  else { d.disc(20, 18, 9, '#07090b'); d.disc(20, 16, 9, '#07090b'); d.ball(20, 14, 9, ['#1c2127', '#333b45', '#55606c', '#8b97a3']); }
}
const drawScene = (canvas, name, t) => { const d = pen(canvas); d.c.clearRect(0, 0, 64, 40); (name === 'certificate' ? paper : SCENES[name] ?? SCENES.scope)(d, t); };

/* the chip in the datasheet, with its numbered pins */
function drawPinout(canvas, count) {
  const half = max(2, ceil(count / 2)), d = pen(canvas), h = half * 11 + 5, ink = '#17305f';
  for (let n = 0; n < count; n++) { const left = n < half, y = 6 + (left ? n : 2 * half - 1 - n) * 11, s = String(n + 1); d.r(left ? 9 : 45, y + 2, 6, 3, ink); d.text(s, left ? 8 - s.length * 4 : 53, y + 1, ink); }
  d.box(14, 0, 32, h, '#fff', ink); d.box(15, 1, 30, h - 2, '#dfe7f6', '#fff'); d.r(27, 0, 6, 3, ink); d.r(28, 0, 4, 2, '#fff');
}
