// Hand-built voxel models for the walk-in table, one per menu id.
// Units are voxels, y = 0 is the table. 'G' = clear glass, '~#rrggbb' = see-through liquid.
(function () {
  const hash = (x, y, z, s = 0) => { const t = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + s * 4.581) * 43758.5453; return t - Math.floor(t); };
  const pick = (arr, s = 0) => (x, y, z) => arr[Math.floor(hash(x, y, z, s) * arr.length)];
  const F = (v, y) => typeof v === 'function' ? v(y) : v;
  const TAU = Math.PI * 2;

  class Vox {
    constructor() { this.m = new Map(); }
    put(x, y, z, c) { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (c) this.m.set(x + ',' + y + ',' + z, [x, y, z, c]); }
    get(x, y, z) { return this.m.get(Math.round(x) + ',' + Math.round(y) + ',' + Math.round(z)); }
    col(c, x, y, z, i) { return typeof c === 'function' ? c(x, y, z, i) : c; }
    // solid of revolution: rOut / rIn may be numbers or functions of y
    lathe(y0, y1, rOut, rIn, c, cx = 0, cz = 0) {
      for (let y = y0; y < y1; y++) {
        const ro = F(rOut, y), ri = rIn == null ? -1 : F(rIn, y), R = Math.ceil(ro);
        for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
          const d = Math.hypot(x, z);
          if (d <= ro && d > ri) this.put(cx + x, y, cz + z, this.col(c, cx + x, y, cz + z, { d, ro, ri, a: Math.atan2(z, x) }));
        }
      }
    }
    disc(y, rx, rz, e0, e1, c, cx = 0, cz = 0) {
      for (let x = -Math.ceil(rx); x <= rx; x++) for (let z = -Math.ceil(rz); z <= rz; z++) {
        const e = Math.hypot(x / rx, z / rz);
        if (e >= e0 && e <= e1) this.put(cx + x, y, cz + z, this.col(c, cx + x, y, cz + z, { e }));
      }
    }
    ellipsoid(cx, cy, cz, rx, ry, rz, c, { ang = 0, half = false } = {}) {
      const R = Math.ceil(Math.max(rx, rz)) + 1, ca = Math.cos(ang), sa = Math.sin(ang);
      for (let y = Math.floor(half ? cy : cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++)
          for (let z = Math.floor(cz - R); z <= Math.ceil(cz + R); z++) {
            const dx = x - cx, dz = z - cz, lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca, ly = y - cy;
            const v = (lx / rx) ** 2 + (ly / ry) ** 2 + (lz / rz) ** 2;
            if (v <= 1) this.put(x, y, z, this.col(c, x, y, z, { lx, ly, lz, v }));
          }
    }
    box(x0, y0, z0, x1, y1, z1, c) {
      for (let x = Math.round(x0); x < x1; x++) for (let y = Math.round(y0); y < y1; y++) for (let z = Math.round(z0); z < z1; z++) this.put(x, y, z, this.col(c, x, y, z, {}));
    }
    tube(pts, r, c) {
      for (let k = 0; k < pts.length - 1; k++) {
        const [a, b] = [pts[k], pts[k + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2) || 1;
        for (let s = 0; s <= n; s++) {
          const p = a.map((v, i) => v + (b[i] - v) * s / n);
          r < 0.6 ? this.put(p[0], p[1], p[2], this.col(c, p[0], p[1], p[2], {})) : this.ellipsoid(p[0], p[1], p[2], r, r, r, c);
        }
      }
    }
    topAt(x, z) { for (let y = 40; y >= 0; y--) if (this.get(x, y, z)) return y; return -1; }
    sprinkleTop(n, R, colors, seed = 1) {
      for (let k = 0; k < n; k++) {
        const a = hash(k, seed, 1) * TAU, r = Math.sqrt(hash(k, seed, 2)) * R, x = Math.round(Math.cos(a) * r), z = Math.round(Math.sin(a) * r);
        const y = this.topAt(x, z); if (y >= 0) this.put(x, y + 1, z, colors[k % colors.length]);
      }
    }
    sprinkleAt(y, n, R, colors, seed = 1) {
      for (let k = 0; k < n; k++) {
        const a = hash(k, seed, 3) * TAU, r = Math.sqrt(hash(k, seed, 4)) * R, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (!this.get(x, y, z)) this.put(x, y, z, colors[k % colors.length]);
      }
    }
    // drop voxels nobody can see (all six neighbours cover them)
    list() {
      const kind = c => c === 'G' ? 'glass' : c[0] === '~' ? 'water' : 'solid', out = [];
      for (const [x, y, z, c] of this.m.values()) {
        const k = kind(c);
        const hidden = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, d]) => {
          const n = this.get(x + a, y + b, z + d); return n && kind(n[3]) === k;
        });
        if (!hidden) out.push({ x, y, z, c, kind: k });
      }
      return out;
    }
  }

  // ---------- prefabs ----------
  function plate(v, { rx = 15, rz = rx, c = '#fbfaf6', rim = '#3d6fb6' } = {}) {
    v.disc(0, rx * 0.62, rz * 0.62, 0, 1, '#e4e0d4');
    v.disc(1, rx, rz, 0, 1, (x, y, z, i) => i.e > 0.93 ? rim : c);
    v.disc(2, rx, rz, 0.84, 1, (x, y, z, i) => i.e > 0.93 ? rim : c);
  }
  function bowl(v, { R = 13, H = 12, c, band }) {
    const ro = y => y < 2 ? 6.5 : 6.5 + (R - 6.5) * Math.pow((y - 2) / (H - 3), 0.6);
    const ri = y => y < 3 ? -1 : ro(y) - 1.4;
    v.lathe(0, H, ro, ri, (x, y, z, i) => i.d <= i.ro - 1.3 ? '#fbf8f0' : y === H - 1 ? '#ffffff' : band && y === H - 3 ? band : v.col(c, x, y, z, i));
    return ri;
  }
  const fill = (v, ri, level, c) => v.lathe(3, level, ri, null, c);
  function tumbler(v, { h = 22, r0 = 5.2, r1 = 6.2 } = {}) {
    const ro = y => r0 + (r1 - r0) * y / h;
    v.lathe(0, 2, ro, null, 'G');
    v.lathe(2, h, ro, y => ro(y) - 1, 'G');
    return { ri: y => ro(y) - 1, ro };
  }
  function straw(v, x, z, y0, y1, c1, c2) {
    for (let y = y0; y <= y1; y++) v.put(x, y, z, (y >> 1) % 2 ? c1 : c2);
    for (let k = 1; k <= 4; k++) v.put(x + k, y1 + 1, z, (k >> 1) % 2 ? c1 : c2);
  }
  function wheel(v, cx, cy, cz, R, rind, flesh, spoke, half = false) { // fruit slice standing on a rim
    for (let dx = -R; dx <= R; dx++) for (let dy = half ? 0 : -R; dy <= R; dy++) {
      const d = Math.hypot(dx, dy); if (d > R) continue;
      const c = d > R - 0.9 ? rind : spoke && Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.22 ? spoke : flesh;
      v.put(cx + dx, cy + dy, cz, c); v.put(cx + dx, cy + dy, cz + 1, c);
    }
  }
  const greens = ['#7cb342', '#8bc34a', '#689f38', '#9ccc65'];
  const scallion = ['#7cc242', '#5fa832', '#eaf5d0'];

  const MODELS = {
    // ----- bowls -----
    mifan(v) {
      const ri = bowl(v, { c: (x, y, z) => hash(x, y, z) < 0.07 ? '#2d5fa8' : '#f7f5ee', band: '#2d5fa8' });
      fill(v, ri, 11, '#fffdf5');
      v.ellipsoid(0, 10, 0, ri(11) + 0.3, 5, ri(11) + 0.3, pick(['#fffdf5', '#f4f0e2', '#ffffff', '#ece6d2']), { half: true });
    },
    miantiao(v) {
      const ri = bowl(v, { c: '#c0392b', band: '#f5d76e' });
      fill(v, ri, 10, pick(['#c88a3b', '#bf7f30']));
      for (let k = 0; k < 7; k++) for (let x = -11; x <= 11; x += 0.5) {
        const z = -7 + k * 2.3 + Math.sin(x * 0.55 + k * 1.7) * 1.3, y = 10 + (Math.sin(x * 0.7 + k * 2.3) > 0.4 ? 1 : 0);
        if (Math.hypot(x, z) < ri(10) - 0.6) v.put(x, y, z, k % 2 ? '#f2d27a' : '#e8c35f');
      }
      [[-5, -3, 0.4], [-2.5, -6, 0.9], [-6.5, 0, -0.3]].forEach(([x, z, a]) => v.ellipsoid(x, 11, z, 3, 0.7, 1.8, pick(['#6b2e1a', '#7d3a22']), { ang: a }));
      [[5, -3, 0.6], [3.5, -6.5, 1.3]].forEach(([x, z, a]) => v.ellipsoid(x, 11, z, 3.4, 0.8, 1.6, (X, Y, Z, i) => i.lx < -1.4 ? '#eaf5c8' : '#3f9b35', { ang: a }));
      v.ellipsoid(4, 11, 4, 2.6, 1.2, 2.2, (X, Y, Z, i) => Math.hypot(i.lx, i.lz) < 1.3 ? '#f5b82e' : '#fffdf5');
      v.sprinkleTop(24, 9, scallion, 2);
    },
    huntun(v) {
      const ri = bowl(v, { c: '#16a085', band: '#ffffff' });
      fill(v, ri, 10, '#e8cf8f');
      [[0, 0], ...[0, 1, 2, 3, 4].map(k => [Math.cos(k / 5 * TAU) * 6, Math.sin(k / 5 * TAU) * 6])].forEach(([x, z], k) => {
        v.ellipsoid(x, 10, z, 3.6, 0.8, 3.6, pick(['#f4ead2', '#efe2c4']), { ang: k });
        v.ellipsoid(x, 10.4, z, 2.1, 1.9, 2.1, pick(['#ecdcc0', '#f2e6cf']), { half: true });
      });
      v.sprinkleAt(10, 26, 10, ['#2f4f2f', '#7cc242', '#d84315', '#7cc242'], 3);
    },
    tang(v) {
      const ri = bowl(v, { c: '#8e44ad', band: '#f5d76e' });
      fill(v, ri, 10, pick(['#d9622b', '#cf5523']));
      for (let k = 0; k < 6; k++) {
        let x = (hash(k, 1, 1) - 0.5) * 12, z = (hash(k, 2, 2) - 0.5) * 12;
        for (let s = 0; s < 14; s++) { x += Math.cos(k + s * 0.6) * 0.8; z += Math.sin(k * 2 + s * 0.5) * 0.8; if (Math.hypot(x, z) < ri(10) - 1) v.put(x, 10, z, '#f6d04d'); }
      }
      [[-4, 3], [3, -5], [5, 4], [-6, -3]].forEach(([x, z]) => v.box(x, 10, z, x + 2, 11, z + 2, '#c62828'));
      v.sprinkleAt(10, 20, 9, scallion, 4);
    },
    // ----- plates -----
    baozi(v) {
      v.lathe(0, 7, 13.5, 12.3, (x, y, z, i) => y === 6 ? '#b8894a' : Math.floor((i.a + Math.PI) / (Math.PI / 14)) % 2 ? '#d8b273' : '#c79a58');
      v.disc(0, 12.5, 12.5, 0, 1, '#b8894a');
      v.disc(1, 12.3, 12.3, 0, 1, '#f2ead8');
      [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(([x, z]) => {
        v.ellipsoid(x, 2, z, 5, 4.6, 5, (X, Y, Z, i) => i.ly > 3.3
          ? (Math.floor((Math.atan2(i.lz, i.lx) + Math.PI) / (Math.PI / 5)) % 2 ? '#efe2c4' : '#fbf3e0')
          : hash(X, Y, Z) < 0.1 ? '#f3e8cf' : '#fbf5e6', { half: true });
        v.put(x, 7, z, '#e6d3a8');
      });
    },
    jiaozi(v) {
      plate(v, { rim: '#2e7d6b' });
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * TAU, cx = Math.cos(a) * 8.5, cz = Math.sin(a) * 8.5, t = a + Math.PI / 2;
        v.ellipsoid(cx, 2, cz, 5, 3.2, 2.8, (X, Y, Z) => Y === 2 ? '#c98a3a' : hash(X, Y, Z) < 0.12 ? '#efe2c0' : '#f6edd6', { ang: t, half: true });
        for (let s = -4; s <= 4; s++) v.put(cx + s * Math.cos(t), 2 + Math.round(3.2 * Math.sqrt(1 - (s / 5) ** 2)) + 1, cz + s * Math.sin(t), s % 2 ? '#e9dcb8' : '#f6edd6');
      }
      v.lathe(2, 4, 3.6, 2.6, '#fbfaf6'); v.lathe(2, 3, 2.6, null, '#3b1f12');
    },
    zhaji(v) {
      plate(v, { rim: '#c0392b' });
      v.ellipsoid(0, 2, 0, 9, 1, 9, pick(greens), { half: true });
      const crisp = pick(['#c47a24', '#d8902f', '#b5651d', '#e3a444', '#a85a17']);
      const stick = (a, r, y) => {
        const d = [Math.cos(a), Math.sin(a)];
        v.ellipsoid(d[0] * r, y, d[1] * r, 4.6, 3, 3.3, crisp, { ang: a });
        v.ellipsoid(d[0] * (r + 5), y, d[1] * (r + 5), 2.4, 1.1, 1.1, '#f3ead6', { ang: a });
        v.ellipsoid(d[0] * (r + 7.3), y, d[1] * (r + 7.3), 1.5, 1.5, 1.5, '#efe3c8');
      };
      for (let k = 0; k < 6; k++) stick(k / 6 * TAU + 0.3, 4.5, 3.5);
      stick(0.9, 1.5, 6.5); stick(3.9, 1.5, 6.5);
      v.ellipsoid(-9, 3, 9, 2.5, 1.5, 1.3, (X, Y, Z, i) => i.ly > 0.6 ? '#fff59d' : '#fbc02d', { ang: 0.7 });
    },
    ya(v) {
      plate(v, { rim: '#b8322a' });
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * TAU;
        v.ellipsoid(Math.cos(a) * 9, 2, Math.sin(a) * 9, 4.2, 2.4, 2.3, (X, Y, Z, i) => i.ly > 1.2 ? pick(['#7c2e12', '#94401b', '#6a240c'])(X, Y, Z) : '#efd9bf', { ang: a, half: true });
      }
      for (let k = 0; k < 12; k++) { const z = -3 + k * 0.5; v.box(-3.5, 3 + (k % 2), z, 3.5, 4 + (k % 2), z + 1, k % 3 ? '#7cc242' : '#eaf5d0'); }
      v.box(-3, 2, -4.5, 3, 4, -3.5, (x, y) => y === 3 ? '#2e7d32' : '#c5e1a5');
      v.box(-3, 2, 3.5, 3, 4, 4.5, (x, y) => y === 3 ? '#2e7d32' : '#c5e1a5');
    },
    yu(v) {
      plate(v, { rx: 18, rz: 11 });
      v.disc(2, 15, 8.5, 0, 1, pick(['#6b3a1a', '#5d3015']));
      const top = x => Math.round(2.5 + 4 * Math.sqrt(Math.max(0, 1 - ((x - 2) / 11) ** 2)));
      v.ellipsoid(2, 2.5, 0, 11, 4, 4.6, (X, Y, Z, i) => i.lx > 7.5 ? '#8fa2ad' : i.ly > 2.6 ? (hash(X, Y, Z) < 0.2 ? '#5d7684' : '#6f8796') : (hash(X, Y, Z) < 0.25 ? '#b9c6cd' : '#cfd8dc'), { half: true });
      for (let x = -10; x >= -16; x--) { const w = (-9 - x) * 0.75 + 0.5; for (let z = -w; z <= w; z++) { v.put(x, 3, z, '#5d7684'); if (Math.abs(z) > w - 1.2) v.put(x, 4, z, '#4f6a78'); } }
      for (let x = -6; x <= 5; x++) v.put(x, top(x) + 1, 0, '#5d7684');
      [1, -1].forEach(s => { for (let z = 5 * s; z !== 0; z -= s) if (v.get(11, 4, z)) { v.put(11, 4, z, '#111'); break; } });
      [[-1.5, '#7cc242'], [-0.5, '#eaf5d0'], [1, '#f2d27a'], [2, '#7cc242']].forEach(([z0, c]) => {
        for (let x = -7; x <= 8; x++) v.put(x, top(x) + 2, z0 + Math.sin(x * 0.5 + z0) * 0.6, c);
      });
      [[-3, 2.5], [4, -2.5], [7, 1.5]].forEach(([x, z]) => v.put(x, top(x) + 2, z, '#e53935'));
    },
    xia(v) {
      plate(v, { rim: '#e67e22' });
      v.ellipsoid(0, 2, 0, 4.5, 2, 4.5, pick(greens), { half: true });
      for (let k = 0; k < 5; k++) {
        const a0 = k / 5 * TAU, cx = Math.cos(a0) * 9, cz = Math.sin(a0) * 9;
        let end;
        for (let s = 0; s <= 1; s += 0.04) {
          const ang = a0 + s * 1.6 * Math.PI, r = 2.1 * (1 - 0.45 * s), px = cx + Math.cos(ang) * 2.8, pz = cz + Math.sin(ang) * 2.8;
          v.ellipsoid(px, 2 + r, pz, r, r, r, (X, Y, Z, i) => i.ly < -r * 0.3 ? '#fbe3d4' : Math.floor(s * 9) % 2 ? '#f26b3a' : '#f79a6e');
          end = [px, pz, ang];
        }
        v.ellipsoid(end[0], 2.6, end[1], 2.2, 0.7, 1.4, '#d9361e', { ang: end[2] + Math.PI / 2 });
      }
      wheel(v, 0, 5, 0, 2, '#f9a825', '#fff59d', '#fffde7', true);
    },
    zhurou(v) {
      plate(v, { rim: '#d35400' });
      const glaze = pick(['#c8401f', '#d4542b', '#b73718', '#e06a3a']);
      for (let k = 0; k < 16; k++) {
        const a = k * 2.4, r = 1.5 + Math.sqrt(k) * 2.6, y = 3.6 + (k < 5 ? 3 : 0);
        v.ellipsoid(Math.cos(a) * r, y, Math.sin(a) * r, 2.5, 1.8, 2.3, (X, Y, Z, i) => i.ly > 1 && hash(X, Y, Z) < 0.35 ? '#f08a5a' : glaze(X, Y, Z), { ang: k });
      }
      for (let k = 0; k < 7; k++) { const a = k * 1.3 + 0.5, r = 3 + (k % 3) * 3; v.ellipsoid(Math.cos(a) * r, 7, Math.sin(a) * r, 1.8, 0.6, 1.2, k % 2 ? '#4caf3a' : '#e53935', { ang: a }); }
      [[-8, 4], [7, -6], [2, 9]].forEach(([x, z]) => v.box(x, 3, z, x + 3, 6, z + 3, '#f2c94c'));
      v.sprinkleTop(30, 11, ['#fffaf0'], 5);
    },
    niurou(v) {
      plate(v, { rim: '#6d4c41' });
      v.disc(2, 12, 12, 0, 1, '#5d2e17');
      for (let k = 0; k < 14; k++) { const a = k * 2.4, r = Math.sqrt(k) * 2.8; v.ellipsoid(Math.cos(a) * r, 3 + (k % 3), Math.sin(a) * r, 4.2, 0.8, 2.4, pick(['#6b2e1a', '#7d3a22', '#5a2414', '#8a4428'], k), { ang: k * 1.1 }); }
      for (let k = 0; k < 8; k++) {
        const a = k * 0.8 + 0.3, r = 2 + (k % 4) * 2.2, x = Math.cos(a) * r, z = Math.sin(a) * r, d = [Math.cos(a + 1.2) * 2.5, Math.sin(a + 1.2) * 2.5];
        v.tube([[x - d[0], 6, z - d[1]], [x + d[0], 6, z + d[1]]], 0, k % 2 ? '#3f9b35' : '#d32f2f');
      }
      v.sprinkleTop(18, 10, scallion, 6);
    },
    yangrou(v) {
      plate(v, { rx: 17, rz: 13, rim: '#5d4037' });
      [-7, -2.5, 2, 6.5].forEach((z, k) => {
        v.box(-16, 4, z, 16, 5, z + 1, '#d9b98c');
        [-10, -5, 0, 5, 10].forEach((x, j) => v.box(x - 2 + (k % 2), 2, z - 1.5, x + 2 + (k % 2), 6, z + 2.5, (X, Y, Z) => {
          const h = hash(X, Y, Z, k);
          if (h < 0.1) return '#c0392b';
          if (h < 0.22) return '#b8860b';
          return j % 2 && Y === 4 ? '#efe0c2' : pick(['#7a3b1f', '#8d4a28', '#6a301a'])(X, Y, Z);
        }));
      });
    },
    // ----- drinks -----
    qingdao(v) {
      const ro = y => y < 17 ? 6 : y < 23 ? 6 - (y - 17) * 0.6 : y < 31 ? 2.4 : 2.9;
      v.lathe(0, 34, ro, null, (X, Y, Z, i) => {
        if (Y >= 32) return Math.floor((i.a + Math.PI) * 3) % 2 ? '#d4af37' : '#b8962e';
        if (Y >= 24 && Y < 27) return Y === 25 ? '#e9c46a' : '#b71c1c';
        if (Y >= 6 && Y < 14) return Y === 10 ? '#1b5e20' : Y === 7 || Y === 12 ? '#c62828' : '#efe6c8';
        return Math.cos(i.a - 2.2) > 0.85 ? '#5fae5f' : hash(X, Y, Z) < 0.2 ? '#256b29' : '#2f7d32';
      }, -4);
      const g = y => 3.4 + y * 0.03; // small glass of beer beside the bottle
      v.lathe(0, 1, g, null, 'G', 8); v.lathe(1, 11, g, y => g(y) - 1, 'G', 8);
      v.lathe(1, 7, y => g(y) - 1, null, pick(['#e9a21f', '#f0ae2a']), 8);
      v.lathe(7, 10, y => g(y) - 1, null, '#fffaf0', 8);
    },
    pijiu(v) {
      const ro = y => 6 + y * 0.06, ri = y => ro(y) - 1;
      v.lathe(0, 2, ro, null, 'G'); v.lathe(2, 26, ro, ri, 'G');
      v.lathe(2, 20, ri, null, (X, Y, Z) => hash(X, Y, Z) < 0.05 ? '#ffe9a8' : hash(X, Y, Z, 1) < 0.5 ? '#e9a21f' : '#f0ae2a');
      v.lathe(20, 24, ri, null, pick(['#fffaf0', '#f5ecd8']));
      v.ellipsoid(0, 24, 0, ri(24) - 0.5, 1.6, ri(24) - 0.5, '#fffaf0', { half: true });
      const pts = []; for (let t = -1.3; t <= 1.3; t += 0.1) pts.push([ro(13) + Math.cos(t) * 4, 13 + Math.sin(t) * 6, 0]);
      v.tube(pts, 0.9, 'G');
    },
    hongjiu: v => wine(v, (X, Y) => Y === 17 ? '#b0283f' : '#7b1526'),
    baiputao: v => wine(v, (X, Y) => Y === 17 ? '#f6ecb0' : '#efe39a'),
    xiangbin(v) {
      const ro = y => 1.5 + 3.5 * Math.sqrt((y - 12) / 21);
      v.lathe(0, 1, 5, null, 'G'); v.lathe(1, 12, 1, null, 'G');
      v.lathe(12, 13, ro, null, 'G'); v.lathe(13, 33, ro, y => ro(y) - 1, 'G');
      v.lathe(13, 29, y => ro(y) - 1, null, (X, Y, Z) => hash(X, Y, Z) < 0.15 ? '#fffbe6' : '#f3dc8a');
    },
    baijiu(v) {
      const ro = y => 3.6 + y * 0.05;
      v.lathe(0, 2, ro, null, 'G'); v.lathe(2, 10, ro, y => ro(y) - 1, 'G');
      v.lathe(2, 8, y => ro(y) - 1, null, '~#eaf6fb');
      const b = y => y < 10 ? 4.5 : y < 13 ? 4.5 - (y - 10) * 0.9 : y < 16 ? 1.7 : y < 17 ? 2.1 : 2.4; // porcelain bottle
      v.lathe(0, 19, b, null, (X, Y, Z) => {
        if (Y >= 17) return '#c62828';
        if (Y === 2 || Y === 11) return '#2d5fa8';
        if (Y >= 4 && Y <= 8 && Z > 1 && Math.abs(X + 10) + Math.abs(Y - 6) < 3) return '#c62828';
        return hash(X, Y, Z) < 0.15 ? '#ece8dc' : '#f7f5ef';
      }, -10, 1);
    },
    jiwei(v) {
      const ro = y => 1 + (y - 10) * 0.85;
      v.lathe(0, 1, 6, null, 'G'); v.lathe(1, 10, 1, null, 'G');
      v.lathe(10, 11, ro, null, 'G'); v.lathe(11, 22, ro, y => ro(y) - 1, 'G');
      v.lathe(11, 20, y => ro(y) - 1, null, (X, Y) => Y > 17 ? '#f78fb8' : '#f06aa0');
      wheel(v, Math.round(ro(20)) - 1, 21, 0, 3, '#4f9a2a', '#c5e86c', '#f0f7d0');
      v.ellipsoid(-2, 19, 1, 1.6, 1.6, 1.6, '#c62828');
      v.tube([[-2, 20, 1], [-3, 24, 0]], 0, '#3e2723');
    },
    kele(v) {
      const ro = y => y < 4 ? 4.8 : y < 10 ? 4.2 : y < 18 ? 4.9 : y < 25 ? Math.max(2, 4.9 - (y - 18) * 0.45) : y < 30 ? 2 : 2.4;
      v.lathe(0, 32, ro, null, (X, Y, Z, i) => {
        if (Y >= 30) return Math.floor((i.a + Math.PI) * 3) % 2 ? '#d62828' : '#b71c1c';
        if (Y >= 26) return 'G';
        if (Y >= 12 && Y < 18) return Y === 14 + Math.round(Math.sin(i.a * 2)) ? '#ffffff' : '#d62828';
        return Math.cos(i.a - 2.2) > 0.85 ? '#7a4a32' : hash(X, Y, Z) < 0.15 ? '#2e1209' : '#3b1a0e';
      });
    },
    niunai(v) {
      const t = tumbler(v);
      v.lathe(2, 19, t.ri, null, (X, Y) => Y === 18 ? '#f7f1e3' : '#fbfbf8');
    },
    guozhi(v) {
      const t = tumbler(v);
      v.lathe(2, 19, t.ri, null, (X, Y) => Y < 8 ? '#c4244a' : Y < 13 ? '#e64a3c' : '#f39c12');
      straw(v, 2, 1, 4, 27, '#e53935', '#ffffff');
      v.ellipsoid(Math.round(t.ro(21)), 22, 0, 1.8, 1.8, 1.8, '#c62828');
    },
    chengzhi(v) {
      const t = tumbler(v);
      v.lathe(2, 19, t.ri, null, (X, Y, Z) => hash(X, Y, Z) < 0.12 ? '#ffb74d' : '#f7941d');
      straw(v, -2, 1, 4, 27, '#ffffff', '#f7941d');
      wheel(v, Math.round(t.ro(21)), 21, 0, 3.6, '#e67e22', '#ffb74d', '#fff3e0');
    },
    pingguo(v) {
      const t = tumbler(v);
      v.lathe(2, 19, t.ri, null, (X, Y, Z) => hash(X, Y, Z) < 0.1 ? '#f3d98a' : '#e9c46a');
      straw(v, -2, 1, 4, 27, '#7cb342', '#ffffff');
      wheel(v, Math.round(t.ro(21)), 21, 0, 3.6, '#7cb342', '#fff3c4', null, true);
      v.put(Math.round(t.ro(21)), 22, 0, '#5d4037');
    },
    bingshui(v) {
      const t = tumbler(v);
      v.lathe(2, 18, t.ri, null, '~#bfe6f7');
      [[-1, 14, -1], [1, 15, 1.5], [-2.5, 12, 1.5]].forEach(([x, y, z]) => v.box(x - 1.5, y, z - 1.5, x + 1.5, y + 3, z + 1.5, '~#f4fbff'));
      wheel(v, Math.round(t.ro(21)), 21, 0, 3.2, '#f9d71c', '#fff59d', '#fffde7');
    },
  };
  function wine(v, liq) {
    const ro = y => 8 * Math.sin(Math.PI * (0.1 + 0.6 * (y - 10) / 16));
    v.lathe(0, 1, 6, null, 'G'); v.lathe(1, 10, 1.2, null, 'G');
    v.lathe(10, 11, ro, null, 'G'); v.lathe(11, 27, ro, y => ro(y) - 1, 'G');
    v.lathe(11, 18, y => ro(y) - 1, null, liq);
  }

  window.buildVoxModel = id => { const v = new Vox(); MODELS[id](v); return v.list(); };
  window.VOX_MODEL_IDS = Object.keys(MODELS);
})();
