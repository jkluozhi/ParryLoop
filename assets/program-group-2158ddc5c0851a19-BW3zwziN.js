import {
  create2dRingGeometry as e,
  createBoxGeometry as t,
  createCylinderGeometry as n,
  createSphereGeometry as r,
  createTorusGeometry as i,
} from "./geometry-DRrA6cQ7.js";
import { quat as a } from "./math-DX6oHm5t.js";
import {
  ANTIALIAS_FXAA as o,
  Camera as s,
  DirectionalLight as c,
  Materials as l,
  MeshFilter as u,
  MeshRenderer as ee,
  SceneInstance as te,
  Skylight as ne,
  TONEMAP_ACES_FILMIC as re,
  perspective as ie,
} from "./render-B-LZZTZv.js";
import {
  Name as ae,
  PROPAGATE_TRANSFORMS_SYSTEM as oe,
  Transform as se,
  worldDespawnScene as ce,
} from "./scene-DEJw8ESh.js";
import {
  AnimationPlayer as le,
  AnimationTargetId as ue,
  bindAnimationTargets as de,
  deriveAnimationTargetId as fe,
} from "./animation-DYrZiL2a.js";
import { Time as pe, Update as me } from "./ecs-Nic2rkU9.js";
import { INPUT_SNAPSHOT_RESOURCE_KEY as he } from "./input-Cqh1--Ei.js";
import { definePackageId as d } from "./source-C13piTav.js";
import { AssetGuid as f } from "./guid-p3UgRwBm.js";
var p = Math.PI * 2;
function m(e) {
  let t = e;
  for (; t > Math.PI; ) t -= p;
  for (; t <= -Math.PI; ) t += p;
  return t;
}
function ge(e, t) {
  let n = m(t - e);
  return Math.abs(Math.abs(n) - Math.PI) < 1e-6 ? -Math.PI : n;
}
function _e(e, t, n) {
  return { x: e.x + Math.cos(n) * t, z: e.z + Math.sin(n) * t };
}
function ve(e, t, n) {
  let r = m(t - e);
  return Math.abs(r) <= n ? t : e + Math.sign(r) * n;
}
function ye(e, t, n) {
  let r = Math.abs(t - e),
    i = Math.max(1, Math.ceil(r / n)),
    a = [];
  for (let n = 1; n <= i; n += 1) a.push(e + ((t - e) * n) / i);
  return a;
}
function be(e) {
  return f.format(e);
}
function h(e, t) {
  return f.derive(e, t);
}

const __BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const __bayer = (x, y) => __BAYER4[((y & 3) << 2) | (x & 3)] / 16;
const __pxHash = (x, y, s = 1) => {
  let h =
    (Math.imul(x | 0, 374761393) +
      Math.imul(y | 0, 668265263) +
      Math.imul(s | 0, 1442695041)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const __setPx = (buf, w, h, x, y, c, flipY = false) => {
  if (y < 0 || y >= h) return;
  const xx = ((x % w) + w) % w;
  const yy = flipY ? h - 1 - y : y;
  const idx = (yy * w + xx) * 4;
  buf[idx] = c[0];
  buf[idx + 1] = c[1];
  buf[idx + 2] = c[2];
  buf[idx + 3] = c[3] ?? 255;
};
const __ditherGrad = (stops, tVal, x, y) => {
  const cl = Math.max(0, Math.min(0.9999, tVal));
  const sc = cl * (stops.length - 1);
  const idx = Math.floor(sc);
  const frac = sc - idx;
  const pick = frac > __bayer(x, y) ? Math.min(stops.length - 1, idx + 1) : idx;
  return stops[pick];
};
const __ridgeH = (x, w, harmonics) => {
  const u = (x / w) * Math.PI * 2;
  let v = 0;
  for (const [freq, amp, phase] of harmonics)
    v += Math.sin(u * freq + phase) * amp;
  return v;
};
function __drawPagoda(
  buf,
  w,
  h,
  cx,
  baseY,
  tiers,
  bodyCol,
  roofCol,
  glowCol,
  islandCol,
  flipY = false,
) {
  for (let dy = 0; dy < 18; dy++) {
    const pw = Math.max(2, tiers * 5 + 6 - Math.floor(dy * 0.85));
    for (let dx = -pw; dx <= pw; dx++) {
      __setPx(
        buf,
        w,
        h,
        cx + dx,
        baseY + dy,
        Math.abs(dx) >= pw - 1 ? roofCol : islandCol,
        flipY,
      );
    }
  }
  let curY = baseY;
  for (let tIdx = 0; tIdx < tiers; tIdx++) {
    const bw = Math.max(4, (tiers - tIdx) * 5 + 3);
    const bh = 5;
    for (let dy = 0; dy < bh; dy++) {
      for (let dx = -bw; dx <= bw; dx++)
        __setPx(buf, w, h, cx + dx, curY - dy, bodyCol, flipY);
    }
    if (tIdx < tiers - 1) {
      for (let dy = 1; dy <= 2; dy++) {
        for (let dx = -1; dx <= 1; dx++)
          __setPx(buf, w, h, cx + dx, curY - dy, glowCol, flipY);
      }
    }
    curY -= bh;
    const rw = bw + 4;
    for (let dy = 0; dy < 3; dy++) {
      const span = rw - dy * 2;
      for (let dx = -span; dx <= span; dx++) {
        const lift = Math.abs(dx) >= span - 1 && dy === 0 ? -1 : 0;
        __setPx(
          buf,
          w,
          h,
          cx + dx,
          curY - dy + lift,
          dy === 2 ? glowCol : roofCol,
          flipY,
        );
      }
    }
    curY -= 3;
  }
  for (let dy = 0; dy < 5; dy++)
    __setPx(buf, w, h, cx, curY - dy, dy === 4 ? glowCol : roofCol, flipY);
}
function __drawDeadTree(
  buf,
  w,
  h,
  cx,
  baseY,
  trunkCol,
  rimCol,
  glowCol,
  flipY = false,
) {
  for (let dy = 0; dy < 22; dy++) {
    const twist = Math.round(Math.sin(dy * 0.35) * 2);
    const tw = dy < 6 ? 2 : 1;
    for (let dx = -tw; dx <= tw; dx++) {
      __setPx(
        buf,
        w,
        h,
        cx + twist + dx,
        baseY - dy,
        dx === -tw ? rimCol : trunkCol,
        flipY,
      );
    }
    if (dy === 9 || dy === 14 || dy === 19) {
      const dir = dy === 14 ? -1 : 1;
      for (let b = 1; b <= 8; b++) {
        __setPx(
          buf,
          w,
          h,
          cx + twist + dir * b,
          baseY - dy - Math.floor(b * 0.6),
          b > 5 ? rimCol : trunkCol,
          flipY,
        );
      }
      __setPx(buf, w, h, cx + twist + dir * 7, baseY - dy - 6, glowCol, flipY);
    }
  }
}
function __drawCloudCluster(
  buf,
  w,
  h,
  cx,
  cy,
  puffs,
  rimCol,
  bodyCol,
  shadowCol,
  flipY = false,
) {
  for (const [ox, oy, rx, ry] of puffs) {
    for (let dy = -ry - 1; dy <= ry + 1; dy++) {
      for (let dx = -rx - 1; dx <= rx + 1; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.08) {
          __setPx(buf, w, h, cx + ox + dx, cy + oy + dy - 1, rimCol, flipY);
        }
      }
    }
  }
  for (const [ox, oy, rx, ry] of puffs) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1.0) {
          const isLower =
            dy > ry * 0.22 + (__bayer(cx + dx, cy + dy) - 0.5) * 2.2;
          __setPx(
            buf,
            w,
            h,
            cx + ox + dx,
            cy + oy + dy,
            isLower ? shadowCol : bodyCol,
            flipY,
          );
        }
      }
    }
  }
}
function __genSkyTex(chapter) {
  // 768 x 128 panoramic widescreen pixel-art canvas with a SINGLE Moon / Sun-Wheel!
  const W = 768,
    H = 128,
    buf = new Uint8Array(W * H * 4);
  const P = {
    1: {
      sky: [
        [12, 22, 42],
        [22, 42, 74],
        [34, 68, 104],
        [52, 102, 128],
        [82, 144, 158],
        [132, 196, 204],
      ],
      starCol: [225, 248, 255],
      starGold: [255, 232, 164],
      moonCore: [255, 250, 224],
      moonHalo1: [176, 236, 242],
      moonHalo2: [88, 162, 182],
      farMtn: [24, 48, 74],
      farMtnHi: [62, 110, 138],
      midMtn: [18, 38, 50],
      midMtnHi: [44, 88, 102],
      nearMtn: [12, 26, 34],
      cloudRim: [196, 242, 246],
      cloudBody: [128, 190, 202],
      cloudShad: [58, 106, 126],
      pagodaBody: [20, 38, 54],
      pagodaRoof: [54, 102, 124],
      pagodaGlow: [255, 212, 104],
    },
    2: {
      sky: [
        [12, 9, 24],
        [30, 16, 46],
        [54, 24, 62],
        [86, 32, 72],
        [114, 44, 74],
        [42, 82, 94],
      ],
      starCol: [156, 244, 236],
      starGold: [255, 144, 122],
      moonCore: [255, 220, 174],
      moonMid: [248, 104, 76],
      moonHalo1: [198, 54, 68],
      moonHalo2: [110, 32, 64],
      farMtn: [28, 18, 40],
      farMtnHi: [82, 42, 74],
      midMtn: [18, 15, 30],
      midMtnHi: [54, 118, 128],
      nearMtn: [12, 11, 20],
      cloudRim: [124, 244, 232],
      cloudBody: [48, 108, 118],
      cloudShad: [26, 54, 66],
      pagodaBody: [26, 18, 34],
      pagodaRoof: [68, 40, 64],
      pagodaGlow: [108, 255, 240],
    },
    3: {
      sky: [
        [22, 46, 90],
        [38, 76, 134],
        [62, 112, 176],
        [102, 154, 206],
        [212, 152, 84],
        [252, 210, 118],
      ],
      starCol: [255, 248, 210],
      starGold: [255, 222, 122],
      moonCore: [255, 252, 232],
      moonHalo1: [255, 224, 128],
      moonHalo2: [232, 168, 84],
      farMtn: [54, 86, 134],
      farMtnHi: [236, 192, 116],
      midMtn: [40, 68, 106],
      midMtnHi: [206, 166, 98],
      nearMtn: [30, 52, 84],
      cloudRim: [255, 244, 186],
      cloudBody: [248, 232, 200],
      cloudShad: [128, 152, 192],
      pagodaBody: [76, 54, 44],
      pagodaRoof: [244, 198, 94],
      pagodaGlow: [255, 248, 184],
    },
    4: {
      sky: [
        [14, 10, 36],
        [30, 22, 66],
        [52, 36, 96],
        [86, 46, 112],
        [154, 64, 60],
        [232, 142, 72],
      ],
      starCol: [250, 234, 180],
      starGold: [134, 244, 236],
      moonCore: [255, 242, 192],
      moonHalo1: [246, 138, 76],
      moonHalo2: [158, 62, 88],
      farMtn: [40, 28, 70],
      farMtnHi: [208, 128, 74],
      midMtn: [28, 20, 52],
      midMtnHi: [164, 98, 64],
      nearMtn: [20, 15, 40],
      cloudRim: [255, 210, 120],
      cloudBody: [202, 124, 86],
      cloudShad: [68, 44, 90],
      pagodaBody: [48, 28, 56],
      pagodaRoof: [234, 174, 80],
      pagodaGlow: [255, 128, 76],
    },
  }[chapter];

  for (let y = 0; y < H; y++) {
    const tVal = y / (H - 1);
    for (let x = 0; x < W; x++)
      __setPx(buf, W, H, x, y, __ditherGrad(P.sky, tVal, x, y), true);
  }
  for (let i = 0; i < 220; i++) {
    const sx = Math.floor(__pxHash(i, 11, chapter * 17) * W);
    const sy = Math.floor(__pxHash(i, 23, chapter * 31) * 58);
    const bright = __pxHash(i, 37, chapter) > 0.74;
    const col = i % 3 === 0 ? P.starGold : P.starCol;
    __setPx(buf, W, H, sx, sy, col, true);
    if (bright) {
      __setPx(buf, W, H, sx - 1, sy, col, true);
      __setPx(buf, W, H, sx + 1, sy, col, true);
      __setPx(buf, W, H, sx, sy - 1, col, true);
      __setPx(buf, W, H, sx, sy + 1, col, true);
    }
  }
  if (chapter === 4) {
    const pts = [
      [82, 18],
      [114, 12],
      [148, 22],
      [182, 16],
      [214, 28],
      [296, 14],
      [328, 24],
      [362, 15],
      [490, 20],
      [526, 12],
      [562, 22],
      [598, 14],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      if (i === 4 || i === 7) continue;
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1];
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= steps; s += 2) {
        __setPx(
          buf,
          W,
          H,
          Math.round(x0 + ((x1 - x0) * s) / steps),
          Math.round(y0 + ((y1 - y0) * s) / steps),
          P.starGold,
          true,
        );
      }
    }
  }
  // ONE SINGLE GRAND MOON / SUN-WHEEL HALO at mcx = 432 (glides across the upper-right / center sky!)
  const mcx = 432,
    mcy = 27;
  for (let dy = -32; dy <= 32; dy++) {
    for (let dx = -32; dx <= 32; dx++) {
      const r = Math.hypot(dx, dy);
      if (r <= 32 && r > 21) {
        if (__bayer(mcx + dx, mcy + dy) > (r - 21) / 11)
          __setPx(buf, W, H, mcx + dx, mcy + dy, P.moonHalo2, true);
      } else if (r <= 21 && r > 14) {
        if (__bayer(mcx + dx, mcy + dy) > (r - 14) / 7)
          __setPx(buf, W, H, mcx + dx, mcy + dy, P.moonHalo1, true);
      } else if (r <= 14) {
        if (chapter === 1) {
          if (Math.hypot(dx - 5, dy + 3) > 11.5)
            __setPx(buf, W, H, mcx + dx, mcy + dy, P.moonCore, true);
        } else if (chapter === 2) {
          const crater = __pxHash((dx >> 1) + 9, (dy >> 1) + 7, 22) > 0.65;
          __setPx(
            buf,
            W,
            H,
            mcx + dx,
            mcy + dy,
            crater ? P.moonHalo1 : r < 9.5 ? P.moonCore : P.moonMid,
            true,
          );
        } else {
          __setPx(
            buf,
            W,
            H,
            mcx + dx,
            mcy + dy,
            r > 11 && r < 13 ? P.moonHalo1 : P.moonCore,
            true,
          );
        }
      }
    }
  }
  if (chapter >= 3) {
    for (let aDeg = 0; aDeg < 360; aDeg += 2) {
      const rad = (aDeg * Math.PI) / 180;
      __setPx(
        buf,
        W,
        H,
        Math.round(mcx + Math.cos(rad) * 25),
        Math.round(mcy + Math.sin(rad) * 25),
        P.moonCore,
        true,
      );
    }
  }

  for (const [cx, cy] of [
    [84, 40],
    [216, 35],
    [336, 42],
    [532, 36],
    [668, 41],
  ]) {
    __drawCloudCluster(
      buf,
      W,
      H,
      cx,
      cy,
      [
        [-14, 2, 10, 4],
        [-4, -1, 12, 6],
        [8, 1, 11, 5],
        [18, 3, 8, 3],
      ],
      P.cloudRim,
      P.cloudBody,
      P.cloudShad,
      true,
    );
  }
  const farCurve = (x) =>
    Math.round(
      64 -
        Math.abs(
          __ridgeH(x, W, [
            [3, 15, 0.4],
            [7, 9, 1.7],
            [15, 5, 2.9],
            [31, 2.5, 0.8],
          ]),
        ),
    );
  for (let x = 0; x < W; x++) {
    const hFar = farCurve(x),
      hNext = farCurve(x + 2);
    for (let y = hFar; y < H; y++) {
      const isLit = hNext > hFar && y - hFar < 18 && (x + (y >> 1)) % 3 === 0;
      __setPx(
        buf,
        W,
        H,
        x,
        y,
        y <= hFar + 1 || isLit ? P.farMtnHi : P.farMtn,
        true,
      );
    }
  }
  if (chapter === 2) {
    for (const tx of [96, 188, 276, 364, 488, 576, 684]) {
      __drawDeadTree(
        buf,
        W,
        H,
        tx,
        farCurve(tx) + 2,
        P.pagodaBody,
        P.farMtnHi,
        P.pagodaGlow,
        true,
      );
    }
  } else {
    for (const [px, tiers] of [
      [132, 3],
      [278, 4],
      [372, 3],
      [512, 4],
      [638, 3],
    ]) {
      __drawPagoda(
        buf,
        W,
        H,
        px,
        farCurve(px) + 2,
        tiers,
        P.pagodaBody,
        P.pagodaRoof,
        P.pagodaGlow,
        P.farMtn,
        true,
      );
    }
  }
  for (let x = 0; x < W; x++) {
    const hMid = Math.round(
      84 -
        Math.abs(
          __ridgeH(x, W, [
            [5, 12, 2.1],
            [11, 7, 0.5],
            [23, 4, 1.9],
          ]),
        ),
    );
    for (let y = hMid; y < H; y++) {
      const isRim = y <= hMid + 1;
      const isVein =
        chapter === 2 &&
        (x + y * 2) % 29 === 0 &&
        y - hMid > 4 &&
        y - hMid < 24;
      __setPx(
        buf,
        W,
        H,
        x,
        y,
        isVein ? P.cloudRim : isRim ? P.midMtnHi : P.midMtn,
        true,
      );
    }
    if ((chapter === 1 || chapter === 2) && x % 6 === 0) {
      const th = 3 + ((x * 7) % 4);
      for (let dy = 1; dy <= th; dy++) {
        __setPx(buf, W, H, x, hMid - dy, P.nearMtn, true);
        if (dy % 2 === 1) {
          __setPx(buf, W, H, x - 1, hMid - dy, P.nearMtn, true);
          __setPx(buf, W, H, x + 1, hMid - dy, P.nearMtn, true);
        }
      }
    }
  }
  for (let cx = 16; cx < W; cx += 48) {
    const cy = 98 + ((cx * 13) % 8);
    __drawCloudCluster(
      buf,
      W,
      H,
      cx,
      cy,
      [
        [-18, 4, 14, 7],
        [-6, 0, 16, 9],
        [10, 1, 15, 8],
        [22, 5, 12, 6],
      ],
      P.cloudRim,
      P.cloudBody,
      P.cloudShad,
      true,
    );
  }
  for (let cx = 0; cx < W; cx += 38) {
    const cy = 115 + ((cx * 7) % 6);
    __drawCloudCluster(
      buf,
      W,
      H,
      cx,
      cy,
      [
        [-14, 2, 14, 8],
        [0, -1, 16, 10],
        [14, 2, 14, 8],
      ],
      P.cloudRim,
      P.cloudBody,
      P.cloudShad,
      true,
    );
  }
  return { width: W, height: H, data: buf };
}
function __genSlabTex(chapter, variant = 0) {
  const W = 48,
    H = 128,
    buf = new Uint8Array(W * H * 4);
  const P = {
    1: {
      base: variant === 0 ? [50, 64, 72] : [44, 56, 64],
      hi: [70, 88, 98],
      dark: [28, 36, 42],
      accent: [46, 88, 62],
      accentHi: [70, 120, 80],
    },
    2: {
      base: variant === 0 ? [34, 40, 48] : [28, 34, 42],
      hi: [52, 60, 72],
      dark: [16, 20, 26],
      accent: [42, 168, 162],
      accentHi: [112, 232, 224],
    },
    3: {
      base: variant === 0 ? [38, 56, 66] : [32, 48, 58],
      hi: [58, 82, 94],
      dark: [22, 34, 42],
      accent: [184, 144, 68],
      accentHi: [232, 192, 102],
    },
    4: {
      base: variant === 0 ? [36, 46, 64] : [30, 38, 54],
      hi: [56, 70, 94],
      dark: [20, 26, 38],
      accent: [192, 142, 68],
      accentHi: [238, 196, 108],
    },
    5: {
      base: [56, 24, 28],
      hi: [84, 36, 40],
      dark: [32, 14, 18],
      accent: [204, 154, 64],
      accentHi: [246, 204, 108],
    },
  }[chapter];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = __pxHash(x >> 1, y >> 1, chapter * 10 + variant);
      let col = n > 0.74 ? P.hi : n < 0.2 ? P.dark : P.base;
      const bx = Math.min(x, W - 1 - x),
        by = Math.min(y, H - 1 - y);
      const onJoint = by <= 1 || bx <= 1 || y === 32 || y === 64 || y === 96;
      const onBevel = x === 2 || y === 2 || y === 33 || y === 65 || y === 97;
      if (onJoint) col = P.dark;
      else if (onBevel) col = P.hi;

      if (chapter === 1) {
        const edgeDist = by + Math.floor(__pxHash(x, y, 19) * 8);
        if (
          edgeDist < 11 ||
          (bx < 4 && (Math.abs(y - 32) < 5 || Math.abs(y - 96) < 5))
        ) {
          col = __pxHash(x, y, 13) > 0.55 ? P.accentHi : P.accent;
        }
      } else if (chapter === 2) {
        const dc = Math.abs(
          (x - 14) * 1.1 - ((y % 64) - 12) + Math.sin(y * 0.18) * 5,
        );
        if (variant === 0 && dc < 1.2 && x > 6 && x < 42 && y > 14 && y < 114) {
          col = dc < 0.55 ? P.accentHi : P.accent;
        }
      } else if (chapter >= 3) {
        const inEdgeBand =
          (by >= 4 && by <= 6) || (by >= 10 && by <= 11 && x % 4 < 2);
        const inSideBand = bx === 3 && by >= 4;
        const cy = y < 64 ? 32 : 96;
        const md = Math.abs(x - 24) + Math.abs(y - cy);
        if (inEdgeBand || inSideBand) col = P.accent;
        else if (md === 10 || md === 6) col = md === 6 ? P.accentHi : P.accent;
      }
      __setPx(buf, W, H, x, y, col);
    }
  }
  return { width: W, height: H, data: buf };
}
function __genTerraceTex(chapter) {
  const W = 64,
    H = 64,
    buf = new Uint8Array(W * H * 4);
  const P = {
    1: {
      c0: [20, 38, 30],
      c1: [28, 50, 40],
      c2: [38, 66, 50],
      leaf: [54, 92, 66],
    },
    2: {
      c0: [16, 20, 24],
      c1: [24, 28, 34],
      c2: [34, 24, 32],
      leaf: [48, 132, 128],
    },
    3: {
      c0: [38, 54, 66],
      c1: [48, 68, 82],
      c2: [30, 44, 54],
      leaf: [186, 148, 74],
    },
    4: {
      c0: [30, 40, 58],
      c1: [40, 52, 72],
      c2: [24, 32, 46],
      leaf: [194, 148, 74],
    },
  }[chapter];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const hVal = __pxHash(x >> 1, y >> 1, chapter * 33);
      let col = hVal > 0.68 ? P.c2 : hVal < 0.32 ? P.c0 : P.c1;
      if (chapter >= 3 && (x % 16 === 0 || y % 16 === 0)) {
        col = P.leaf;
      } else if (chapter <= 2) {
        const cl = __pxHash(x >> 2, y >> 2, chapter * 71);
        if (cl > 0.88 && (x + y) % 2 === 0) col = P.leaf;
      }
      __setPx(buf, W, H, x, y, col);
    }
  }
  return { width: W, height: H, data: buf };
}
function __genAbyssTex(chapter) {
  const W = 128,
    H = 128,
    buf = new Uint8Array(W * H * 4);
  const P = {
    1: {
      bg: [
        [12, 24, 30],
        [18, 36, 44],
        [26, 50, 58],
      ],
      rim: [118, 186, 194],
      body: [54, 98, 108],
      shad: [24, 48, 56],
      spark: [130, 245, 232],
    },
    2: {
      bg: [
        [10, 12, 20],
        [18, 22, 34],
        [26, 36, 48],
      ],
      rim: [84, 212, 204],
      body: [34, 76, 86],
      shad: [16, 36, 44],
      spark: [110, 250, 236],
    },
    3: {
      bg: [
        [30, 50, 82],
        [44, 70, 108],
        [64, 96, 138],
      ],
      rim: [248, 218, 138],
      body: [212, 184, 136],
      shad: [82, 106, 146],
      spark: [255, 242, 180],
    },
    4: {
      bg: [
        [18, 14, 38],
        [30, 22, 58],
        [48, 30, 76],
      ],
      rim: [238, 176, 92],
      body: [156, 92, 68],
      shad: [48, 32, 72],
      spark: [255, 214, 120],
    },
  }[chapter];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v =
        (Math.sin((x / W) * Math.PI * 4) +
          Math.cos((y / H) * Math.PI * 4) +
          2) *
        0.25;
      __setPx(buf, W, H, x, y, __ditherGrad(P.bg, v, x, y), true);
    }
  }
  for (const [cx, cy] of [
    [24, 24],
    [88, 28],
    [56, 64],
    [116, 72],
    [32, 104],
    [92, 108],
  ]) {
    __drawCloudCluster(
      buf,
      W,
      H,
      cx,
      cy,
      [
        [-14, 3, 12, 7],
        [-2, -2, 14, 9],
        [12, 2, 12, 7],
      ],
      P.rim,
      P.body,
      P.shad,
      true,
    );
  }
  for (let i = 0; i < 28; i++) {
    __setPx(
      buf,
      W,
      H,
      Math.floor(__pxHash(i, 5, chapter * 9) * W),
      Math.floor(__pxHash(i, 19, chapter * 13) * H),
      P.spark,
      true,
    );
  }
  return { width: W, height: H, data: buf };
}
function __genArenaTex(chapter) {
  const W = 128,
    H = 128,
    buf = new Uint8Array(W * H * 4);
  const P = {
    2: {
      base: [28, 34, 42],
      alt: [36, 44, 54],
      rune: [58, 196, 188],
      runeHi: [132, 248, 238],
    },
    3: {
      base: [32, 48, 58],
      alt: [40, 60, 72],
      rune: [192, 150, 72],
      runeHi: [242, 204, 112],
    },
    4: {
      base: [28, 38, 54],
      alt: [38, 50, 70],
      rune: [202, 148, 72],
      runeHi: [110, 232, 224],
    },
  }[chapter] || {
    base: [32, 48, 58],
    alt: [40, 60, 72],
    rune: [192, 150, 72],
    runeHi: [242, 204, 112],
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - 64,
        dy = y - 64,
        r = Math.hypot(dx, dy),
        ang = Math.atan2(dy, dx);
      const sector = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16),
        ring = Math.floor(r / 10);
      let col = (sector + ring) % 2 === 0 ? P.base : P.alt;
      const seamAng = Math.abs((((ang + Math.PI) / (Math.PI / 4)) % 1) - 0.5);
      if (seamAng < 0.03 && r > 12 && r < 58) col = P.rune;
      if (
        Math.abs(r - 58) < 2 ||
        Math.abs(r - 42) < 1.5 ||
        Math.abs(r - 22) < 1.5 ||
        Math.abs(r - 10) < 1.5
      ) {
        col =
          Math.abs(r - 42) < 0.8 || Math.abs(r - 22) < 0.8 ? P.runeHi : P.rune;
      }
      if (r >= 45 && r <= 53 && Math.floor(r) % 3 === 0 && sector % 2 === 0)
        col = P.runeHi;
      __setPx(buf, W, H, x, y, col);
    }
  }
  return { width: W, height: H, data: buf };
}
function __buildPixelEnv(chapter, assets, world, spawnFn, meshesObj, matsObj) {
  const mkTex = (img) =>
    assets
      .create({
        kind: "texture",
        shape: {
          viewDimension: "2d",
          extent: { width: img.width, height: img.height },
        },
        mips: { kind: "none" },
        format: "rgba8unorm-srgb",
        colorSpace: "srgb",
        data: img.data,
      })
      .unwrap();
  const sampRepeat = assets
    .create({
      kind: "sampler",
      magFilter: "nearest",
      minFilter: "nearest",
      mipmapFilter: "nearest",
      addressModeU: "repeat",
      addressModeV: "repeat",
    })
    .unwrap();
  const sampSky = assets
    .create({
      kind: "sampler",
      magFilter: "nearest",
      minFilter: "nearest",
      mipmapFilter: "nearest",
      addressModeU: "repeat",
      addressModeV: "clamp-to-edge",
    })
    .unwrap();

  const skyTex = mkTex(__genSkyTex(chapter));
  const abyssTex = mkTex(__genAbyssTex(chapter));
  const slabATex = mkTex(__genSlabTex(chapter, 0));
  const slabBTex = mkTex(__genSlabTex(chapter, 1));
  const terraceTex = mkTex(__genTerraceTex(chapter));
  const arenaTex = mkTex(__genArenaTex(chapter));
  const hallTex = chapter === 4 ? mkTex(__genSlabTex(5, 0)) : slabATex;

  const mkTexMat = (tex, samp, su, sv, rough = 0.72, emCol = null, emInt = 0) =>
    assets
      .create(
        l.standard({
          baseColor: [1, 1, 1, 1],
          metallic: 0.05,
          roughness: rough,
          baseColorTexture: {
            texture: tex,
            sampler: samp,
            coordinates: {
              set: 0,
              transform: { offset: [0, 0], scale: [su, sv], rotation: 0 },
            },
          },
          ...(emCol ? { emissive: emCol, emissiveIntensity: emInt } : {}),
        }),
      )
      .unwrap();

  const skyBoost =
    chapter === 1
      ? [0.14, 0.24, 0.3]
      : chapter === 2
        ? [0.22, 0.1, 0.2]
        : chapter === 3
          ? [0.24, 0.2, 0.14]
          : [0.2, 0.12, 0.24];
  // skyMesh is 52m wide; with su = 1.45 on 768x128 skyTex, each repeat is 35.8m wide (wider than the 26m screen!), so only ONE Moon/Sun is ever visible!
  const mats = {
    sky: mkTexMat(skyTex, sampSky, 1.45, 1, 0.95, skyBoost, 0.48),
    abyss: mkTexMat(abyssTex, sampRepeat, 24, 9, 0.85, skyBoost, 0.18),
    abyssDisk: mkTexMat(abyssTex, sampRepeat, 10, 10, 0.85, skyBoost, 0.18),
    terrace: mkTexMat(terraceTex, sampRepeat, 28, 3.5, 0.78),
    road: mkTexMat(slabBTex, sampRepeat, 38, 1, 0.7),
    slabA: mkTexMat(slabATex, sampRepeat, 1, 1, 0.68),
    slabB: mkTexMat(slabBTex, sampRepeat, 1, 1, 0.68),
    edge: mkTexMat(slabATex, sampRepeat, 36, 0.25, 0.65),
    arena: mkTexMat(arenaTex, sampRepeat, 1, 1, 0.66),
    arenaLine: mkTexMat(slabATex, sampRepeat, 2, 1, 0.65),
    stair: mkTexMat(slabATex, sampRepeat, 1, 2, 0.65),
    hall: mkTexMat(hallTex, sampRepeat, 7, 1.5, 0.62),
  };

  const skyMesh = assets.create(t(52, 1, 0.08).unwrap()).unwrap();
  const abyssMesh = assets.create(t(280, 0.18, 96).unwrap()).unwrap();
  const terraceDepth = chapter <= 2 ? 9.2 : 14.2;
  meshesObj.groundBig = assets
    .create(
      t(
        chapter === 1 ? 160 : chapter === 2 ? 92 : 110,
        0.24,
        terraceDepth,
      ).unwrap(),
    )
    .unwrap();

  Object.assign(matsObj, {
    road: mats.road,
    groundBig: mats.terrace,
    slabA: mats.slabA,
    slabB: mats.slabB,
    edge: mats.edge,
    inscriptionStone: mats.slabB,
    ...(chapter === 1 ? { stone: mats.edge } : {}),
    ...(chapter === 2 ? { pillar: mats.edge, stele: mats.slabA } : {}),
    ...(chapter >= 2
      ? {
          arena: mats.arena,
          arenaLine: mats.arenaLine,
          voidGround: mats.abyssDisk,
          voidFar: mats.abyssDisk,
        }
      : {}),
    ...(chapter === 4
      ? {
          stair: mats.stair,
          cloud: mats.hall,
        }
      : {}),
  });

  const skyEnt = spawnFn(skyMesh, mats.sky, "像素天空远景画卷", [50, 4, -10]);
  spawnFn(abyssMesh, mats.abyss, "像素云海深渊底", [55, -0.62, 0]);
  if (chapter === 4) {
    // Start upper cloud sea at x = 76.0 (centered at x = 125, width = 280 * 0.35 = 98m) so all 30 stairs (x = 45..75) remain 100% visible!
    const uAbyss = spawnFn(
      abyssMesh,
      mats.abyss,
      "像素九霄高台云海",
      [125, 8.28, 0],
    );
    world
      .set(uAbyss, se, { pos: [125, 8.28, 0], scale: [0.35, 1, 0.9] })
      .unwrap();
  }
  if (chapter === 1) {
    const eastSkyEnt = spawnFn(
      skyMesh,
      mats.sky,
      "山门东侧像素天空",
      [134, 6.5, 0],
    );
    const eq = a.eulerY(-Math.PI / 2);
    world
      .set(eastSkyEnt, se, {
        pos: [134, 6.5, 0],
        scale: [1, 16, 1],
        quat: [eq[0] ?? 0, eq[1] ?? 0, eq[2] ?? 0, eq[3] ?? 1],
      })
      .unwrap();
  }

  const updateSky = (focusX, focusZ, groundY, camPos, angleRad) => {
    const qx = a.fromAxisAngle(a.create(), [1, 0, 0], -angleRad);
    const quatArr = [qx[0] ?? 0, qx[1] ?? 0, qx[2] ?? 0, qx[3] ?? 1];
    const sinA = Math.sin(angleRad),
      cosA = Math.cos(angleRad);
    const yBot = groundY - 0.52;
    const zBot = focusZ + (chapter <= 2 ? -5.3 : -7.6);
    const dBot = (camPos[1] - yBot) * sinA + (camPos[2] - zBot) * cosA;
    const uBot = (yBot - camPos[1]) * cosA - (zBot - camPos[2]) * sinA;
    const skyH = Math.max(2.6, dBot * 0.325 - uBot);
    const skyY = yBot + skyH * 0.5 * cosA;
    const skyZ = zBot - skyH * 0.5 * sinA;
    // Parallax factor 0.90: skyEnt follows the camera closely while drifting 12m over a 120m level so the single Moon/Sun glides across the upper sky!
    world
      .set(skyEnt, se, {
        pos: [focusX * 0.9 + 6, skyY, skyZ],
        scale: [1, skyH, 1],
        quat: quatArr,
      })
      .unwrap();
  };

  return { updateSky };
}
var g = Object.freeze({
    environment: d(`019fb7ce-3100-7000-8000-000000000000`),
    materials: d(`019fb7ce-3200-7000-8000-000000000000`),
    geometry: d(`019fb7ce-3300-7000-8000-000000000000`),
    scene: d(`019fb7ce-3400-7000-8000-000000000000`),
    fantasyMeshes: d(`019fb7ce-3500-7000-8000-000000000000`),
    ui: d(`019fb7ce-3600-7000-8000-000000000000`),
    character: d(`019fb7ce-3700-7000-8000-000000000000`),
  }),
  _ = Object.freeze({
    knight: d(`a6d58c7b-0f3b-48a8-969e-b15e89c5a806`),
    orc: d(`2b7df803-94cb-4b86-95da-7ee85fac8e52`),
    dwarf: d(`839826fc-eaf0-4779-80b3-843bf3d6ad82`),
  });
Object.freeze({
  knight: be(h(_.knight, `scene`)),
  orc: be(h(_.orc, `scene`)),
  dwarf: be(h(_.dwarf, `scene`)),
}),
  h(g.materials, `material/standard-root`),
  h(g.materials, `material/rusted-iron`);
var xe = Object.freeze({
    cultivator: d(`29acf1f4-fad3-5c9c-ae9e-a35c04734e80`),
    fox: d(`a85ec275-51c1-5c18-844f-34296e7959b6`),
    crane: d(`0f7aa0aa-3d15-57a3-97e5-39b6262a12a5`),
    mountainGate: d(`8523623e-c355-58c5-b275-43e80ecde5bb`),
    stonePlatform: d(`48c10af9-846b-5657-abf6-f85b2dd0048e`),
    stoneStairs: d(`d116b54e-a05a-5590-8500-ab4eda9ece03`),
    courtyardGate: d(`0941e802-8f9e-530c-bab2-81768168eab5`),
    courtyardWall: d(`f2ca3a90-59af-5c22-ae87-1c0728444282`),
    foxBoss: d(`05b86416-5e44-5881-b109-16ed62d601f8`),
    immortal: d(`71bd15de-cdca-5409-97a5-6c4fd9690292`),
    guard: d(`bf60c367-095f-5419-835c-20c42935262c`),
    deer: d(`0b347f5d-a0a4-5484-b25f-da11919c10dd`),
    qilin: d(`ed1502a5-6a37-4a32-8412-150200000005`),
  }),
  Se = (e, t = `scene`) => be(h(e, t)),
  Ce = Object.freeze({
    cultivator: Se(xe.cultivator),
    fox: Se(xe.fox),
    crane: Se(xe.crane, `scene/complete`),
    mountainGate: Se(xe.mountainGate),
    stonePlatform: Se(xe.stonePlatform),
    stoneStairs: Se(xe.stoneStairs),
    courtyardGate: Se(xe.courtyardGate),
    courtyardWall: Se(xe.courtyardWall),
    foxBoss: Se(xe.foxBoss),
    immortal: Se(xe.immortal),
    guard: Se(xe.guard),
    deer: Se(xe.deer, `scene/deer`),
    qilin: Se(xe.qilin, `scene/mount`),
  }),
  v = Object.freeze({
    idle: `idle`,
    walk: `walk`,
    run: `run`,
    attack: `attack`,
    block: `block`,
    hit: `hit`,
    fall: `fall`,
    interact: `interact`,
  }),
  we = Object.freeze({
    idle: `idle`,
    walk: `walk`,
    wings: `wing-open-close`,
    takeoff: `takeoff-flight-landing`,
  }),
  Te = Object.freeze({
    idle: `idle`,
    walk: `walk`,
    run: `run`,
    attack: `attack`,
    block: `block`,
    hit: `hit`,
    fall: `fall`,
  }),
  Ee = Object.freeze({
    idle: `idle`,
    walk: `walk`,
    run: `run`,
    attack: `attack`,
    block: `block`,
    hit: `hit`,
    fall: `fall`,
  }),
  y = Object.freeze({
    idle: `idle`,
    walk: `walk`,
    run: `run`,
    attack: `attack`,
    block: `block`,
    hit: `hit`,
    fall: `fall`,
  }),
  De = Object.freeze({ idle: `idle`, walk: `walk`, trot: `trot` }),
  Oe = Object.freeze({ idle: `idle`, walk: `walk`, run: `run` }),
  ke = (e, t) => be(h(e, `animation/${t}`)),
  b = {
    player_move_speed: 5,
    player_turn_speed: 720,
    camera_angle: 41,
    camera_fov: 35,
    camera_height: 11.4,
    camera_damping: 0.15,
    cursor_deadzone: 60,
    dodge_distance: 3,
    dodge_duration: 0.25,
    dodge_cd: 1,
    dodge_iframes: 0,
    attack_windup: [0.15, 0.18, 0.28],
    attack_judge: [0.1, 0.1, 0.12],
    attack_recover: [0.25, 0.25, 0.55],
    attack_damage: [8, 8, 14],
    attack_range: [1.8, 1.8, 2.2],
    attack_arc: [100, 100, 120],
    attack_lunge: [0.4, 0.4, 1],
    combo_window: 0.45,
    hitstop_light: 0.04,
    hitstop_heavy: 0.08,
    guard_enter: 0.25,
    guard_reduce: 0.5,
    guard_arc: 360,
    guard_parry_arc: 360,
    guard_vfx_ring: !0,
    guard_move_ratio: 0.4,
    guard_turn_speed: 180,
    parry_window: 0.25,
    parry_window_slow: 0.3,
    time_stop_max: 3,
    pull_angular_speed: 240,
    pull_min_radius: 1.2,
    pull_capsule_radius: 0.45,
    pull_arm_delay: 0.18,
    corpse_fall_time: 0.42,
    stun_duration: 2.5,
    stun_wake_hint: 0.3,
    wall_stun: 1.5,
    fox_hp: 40,
    fox_speed: 3.5,
    fox_windup: 0.6,
    fox_judge: 0.12,
    fox_recover: 0.5,
    fox_damage: 20,
    fox_range: 2.2,
    fox_arc: 70,
    fox_cd_wave1: 2.6,
    fox_cd_wave2: 1.6,
    telegraph_time: 0.45,
    telegraph_min: 0.35,
    telegraph_flash_at: 0.6,
    telegraph_track_limit: 15,
    slow_windup_scale: 1.5,
    interact_radius: 6,
    dialogue_dwell: 2.5,
    dialogue_prompt_delay: 0.3,
    dialogue_type_speed: 18,
    player_hp: 100,
    level_length: 120,
    road_half_width: 3,
    inscription_radius: 6,
    inscription_fade: 0.4,
    inscription_world_w: 3.4,
    inscription_world_h: 0.95,
  },
  Ae = [
    { id: `S0`, name: `家门前`, start: 0, end: 30, teach: `移动 · 垫步` },
    { id: `S1`, name: `第一场`, start: 30, end: 55, teach: `左键三段普攻` },
    {
      id: `S2`,
      name: `第二场`,
      start: 55,
      end: 85,
      teach: `防御 · 化解 · 牵引`,
    },
    { id: `S3`, name: `仙鹤石台`, start: 85, end: 100, teach: `剧情与动机` },
    { id: `S4`, name: `山门石阶`, start: 100, end: 120, teach: `前往下一关` },
  ],
  je = [
    {
      id: `move`,
      x: 8,
      z: 0,
      text: `W A S D　行走`,
      hint: `W A S D 八向行走。路只有一条，往前走就是。`,
      stage: `S0`,
    },
    {
      id: `dodge`,
      x: 18,
      z: 0,
      text: `空格　垫步`,
      hint: `空格垫步：向前位移 3 米，冷却 1 秒，没有无敌帧。`,
      stage: `S0`,
    },
    {
      id: `attack`,
      x: 38,
      z: 0,
      text: `左键　挥刀`,
      hint: `左键连按三下出三段；第三段是重的那一刀。`,
      stage: `S1`,
    },
    {
      id: `guard`,
      x: 62,
      z: 0,
      text: `E　按住格挡`,
      hint: `按住 E 站住不动，四面八方来的伤害都减半。护罩是一整圈，不用转身对准谁。`,
      stage: `S2`,
    },
    {
      id: `parry`,
      x: 70,
      z: 0,
      text: `完美格挡 → 触发牵引
选好落点 → 再按 E 牵引`,
      hint: `完美格挡（出招一瞬按 E 化解）后进入时停并开启牵引：移动光标选好落点，再按一次 E 确认牵引。`,
      stage: `S2`,
    },
    {
      id: `talk`,
      x: 88,
      z: -2.2,
      text: `R　交谈`,
      hint: `靠近石台按 R 才会开口；不按也能直接走过去，回头仍可补看，不会卡关。`,
      stage: `S3`,
    },
    {
      id: `gate`,
      x: 112,
      z: 0,
      text: `前往下一关`,
      hint: `云雾已散，走进光圈。`,
      stage: `S4`,
    },
  ],
  Me = [
    { emotion: `annoyed`, vdur: 3.24, text: `站住。这两只，不是寻常畜生。` },
    {
      emotion: `calm`,
      vdur: 3.49,
      text: `这是灵狐。这山里的祸，都是它们惹的。`,
    },
    {
      emotion: `annoyed`,
      vdur: 3.8,
      text: `占着灵脉，吃人牲畜，往后便是吃人。`,
    },
    {
      emotion: `cunning`,
      vdur: 3.61,
      text: `你替村子挡了一劫。这笔因果，我记着。`,
    },
    { emotion: `calm`, vdur: 3.29, text: `我这一门不看出身，只看敢不敢下手。` },
    { emotion: `calm`, vdur: 3.16, text: `把这山里的灵狐除尽，我带你入我门。` },
    {
      emotion: `cunning`,
      vdur: 3.76,
      text: `入门随我修行，终有一日，你也成仙。`,
    },
    { emotion: `pity`, vdur: 4.07, text: `路难走。走不到，就当我今日没来过。` },
  ],
  Ne = [
    `出生点到山门全程可通，无卡死`,
    `WASD 八向移动恒定速度；空格垫步 3m / 1s CD / 无无敌帧`,
    `左键三段连击完整；段间不输入回到第一段；每段起手朝光标`,
    `光标远离角色时攻击方向准确；贴脸进入死区不乱转`,
    `按住 E 有姿态与整圈护罩特效；全向 360° 减伤 50%，背后与侧身同样减伤`,
    `判定帧前 0.25s 内按 E 化解：伤害 0、敌人冻结、玩家不能攻击`,
    `化解进时停后不会自动甩怪；移动光标选落点，再按一次 E 才确认牵引`,
    `确认后怪物沿圆弧被甩出，牵引完成/相撞即时停结束；默认走最小夹角`,
    `牵引撞到另一只敌人：双方眩晕 2.5s，时停立即解除`,
    `第一场无需化解即可通过；第二场硬打更吃力但不卡死`,
    `靠近仙鹤不自动进对话，按 R 才开始；galgame 对话框逐字播完八句`,
    `播完给 1s 玩家背影 + 向前一步；仙鹤转身踏空、白羽掠向山门、云雾同时散开`,
    `走过石台不按 R 也能通关；回头仍可按 R 补看，仙鹤保持静立、不设空气墙`,
    `BGM 循环播放；M 键 / 界面按钮可静音`,
    `光标与准星在任意窗口尺寸与 DPR 下同源对齐`,
    `每次敌方攻击前都有预警，扇区与判定同源、时长 ≥0.45s`,
    `化解判定用时间戳；时停不缩全局时间；牵引用角度插值；碰撞用扫掠`,
    `F 键无任何绑定；所有数值外置且可运行时热改`,
  ],
  Pe = Math.PI / 180,
  Fe = `parryloop/hud`,
  Ie = 26,
  Le = 10,
  Re = {
    name: `parryloop/level1`,
    inject: [`world`, `assets`, `gameHost`],
    async apply(fe, d) {
      let f = fe.world,
        p = fe.assets,
        m = fe.gameHost;
      if (p === void 0) throw Error(`level1 requires the asset registry`);
      m?.setPointerLockAllowed?.(!1);
      let be = m?.port,
        h = { ...b, attack_windup: [...b.attack_windup] },
        g = 0,
        _ = 1,
        Se = 0,
        Te = !1,
        Ee = 0,
        y,
        De = 0,
        Oe = [],
        Re = `沿着青石板往前走`,
        ze = 0,
        Be = !1,
        Ve = !1,
        He = !1,
        Ue = 0,
        We = 0,
        Ge = 0,
        Ke = 0,
        qe = 0,
        x = 0,
        Je = 0,
        Ye = 0,
        Xe = !1,
        Ze = 0,
        S = 0,
        Qe = 0,
        __l1LT = 0,
        __vState1 = { key: ``, busy: !1 },
        $e = !1,
        et = `none`,
        tt = 0,
        nt = !1,
        rt = 0,
        it = !1,
        C = 0,
        at = !1,
        ot = `free`,
        st = `idle`,
        ct,
        lt = 0,
        w = {
          road: p.create(t(160, 0.3, 6).unwrap()).unwrap(),
          groundBig: p.create(t(160, 0.2, 40).unwrap()).unwrap(),
          slab: p.create(t(1.86, 0.05, 5.5).unwrap()).unwrap(),
          edge: p.create(t(160, 0.55, 0.42).unwrap()).unwrap(),
          marker: p.create(t(0.16, 0.025, 0.16).unwrap()).unwrap(),
          box: p.create(t(1, 1, 1).unwrap()).unwrap(),
          sphere: p.create(r(0.5, 14, 10).unwrap()).unwrap(),
          ring: p.create(i(1, 0.1, 8, 36).unwrap()).unwrap(),
          cylinder: p.create(n(0.5, 0.5, 1, 12, 1).unwrap()).unwrap(),
          sector: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: b.fox_arc * Pe,
                  resolution: 30,
                },
                0.16,
              ).unwrap(),
            )
            .unwrap(),
          guardSector: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: b.guard_arc * Pe,
                  resolution: 48,
                },
                0.58,
              ).unwrap(),
            )
            .unwrap(),
          slash: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 1.45,
                  resolution: 32,
                },
                0.5,
              ).unwrap(),
            )
            .unwrap(),
          spark: p.create(t(0.1, 0.1, 0.6).unwrap()).unwrap(),
        },
        ut = (e, t, n = 0.6) =>
          p
            .create(
              l.standard({
                baseColor: [...e],
                metallic: 0.05,
                roughness: 0.68,
                ...(t ? { emissive: [...t], emissiveIntensity: n } : {}),
              }),
            )
            .unwrap(),
        dt = (e, t, n) =>
          p
            .create(
              l.standard({
                baseColor: [e[0], e[1], e[2], 1],
                metallic: 0,
                roughness: 1,
                emissive: [t[0], t[1], t[2]],
                emissiveIntensity: n,
                renderState: { cullMode: `none` },
              }),
            )
            .unwrap(),
        T = {
          road: ut([0.1, 0.13, 0.15, 1]),
          groundBig: ut([0.13, 0.18, 0.17, 1]),
          slabA: ut([0.22, 0.27, 0.3, 1]),
          slabB: ut([0.18, 0.23, 0.26, 1]),
          edge: ut([0.26, 0.29, 0.3, 1]),
          wall: ut([0.3, 0.28, 0.26, 1]),
          wood: ut([0.32, 0.2, 0.13, 1]),
          stone: ut([0.38, 0.42, 0.44, 1]),
          lanternOff: ut([0.34, 0.3, 0.2, 1]),
          lanternOn: dt([0.95, 0.68, 0.28], [1, 0.62, 0.18], 1.35),
          warnRed: dt([0.68, 0.08, 0.06], [1, 0.12, 0.06], 1.25),
          warnWhite: dt([0.8, 0.92, 1], [0.8, 0.94, 1], 1.45),
          guard: dt([0.2, 0.55, 0.95], [0.18, 0.58, 1], 1.15),
          guardRing: dt([0.18, 0.48, 0.85], [0.16, 0.52, 0.95], 0.9),
          preview: dt([0.1, 0.6, 0.52], [0.1, 0.85, 0.7], 1),
          ghost: dt([0.55, 0.7, 0.95], [0.35, 0.55, 0.95], 0.55),
          gold: dt([0.92, 0.76, 0.32], [1, 0.72, 0.22], 1.2),
          stun: dt([0.62, 0.66, 1], [0.4, 0.46, 1], 1.1),
          slashHot: dt([0.06, 0.52, 1], [0.08, 0.58, 1], 1.7),
          slashCore: dt([0.62, 0.94, 1], [0.58, 0.92, 1], 1.9),
          spark: dt([1, 0.78, 0.32], [1, 0.66, 0.16], 1.5),
          hit: dt([1, 0.97, 0.9], [1, 0.95, 0.85], 1.3),
          spiritFire: dt([0.55, 0.92, 0.9], [0.45, 0.95, 0.9], 1.4),
          eye: dt([0.3, 1, 0.82], [0.2, 1, 0.78], 1.6),
          mist: ut([0.52, 0.6, 0.66, 1]),
          cloud: ut([0.7, 0.78, 0.82, 1]),
          inscriptionStone: ut([0.155, 0.195, 0.215, 1]),
          feather: dt([0.94, 0.97, 1], [0.82, 0.93, 1], 1.7),
        },
        ft = [],
        E = (e, t, n, r = [0, -50, 0]) => {
          let i = f.spawn(
            { component: ae, data: { value: n } },
            { component: se, data: { pos: [...r], scale: [1, 1, 1] } },
            { component: u, data: { assetHandle: e } },
            { component: ee, data: { materials: [t] } },
          );
          if (!i.ok) throw i.error;
          return ft.push(i.value), i.value;
        },
        D = (e, t, n, r) => {
          f.set(e, se, { pos: [t, n, r] }).unwrap();
        },
        O = (e, t, n, r) => {
          f.set(e, se, { scale: [t, n, r] }).unwrap();
        },
        pt = (e, t) => O(e, t, t, t),
        k = (e, t) => {
          f.set(e, ee, { materials: [t] });
        },
        A = (e, t) => {
          f.set(e, u, { assetHandle: t }).unwrap();
        },
        j = (e) => Math.atan2(-Math.cos(e), -Math.sin(e)),
        M = new Set(),
        N = (e, t) => {
          let n = a.eulerY(M.has(e) ? t + Math.PI : t);
          f.set(e, se, {
            quat: [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1],
          }).unwrap();
        },
        P = a.fromAxisAngle(a.create(), [1, 0, 0], Math.PI / 2),
        mt = (e) => {
          let t = a.multiply(a.create(), a.eulerY(e), P);
          return [t[0] ?? 0, t[1] ?? 0, t[2] ?? 0, t[3] ?? 1];
        },
        ht = (e, t) => {
          f.set(e, se, { quat: [t[0], t[1], t[2], t[3]] }).unwrap();
        },
        gt = (e, t) => Math.hypot(e.x - t.x, e.z - t.z),
        _t = (e, t) => Math.atan2(t.z - e.z, t.x - e.x),
        vt = (e) => {
          let t = e;
          for (; t > Math.PI; ) t -= Math.PI * 2;
          for (; t <= -Math.PI; ) t += Math.PI * 2;
          return t;
        },
        yt = (e, t, n) => e + Math.max(-n, Math.min(n, vt(t - e))),
        F = (e) => {
          (e.x = Math.max(0, Math.min(h.level_length, e.x))),
            (e.z = Math.max(
              -h.road_half_width + 0.4,
              Math.min(h.road_half_width - 0.4, e.z),
            ));
        },
        bt = [],
        xt = [],
        St = async (e) => {
          let t = await p.load(p.parseGuid(e), `scene`);
          if (t.ok) return bt.push(t.value), t.value;
        },
        Ct = (e, t, n, r, i, a, o, s = !1) => {
          if (e === void 0) return;
          let c = p.instantiate(e, f);
          if (!c.ok) return;
          let l = c.value;
          return xt.push(l), s && M.add(l), D(l, n, r, i), N(l, o), pt(l, a), l;
        },
        [I, wt, Tt, Et, Dt, L, R] = await Promise.all([
          St(Ce.cultivator),
          St(Ce.fox),
          St(Ce.crane),
          St(Ce.mountainGate),
          St(Ce.stonePlatform),
          St(Ce.courtyardGate),
          St(Ce.courtyardWall),
        ]),
        z = async (e, t, n) => {
          if (e === void 0) return;
          let r = f.get(e, te);
          if (!r.ok) return;
          let i = [...r.value.mapping]
            .map((e) => e)
            .filter((e) => f.get(e, ue).ok);
          if (i.length === 0) return;
          let a = [];
          for (let e of n) {
            let n = await p.load(p.parseGuid(ke(t, e)), `animation-clip`);
            if (!n.ok) {
              for (let e of a) p.release(e);
              return;
            }
            a.push(n.value);
          }
          let o = a.map((e, t) => +(t === 0)),
            s = a.map(() => 1);
          if (
            f.addComponent(e, {
              component: le,
              data: {
                clips: a,
                times: a.map(() => 0),
                weights: [...o],
                speeds: [...s],
                looping: !0,
              },
            }).ok
          ) {
            if (de(f, e, i).ok)
              return (
                await fe.effect(async function* () {
                  yield () => {
                    f.removeComponent(e, le);
                    for (let e of a) p.release(e);
                  };
                }),
                (t, r = 1) => {
                  let i = n.indexOf(t);
                  if (!(i < 0)) {
                    for (let e = 0; e < o.length; e += 1) o[e] = +(e === i);
                    f.set(e, le, { weights: [...o], speeds: [...s] });
                  }
                }
              );
            f.removeComponent(e, le);
            for (let e of a) p.release(e);
          } else for (let e of a) p.release(e);
        };
      const __pxEnv1 = __buildPixelEnv(1, p, f, E, w, T);
      E(w.groundBig, T.groundBig, `山门外坡地`, [40, -0.48, 0]),
        E(w.road, T.road, `青石板主道`, [40, -0.18, 0]),
        O(E(w.edge, T.edge, `路沿 南`, [40, 0.25, 3.2]), 1, 1, 1),
        O(E(w.edge, T.edge, `路沿 北`, [40, 0.25, -3.2]), 1, 1, 1);
      for (let e = -20; e < 60; e += 1)
        E(w.slab, e % 2 == 0 ? T.slabA : T.slabB, `石板 ${e}`, [
          e * 2 + 1,
          0.02,
          0,
        ]);
      for (let e of je)
        O(
          E(w.box, T.inscriptionStone, `刻字石 ${e.id}`, [e.x, 0.05, e.z]),
          h.inscription_world_w,
          0.02,
          h.inscription_world_h,
        );
      Ct(L, `家门口半开木门`, 1.5, 0, -3.8, 0.85, 0);
      for (let e = -13; e <= 105; e += 9)
        Ct(R, `竹篱院墙 南 ${e}`, e, 0, 3.7, 0.55, 0),
          Ct(R, `竹篱院墙 北 ${e}`, e, 0, -3.7, 0.55, Math.PI);
      let Ot = [];
      for (let e of [-9, -2, 3, 6, 30, 42, 50, 58, 66, 74, 82, 96, 104]) {
        let t = E(w.cylinder, T.stone, `石灯柱 ${e}`, [e, 0.45, 2.65]);
        O(t, 0.22, 0.9, 0.22);
        let n = E(w.sphere, T.lanternOff, `石灯火 ${e}`, [e, 0.98, 2.65]);
        pt(n, 0.32), Ot.push({ post: t, flame: n, x: e });
      }
      O(E(w.cylinder, T.stone, `石磨`, [5.5, 0.22, -2.45]), 0.85, 0.44, 0.85),
        Ct(Dt, `青石台`, 88, 0, -1.8, 0.85, 0);
      let kt = Ct(Tt, `白鹤使者`, 89.8, 0.38, -0.65, 0.66, -Math.PI / 2, !0);
      Ct(Et, `宗门山门`, 117, 0, 0, 1, 0);
      let At = [];
      for (let e = 0; e < 5; e += 1) {
        let t = E(w.box, T.mist, `云雾 ${e}`, [
          112 + e * 0.9,
          1 + (e % 2) * 0.5,
          -2.6 + e * 1.2,
        ]);
        O(t, 2.6, 1.3, 1.4), At.push(t);
      }
      let jt = E(w.ring, T.gold, `前往下一关 · 光圈`, [112, 0.06, 0]);
      O(jt, 1.5, 0.35, 1.5);
      let B = f
        .spawn(
          { component: ae, data: { value: `固定俯视相机` } },
          { component: se, data: { pos: [0, 12, 12] } },
          {
            component: s,
            data: {
              ...ie({ fov: h.camera_fov * Pe, aspect: 16 / 9 }),
              tonemap: re,
              antialias: o,
              clearColor: [0.07, 0.09, 0.12, 1],
            },
          },
        )
        .unwrap();
      ft.push(B),
        ft.push(
          f
            .spawn(
              { component: ae, data: { value: `主光` } },
              {
                component: c,
                data: {
                  direction: [-0.42, -1, -0.5],
                  color: [1, 0.96, 0.88],
                  intensity: 2.6,
                  castShadow: !0,
                  shadowDistance: 60,
                },
              },
            )
            .unwrap(),
        ),
        ft.push(
          f
            .spawn(
              { component: ae, data: { value: `天光` } },
              {
                component: ne,
                data: {
                  color: [0.58, 0.68, 0.82],
                  groundColor: [0.12, 0.11, 0.1],
                  intensity: 0.85,
                },
              },
            )
            .unwrap(),
        );
      for (let e of [2.2, 7.5])
        pt(E(w.sphere, T.lanternOn, `家灯 ${e}`, [e, 1.55, -2.7]), 0.34);
      let V = {
          pos: { x: d?.startX ?? 2, z: 0 },
          face: 0,
          attackFace: 0,
          hp: h.player_hp,
          state: `idle`,
          stateT: 0,
          attackIndex: 0,
          comboQueued: !1,
          comboLeft: 0,
          hitDone: !1,
          attackLunge: 0,
          dodgeFrom: { x: 2, z: 0 },
          dodgeTo: { x: 2, z: 0 },
          dodgeCd: 0,
          defending: !1,
          guardT: 0,
          guardFade: 0,
          pressTime: -99,
          lastPress: -99,
          deaths: 0,
          kills: 0,
        },
        Mt =
          Ct(I, `主角 · 修士`, V.pos.x, 0, V.pos.z, 0.95, 0, !0) ??
          E(w.box, T.stone, `主角（占位）`),
        H = E(w.guardSector, T.guard, `全向护罩`),
        Nt = E(w.ring, T.guardRing, `脚下同色光环`);
      O(Nt, 0.62, 0.12, 0.62);
      let Pt = [0, 1, 2, 3, 4].map((e) => E(w.marker, T.preview, `准星 ${e}`)),
        U = Array.from({ length: Ie }, (e, t) =>
          E(w.marker, T.preview, `牵引弧 ${t}`),
        ),
        Ft = Array.from({ length: Le }, (e, t) =>
          E(w.marker, T.preview, `指示线 ${t}`),
        );
      for (let e of [...U, ...Ft]) O(e, 2.2, 1, 2.2);
      let W = E(w.box, T.ghost, `终点虚影`);
      O(W, 0.55, 1.6, 0.55);
      let It = (e, t) => {
          let n =
              Ct(wt, `灵狐 ${e}`, -50, 0, 0, 0.9, 0, !0) ??
              E(w.box, T.wood, `灵狐 ${e} 占位`),
            r = E(w.sector, T.warnRed, `预警扇区 ${e}`),
            i = E(w.sector, T.warnWhite, `闪白扇区 ${e}`),
            a = E(w.sphere, T.eye, `眼瞳 ${e}`);
          pt(a, 0.13);
          let o = E(w.ring, T.warnWhite, `收束白环 ${e}`);
          return (
            O(o, 0.6, 0.1, 0.6),
            {
              id: e,
              wave: t,
              root: n,
              sector: r,
              sectorWhite: i,
              eye: a,
              ring: o,
              stars: [0, 1, 2].map((t) => {
                let n = E(w.sphere, T.stun, `星环 ${e}-${t}`);
                return pt(n, 0.16), n;
              }),
              active: !1,
              pos: { x: -50, z: 0 },
              face: 0,
              hp: h.fox_hp,
              state: `dead`,
              stateT: 0,
              windupLength: h.fox_windup,
              telegraphLength: h.telegraph_time,
              parryWindow: h.parry_window,
              judgeTime: -99,
              lockFace: 0,
              cooldown: 0,
              stunLeft: 0,
              hitDone: !1,
              slow: !1,
              holdT: 0,
              scaleY: 1,
              deathT: 0,
              corpse: !1,
            }
          );
        },
        G = [It(`S1-A`, 1), It(`S1-B`, 1), It(`S2-A`, 2), It(`S2-B`, 2)],
        Lt = (e) => {
          (e.corpse = !1), D(e.root, e.pos.x, -50, e.pos.z);
          for (let t of [e.sector, e.sectorWhite, e.eye, e.ring, ...e.stars])
            D(t, 0, -50, 0);
        },
        Rt = (e) => {
          for (let t of [e.sector, e.sectorWhite, e.eye, e.ring, ...e.stars])
            D(t, 0, -50, 0);
        },
        K = (e, t) => {
          let n = 0.9 * (1 + 0.14 * t);
          D(e.root, e.pos.x, -0.02 * t, e.pos.z),
            O(e.root, n, 0.9 * (1 - 0.74 * t), n),
            N(e.root, j(e.face) + t * 1.15);
        },
        q = (e) => {
          for (let t of G)
            !t.corpse ||
              t.active ||
              t.deathT >= 1 ||
              ((t.deathT = Math.min(1, t.deathT + e / h.corpse_fall_time)),
              K(t, t.deathT));
        },
        J = (e) => {
          D(e.root, e.pos.x, 0, e.pos.z),
            N(e.root, j(e.face)),
            O(e.root, 0.9, 0.9 * e.scaleY, 0.9),
            D(
              e.eye,
              e.pos.x + Math.cos(e.face) * 0.35,
              0.62 * e.scaleY,
              e.pos.z + Math.sin(e.face) * 0.35,
            );
        },
        zt = (e, t, n, r) => {
          (e.pos = { x: t, z: n }),
            (e.face = Math.PI),
            (e.hp = h.fox_hp),
            (e.active = !0),
            (e.state = `chase`),
            (e.stateT = 0),
            (e.stunLeft = 0),
            (e.hitDone = !1),
            (e.slow = r),
            (e.holdT = 0),
            (e.scaleY = 1),
            (e.cooldown = e.wave === 1 ? 1.2 : 0.8),
            (e.deathT = 0),
            J(e),
            Lt(e),
            D(e.root, e.pos.x, 0, e.pos.z);
        },
        Bt = Array.from({ length: 46 }, (e, t) => ({
          root: E(w.sphere, T.spiritFire, `特效 ${t}`),
          active: !1,
          t: 0,
          duration: 0.5,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 0.3,
        })),
        Vt = () =>
          Bt.find((e) => !e.active) ?? Bt.reduce((e, t) => (e.t > t.t ? e : t)),
        Ht = (e, t, n, r, i, a, o, s = 2) => {
          for (let c = 0; c < t; c += 1) {
            let t = Vt();
            (t.active = !0),
              (t.t = 0),
              (t.duration = a * (0.7 + Math.random() * 0.6)),
              (t.x = e.x),
              (t.y = 0.6 + Math.random() * 0.5),
              (t.z = e.z);
            let c = Math.random() * Math.PI * 2;
            (t.vx = Math.cos(c) * i * (0.4 + Math.random())),
              (t.vz = Math.sin(c) * i * (0.4 + Math.random())),
              (t.vy = s * (0.5 + Math.random())),
              (t.size = o * (0.6 + Math.random() * 0.8)),
              A(t.root, r),
              k(t.root, n),
              D(t.root, t.x, t.y, t.z),
              pt(t.root, t.size);
          }
        },
        Ut = (e) => {
          for (let t of Bt)
            t.active &&
              ((t.t += e),
              t.t >= t.duration
                ? ((t.active = !1), D(t.root, 0, -50, 0))
                : ((t.x += t.vx * e),
                  (t.y += t.vy * e),
                  (t.z += t.vz * e),
                  (t.vy -= 5.5 * e),
                  D(t.root, t.x, Math.max(0.05, t.y), t.z),
                  pt(t.root, t.size * (1 - t.t / t.duration) + 0.03)));
        },
        Wt = (e, t, n) => Ht(e, n, T.spark, w.spark, 5, 0.3, 0.55, 2.5),
        Gt = Array.from({ length: 6 }, () => ({
          root: E(w.slash, T.slashHot, `刀光`),
          active: !1,
          t: 0,
          duration: 0.24,
          base: 1.8,
        })),
        Kt = (e, t, n, r, i) => {
          let a = Gt.find((e) => !e.active) ?? Gt[0];
          (a.active = !0),
            (a.t = 0),
            (a.duration = i ? 0.32 : 0.22),
            (a.base = n * (i ? 1.15 : 0.95)),
            k(a.root, i ? T.slashCore : T.slashHot),
            D(a.root, e.x, i ? 0.66 : 0.8, e.z),
            ht(a.root, mt(j(t))),
            pt(a.root, a.base);
        },
        qt = (e) => {
          for (let t of Gt) {
            if (!t.active) continue;
            if (((t.t += e), t.t >= t.duration)) {
              (t.active = !1), D(t.root, 0, -50, 0);
              continue;
            }
            let n = 1 - t.t / t.duration;
            pt(t.root, t.base * (0.35 + 0.65 * n));
          }
        },
        Y = { x: 4, z: 0 },
        Jt = !1,
        Yt = { x: 900, y: 360 },
        Xt = { x: 1, z: 0 },
        Zt = 1280,
        Qt = 720,
        $t = 1,
        en = 16 / 9,
        tn = () => {
          let e = Zt / Math.max(1, Qt);
          Math.abs(e - en) <= 1e-4 ||
            ((en = e),
            f
              .set(B, s, {
                ...ie({ fov: h.camera_fov * Pe, aspect: en }),
                tonemap: re,
                antialias: o,
                clearColor: [0.07, 0.09, 0.12, 1],
              })
              .unwrap());
        },
        nn = () => {
          tn();
        },
        rn = { focus: { x: V.pos.x, z: 0 }, pos: [0, 12, 12] },
        an = () => h.camera_angle * Pe,
        on = () => h.camera_height / Math.sin(an()),
        sn = () => {
          if (!Jt) return;
          let e = an(),
            t = Math.tan((h.camera_fov * Pe) / 2),
            n = (Yt.x / Math.max(1, Zt)) * 2 - 1,
            r = 1 - (Yt.y / Math.max(1, Qt)) * 2,
            i = rn.pos,
            a = 0.06 - i[1],
            o = Math.sin(e),
            s = Math.cos(e),
            c = o - r * t * s;
          if (Math.abs(c) < 1e-4) return;
          let l = (a * (s + r * t * o)) / c,
            u = -a * o - l * s;
          if (u <= 0.01 || u > 400) return;
          let ee = n * t * en * u;
          Y = { x: i[0] + ee, z: i[2] + l };
        },
        cn = (e) => {
          let t = an(),
            n = Math.tan((h.camera_fov * Pe) / 2),
            r = en,
            i = rn.pos,
            a = e.x - i[0],
            o = 0.06 - i[1],
            s = e.z - i[2],
            c = a,
            l = o * Math.cos(t) - s * Math.sin(t),
            u = -o * Math.sin(t) - s * Math.cos(t);
          if (u <= 0.01) return { x: -999, y: -999, depth: 999 };
          let ee = c / (u * n * r),
            te = l / (u * n);
          return { x: (ee + 1) * 0.5 * Zt, y: (1 - te) * 0.5 * Qt, depth: u };
        },
        ln = () => {
          let e = Y.x - V.pos.x,
            t = Y.z - V.pos.z,
            n = Math.hypot(e, t),
            r = (h.cursor_deadzone / Math.max(1, Zt)) * 24;
          return (
            !Jt || n < Math.max(0.25, r) || (Xt = { x: e / n, z: t / n }), Xt
          );
        },
        un = () => {
          let e = ln();
          (V.face = Math.atan2(e.z, e.x)), N(Mt, j(V.face));
        },
        dn = (e) =>
          G.filter((t) => t.wave === e && t.active && t.state !== `dead`)
            .length,
        fn = (e) => {
          for (let t = 0; t < Ae.length; t += 1) if (e < Ae[t].end) return t;
          return Ae.length - 1;
        },
        X = (e) => {
          let t = V.pos.x;
          (ze = fn(t)),
            !Be &&
              t >= 32 &&
              dn(1) === 0 &&
              !G.some((e) => e.wave === 1 && e.active) &&
              (zt(G[0], 36, -1.6, !1), zt(G[1], 40, 1.6, !1)),
            !He &&
              t >= 58 &&
              Be &&
              ((He = !0),
              zt(G[2], 62, -1.4, !0),
              zt(G[3], 66, 1.5, !1),
              (Re = `第二场 · 它出招的一瞬，再按一次 E`)),
            Be &&
              !Ve &&
              He &&
              dn(2) === 0 &&
              ((Ve = !0),
              (Re = `两窝小狐都散了 · 前面有人在等`),
              (Ye = Ot.length)),
            rt > 0 && (rt = Math.max(0, rt - e));
          let n = Math.floor(
            Math.min(Ot.length, (t / h.level_length) * Ot.length * 1.6),
          );
          n > Ye && (Ye = n);
          for (let e = 0; e < Ot.length; e += 1)
            k(Ot[e].flame, e < Ye ? T.lanternOn : T.lanternOff);
          !at &&
            C <= 0 &&
            t >= 111 &&
            Math.abs(V.pos.z) < 1.6 &&
            ((C = 2), (Re = `走入光圈 · 切场`)),
            C > 0 && ((C -= e), C <= 0 && !at && ((at = !0), d?.onCleared?.()));
        },
        pn = () => {
          let e = Ae[ze]?.start ?? 0;
          (V.pos = { x: e + 1, z: 0 }),
            (V.hp = h.player_hp),
            (V.state = `idle`),
            (V.stateT = 0),
            (V.defending = !1),
            (V.deaths += 1),
            (Oe = [
              `死亡 ${V.deaths} 次：在 ${Ae[ze]?.id ?? `?`} 段起点复活`,
              ...Oe,
            ].slice(0, 5));
          for (let e of G) (e.active = !1), (e.state = `dead`), Lt(e);
          (Be = !1),
            (Ve = !1),
            (He = !1),
            (Te = !1),
            (y = void 0),
            (Ee = 0),
            (Re = `在路段起点复活 · 敌人已重置`);
        },
        mn = Array.from({ length: 28 }, (e, t) => ({
          root: E(w.sphere, T.feather, `白羽 ${t}`),
          active: !1,
          t: 0,
          delay: 0,
          dur: 1.25,
          phase: 0,
          sway: 0,
          size: 0.12,
        })),
        hn = () => {
          for (let e = 0; e < mn.length; e += 1) {
            let t = mn[e];
            (t.active = !0),
              (t.t = 0),
              (t.delay = (e / mn.length) * 0.22),
              (t.dur = 0.85 + (e % 5) * 0.06),
              (t.phase = e * 0.83),
              (t.sway = 0.35 + (e % 4) * 0.18),
              (t.size = 0.36 + (e % 3) * 0.09),
              k(t.root, T.feather),
              A(t.root, w.sphere);
          }
        },
        gn = (e) => {
          for (let t of mn) {
            if (!t.active) continue;
            t.t += e;
            let n = (t.t - t.delay) / t.dur;
            if (n < 0) {
              D(t.root, 0, -50, 0);
              continue;
            }
            if (n >= 1) {
              (t.active = !1), D(t.root, 0, -50, 0);
              continue;
            }
            let r = n * n * (3 - 2 * n),
              i = 89.6 + 23.5 * r,
              a = -1.6 + 1.4 * r + Math.sin(t.phase + n * 7.2) * t.sway,
              o = 0.9 + 2.6 * r + Math.sin(t.phase + n * 5.1) * 0.28;
            D(t.root, i, o, a);
            let s = t.size * (1 - 0.55 * n);
            O(t.root, s * 1.7, s * 0.55, s * 0.55);
          }
        },
        _n = () => {
          (rt = 1.6), ct?.(we.takeoff), hn(), (it = !0);
          for (let e of At) D(e, 0, -50, 0);
          k(jt, T.gold), (Re = `云雾散开 · 前往下一关`);
        },
        vn = (e) => {
          if (et === `backview`)
            (tt += e),
              !nt &&
                tt >= 0.35 &&
                ((nt = !0),
                (V.pos.x = Math.min(h.level_length, V.pos.x + 0.7)),
                (V.face = 0),
                N(Mt, j(0)),
                D(Mt, V.pos.x, 0, V.pos.z),
                (st = `walk`)),
              tt >= 1 && ((et = `leave`), (tt = 0), _n());
          else if (et === `leave`) {
            tt += e;
            let t = Math.min(1, tt / 1.35);
            kt !== void 0 &&
              (N(kt, -Math.PI / 2 + t * Math.PI * 0.9),
              D(kt, 89.8 + t * 3.2, 0.38 + t * 3.6, -0.65 - t * 1.2),
              pt(kt, 0.66 * (1 - 0.75 * t))),
              tt >= 1.5 && ((et = `done`), kt !== void 0 && D(kt, 0, -50, 0));
          }
        },
        yn = () => {
          (Te = !1), (Ee = 0), (y = void 0);
          for (let e of [...U, ...Ft]) D(e, 0, -50, 0);
          D(W, 0, -50, 0);
          for (let e of G) e.state === `pull` && (e.state = `idle`);
        },
        bn = (e) => {
          (Te = !0), (Ee = h.time_stop_max), (Ue += 1), (lt = 1);
          for (let e of G)
            D(e.sector, 0, -50, 0),
              D(e.sectorWhite, 0, -50, 0),
              D(e.ring, 0, -50, 0);
          D(H, 0, -50, 0),
            D(Nt, 0, -50, 0),
            (e.state = `pull`),
            (e.stateT = 0),
            (e.hitDone = !0);
          let t = gt(V.pos, e.pos);
          t < h.pull_min_radius
            ? yn()
            : ((y = {
                fox: e,
                radius: t,
                angle: _t(V.pos, e.pos),
                targetAngle: _t(V.pos, e.pos),
                rotating: !1,
                armLeft: h.pull_arm_delay,
              }),
              (Re = `化解成功 · 时停 · 移动光标选落点，再按 E 确认牵引`),
              Ht(V.pos, 10, T.hit, w.sphere, 3.2, 0.45, 0.34, 1.4),
              (Se = 0.06));
        },
        Z = (e) => {
          for (let t of G) {
            if (!t.active || t.state !== `windup` || t.hitDone) continue;
            let n = t.parryWindow,
              r = t.judgeTime - e;
            if (!(r < 0 || r > n)) return bn(t), !0;
          }
          return !1;
        },
        xn = () => {
          y === void 0 ||
            y.rotating ||
            y.armLeft > 0 ||
            ((y.targetAngle = _t({ x: 0, z: 0 }, ln())),
            (y.rotating = !0),
            (We += 1),
            (Ee = h.time_stop_max),
            (Re = `牵引中 · 沿圆弧甩出`));
        },
        Sn = (e) => {
          if (!Te || y === void 0) return;
          let t = y;
          if (!t.rotating)
            (t.armLeft = Math.max(0, t.armLeft - e)),
              (t.targetAngle = _t({ x: 0, z: 0 }, ln()));
          else {
            if (((Ee -= e), Ee <= 0)) {
              yn(), (Re = `时停超时 · 敌人恢复`);
              return;
            }
            let n = h.pull_angular_speed * Pe * e,
              r = ve(t.angle, t.targetAngle, n),
              i = ye(t.angle, r, 0.09),
              a,
              o = !1;
            for (let e of i) {
              let n = _e(V.pos, t.radius, e);
              for (let e of G)
                if (
                  e !== t.fox &&
                  e.active &&
                  e.state !== `dead` &&
                  gt(n, e.pos) < h.pull_capsule_radius * 2
                ) {
                  a = e;
                  break;
                }
              if (
                ((Math.abs(n.z) > h.road_half_width - 0.3 ||
                  n.x < 0 ||
                  n.x > h.level_length) &&
                  (o = !0),
                a !== void 0 || o)
              )
                break;
            }
            if (
              ((t.angle = r),
              (t.fox.pos = _e(V.pos, t.radius, t.angle)),
              J(t.fox),
              Ht(t.fox.pos, 1, T.ghost, w.sphere, 0.6, 0.22, 0.2, 0.4),
              a !== void 0)
            ) {
              (Ge += 1),
                (t.fox.state = `stunned`),
                (t.fox.stunLeft = h.stun_duration),
                (a.state = `stunned`),
                (a.stunLeft = h.stun_duration),
                (Se = h.hitstop_heavy),
                Ht(a.pos, 14, T.spark, w.spark, 6, 0.4, 0.6, 3.2),
                Ht(a.pos, 6, T.hit, w.sphere, 3, 0.3, 0.4, 2),
                yn(),
                (Re = `撞晕！双方眩晕 2.5s · 立刻接输出`);
              return;
            }
            if (o) {
              (t.fox.state = `stunned`),
                (t.fox.stunLeft = h.wall_stun),
                yn(),
                (Re = `撞到路边 · 眩晕 1.5s`);
              return;
            }
            if (Math.abs(vt(t.targetAngle - t.angle)) < 0.001) {
              yn(), (Re = `牵引完成 · 敌人恢复`);
              return;
            }
          }
          let n = _t(V.pos, t.fox.pos),
            r = t.rotating
              ? t.targetAngle
              : n + ge(n, _t({ x: 0, z: 0 }, ln()));
          for (let e = 0; e < U.length; e += 1) {
            let i = e / (U.length - 1),
              a = t.rotating ? t.angle + (r - t.angle) * i : n + (r - n) * i,
              o = _e(V.pos, t.radius, a);
            D(U[e], o.x, 0.045, o.z);
          }
          for (let e = 0; e < Ft.length; e += 1) {
            let t = (e + 1) / (Ft.length + 1);
            D(
              Ft[e],
              V.pos.x + (Y.x - V.pos.x) * t,
              0.045,
              V.pos.z + (Y.z - V.pos.z) * t,
            );
          }
          let i = _e(V.pos, t.radius, r);
          D(W, i.x, 0.9, i.z);
        },
        Q = (e, t) => {
          let n =
              h.guard_arc >= 360 ||
              Math.abs(vt(_t(V.pos, e.pos) - V.face)) <= (h.guard_arc * Pe) / 2,
            r = V.defending && V.guardT >= h.guard_enter && n,
            i = r ? t * (1 - h.guard_reduce) : t;
          (V.hp = Math.max(0, V.hp - i)),
            Ht(V.pos, 4, T.warnRed, w.sphere, 2.2, 0.3, 0.3, 1.6),
            r
              ? ((Je += 1), (Re = `全向格挡 · 减伤，掉 ${Math.round(i)} 点`))
              : ((x += 1),
                (V.state = `hit`),
                (V.stateT = 0),
                (Re = `受击 · 掉 ${Math.round(i)} 点`),
                (st = `hit`)),
            V.hp <= 0 && pn();
        },
        Cn = (e, t, n) =>
          !e.active || e.state === `dead`
            ? !1
            : ((e.hp -= t),
              (e.pos.x += n.x),
              (e.pos.z += n.z),
              F(e.pos),
              J(e),
              Wt(e.pos, Math.atan2(n.z, n.x), 5),
              Ht(e.pos, 3, T.hit, w.sphere, 2, 0.22, 0.3, 1.2),
              e.hp <= 0 &&
                ((e.active = !1),
                (e.state = `dead`),
                (e.deathT = 0),
                (e.corpse = !0),
                Rt(e),
                K(e, 0),
                Ht(e.pos, 16, T.spiritFire, w.sphere, 1.6, 1.2, 0.28, 2.6),
                (V.kills += 1),
                e.wave === 1 && dn(1) === 0
                  ? ((Be = !0),
                    (Ye = Math.max(Ye, 6)),
                    (Re = `第一场散了 · 沿路的石灯亮起`))
                  : e.wave === 2 &&
                    dn(2) === 0 &&
                    ((Ve = !0),
                    (Ye = Ot.length),
                    (Re = `两窝小狐都散了 · 前面有人在等`))),
              !0),
        wn = (e) => {
          (V.state = `attack`),
            (V.stateT = 0),
            (V.attackIndex = e),
            (V.comboQueued = !1),
            (V.hitDone = !1),
            (V.attackLunge = 0),
            un(),
            (V.attackFace = V.face),
            (st = `attack`);
        },
        Tn = (e, t) => {
          V.dodgeCd = Math.max(0, V.dodgeCd - e);
          let n =
              Te ||
              Xe ||
              at ||
              C > 0 ||
              V.state === `dead` ||
              (et !== `none` && et !== `done`),
            r =
              t.keyboard.downCode(`KeyE`) ||
              t.keyboard.down(`e`) ||
              t.keyboard.down(`E`),
            i =
              t.keyboard.justPressedCode(`KeyE`) ||
              t.keyboard.justPressed(`e`) ||
              t.keyboard.justPressed(`E`),
            a = t.mouse.justPressed(0),
            o = t.keyboard.justPressedCode(`KeyR`),
            s = t.keyboard.justPressedCode(`Space`);
          if (
            (i && ((V.pressTime = g), (V.lastPress = g)),
            gt(V.pos, { x: 88, z: -1.8 }),
            h.interact_radius,
            !Xe &&
              !$e &&
              !at &&
              V.pos.x >= 76 &&
              V.pos.x < 111 &&
              o &&
              !n &&
              ((Xe = !0),
              (Ze = 0),
              (S = 0),
              (Qe = 0),
              (__l1LT = 0),
              (Re = `白鹤开口了 · 左键推进`)),
            Xe)
          ) {
            let t = Me[Ze]?.text ?? ``;
            __l1LT += e;
            Qe = Math.min(t.length, Qe + e * h.dialogue_type_speed);
            let n = Qe >= t.length;
            n && (S += e);
            let vd = Me[Ze]?.vdur ?? 0;
            let __vBusy =
              __vState1.key === `l1_` + Ze &&
              __vState1.busy &&
              __l1LT < vd + 3.0;
            let r =
              a ||
              s ||
              (n && S >= h.dialogue_dwell && __l1LT >= vd + 0.35 && !__vBusy);
            r && !n
              ? (Qe = t.length)
              : r &&
                ((S = 0),
                (Qe = 0),
                (__l1LT = 0),
                (Ze += 1),
                Ze >= Me.length &&
                  ((Xe = !1),
                  ($e = !0),
                  (et = `backview`),
                  (tt = 0),
                  (nt = !1),
                  (Re = `……（背影 · 一步应允）`)));
            return;
          }
          if (n) {
            (V.defending = !1),
              (V.guardFade = 0),
              D(H, 0, -50, 0),
              D(Nt, 0, -50, 0),
              Te && i && xn();
            return;
          }
          if (i && V.state !== `attack` && V.state !== `dodge` && Z(g)) return;
          let c = V.state === `idle` || V.state === `hit`;
          (V.defending = r && c),
            (V.guardT = V.defending ? V.guardT + e : 0),
            (V.guardFade = V.defending ? 0.2 : Math.max(0, V.guardFade - e)),
            V.defending && (st = `block`);
          let l =
              Number(
                t.keyboard.downCode(`KeyD`) ||
                  t.keyboard.downCode(`ArrowRight`),
              ) -
              Number(
                t.keyboard.downCode(`KeyA`) || t.keyboard.downCode(`ArrowLeft`),
              ),
            u =
              Number(
                t.keyboard.downCode(`KeyS`) || t.keyboard.downCode(`ArrowDown`),
              ) -
              Number(
                t.keyboard.downCode(`KeyW`) || t.keyboard.downCode(`ArrowUp`),
              );
          if (ot === `follow` && V.state === `idle` && !V.defending) {
            let t = ln();
            V.face = yt(
              V.face,
              Math.atan2(t.z, t.x),
              h.player_turn_speed * Pe * e,
            );
          } else if (V.defending) {
            let t = ln();
            V.face = yt(
              V.face,
              Math.atan2(t.z, t.x),
              h.guard_turn_speed * Pe * e,
            );
          }
          if (
            (N(Mt, j(V.face)),
            s && V.state === `idle` && V.dodgeCd <= 0 && !V.defending)
          ) {
            let e = Math.hypot(l, u),
              t = e > 0 ? l / e : Math.cos(V.face),
              n = e > 0 ? u / e : Math.sin(V.face);
            (V.dodgeFrom = { ...V.pos }),
              (V.dodgeTo = {
                x: V.pos.x + t * h.dodge_distance,
                z: V.pos.z + n * h.dodge_distance,
              }),
              F(V.dodgeTo),
              (V.state = `dodge`),
              (V.stateT = 0),
              (V.dodgeCd = h.dodge_cd),
              Ht(V.pos, 6, T.stone, w.sphere, 1.4, 0.3, 0.2, 0.8);
          }
          if (a && !V.defending) {
            if (V.state === `idle`) wn(0);
            else if (V.state === `attack`) {
              let e =
                h.attack_windup[V.attackIndex] +
                h.attack_judge[V.attackIndex] +
                h.attack_recover[V.attackIndex];
              V.stateT >= e - h.combo_window &&
                V.attackIndex < 2 &&
                (V.comboQueued = !0);
            }
          }
          if (V.state === `attack`) {
            let t = V.attackIndex,
              n = h.attack_windup[t],
              r = h.attack_judge[t],
              i = h.attack_recover[t],
              a = n + r + i;
            V.stateT += e;
            let o = Math.min(1, V.stateT / Math.max(0.001, n)),
              s = h.attack_lunge[t] * o - V.attackLunge;
            if (
              ((V.attackLunge = h.attack_lunge[t] * o),
              (V.pos.x += Math.cos(V.attackFace) * s),
              (V.pos.z += Math.sin(V.attackFace) * s),
              F(V.pos),
              V.stateT >= n && !V.hitDone)
            ) {
              V.hitDone = !0;
              let e = V.attackFace;
              (Ke += 1),
                Kt(V.pos, e, h.attack_range[t], h.attack_arc[t], t === 2);
              for (let n of G)
                n.active &&
                  n.state !== `dead` &&
                  (gt(V.pos, n.pos) > h.attack_range[t] + 0.45 ||
                    Math.abs(vt(_t(V.pos, n.pos) - e)) >
                      (h.attack_arc[t] * Pe) / 2 ||
                    (Cn(n, h.attack_damage[t], {
                      x: Math.cos(e) * 0.34,
                      z: Math.sin(e) * 0.34,
                    }) &&
                      ((qe += 1),
                      (Se = t === 2 ? h.hitstop_heavy : h.hitstop_light))));
            }
            V.stateT >= a &&
              (V.comboQueued && V.attackIndex < 2
                ? wn(V.attackIndex + 1)
                : ((V.state = `idle`), (V.stateT = 0), (V.attackIndex = 0)));
          } else if (V.state === `dodge`) {
            V.stateT += e;
            let t = Math.min(1, V.stateT / h.dodge_duration),
              n = 1 - (1 - t) * (1 - t);
            (V.pos.x = V.dodgeFrom.x + (V.dodgeTo.x - V.dodgeFrom.x) * n),
              (V.pos.z = V.dodgeFrom.z + (V.dodgeTo.z - V.dodgeFrom.z) * n),
              t >= 1 && ((V.state = `idle`), (V.stateT = 0));
          } else if (V.state === `hit`)
            (V.stateT += e),
              V.stateT >= 0.3 && ((V.state = `idle`), (V.stateT = 0));
          else {
            let t = Math.hypot(l, u);
            if (t > 0) {
              let n =
                h.player_move_speed * (V.defending ? h.guard_move_ratio : 1);
              (V.pos.x += (l / t) * n * e),
                (V.pos.z += (u / t) * n * e),
                F(V.pos),
                (st = `walk`),
                ot === `free` &&
                  !V.defending &&
                  ((V.face = yt(V.face, Math.atan2(u, l), 220 * Pe * e)),
                  N(Mt, j(V.face)));
            } else st === `walk` && (st = `idle`);
          }
          if ((D(Mt, V.pos.x, 0, V.pos.z), V.defending || V.guardFade > 0)) {
            let e = 0.92 + 0.08 * Math.sin(g * Math.PI * 2),
              t = V.defending ? 1 : V.guardFade / 0.2,
              n = 1.25 * e * (0.6 + 0.4 * t);
            D(H, V.pos.x, 0.35, V.pos.z),
              ht(H, mt(j(V.face))),
              O(H, n, n, n),
              D(Nt, V.pos.x, 0.05, V.pos.z);
            let r = 0.62 * (0.7 + 0.3 * t);
            O(Nt, r, 0.12, r);
          } else D(H, 0, -50, 0), D(Nt, 0, -50, 0);
        },
        En = (e, t) => {
          if (e.state !== `windup`) {
            D(e.sector, 0, -50, 0),
              D(e.sectorWhite, 0, -50, 0),
              D(e.ring, 0, -50, 0);
            return;
          }
          let n = e.judgeTime - g;
          if (n > e.telegraphLength) {
            D(e.sector, 0, -50, 0),
              D(e.sectorWhite, 0, -50, 0),
              D(e.ring, 0, -50, 0);
            return;
          }
          let r = e.telegraphLength - n,
            i = Math.max(0, Math.min(1, r / e.telegraphLength)),
            a = n <= e.parryWindow,
            o = i >= h.telegraph_flash_at && Math.sin(g * Math.PI * 2 * 4) > 0,
            s = a || o,
            c = j(e.lockFace),
            l = h.fox_range;
          if (
            (D(e.sector, e.pos.x, 0.055, e.pos.z),
            ht(e.sector, mt(c)),
            O(e.sector, l, l, l),
            k(e.sector, s ? T.warnWhite : T.warnRed),
            D(e.sectorWhite, 0, -50, 0),
            a)
          ) {
            let t =
              0.5 +
              0.8 *
                Math.max(0, Math.min(1, n / Math.max(0.001, e.parryWindow)));
            D(e.ring, e.pos.x, 0.09, e.pos.z), O(e.ring, t, 0.1, t);
          } else D(e.ring, 0, -50, 0);
          (e.scaleY = 0.82 - 0.08 * i), pt(e.eye, a ? 0.22 : 0.13), J(e);
        },
        Dn = (e) => {
          if (Te) return;
          let t = 0;
          for (let n of G) {
            if (!n.active || n.state === `dead`) continue;
            if (
              ((n.state === `windup` ||
                n.state === `active` ||
                n.state === `recover`) &&
                (t += 1),
              n.state === `stunned`)
            ) {
              (n.stunLeft -= e), (n.scaleY = 0.9);
              let t = n.stunLeft < h.stun_wake_hint,
                r = t ? 1.25 : 1;
              for (let e = 0; e < n.stars.length; e += 1) {
                let i = g * (t ? 9 : 3.2) + (e / n.stars.length) * Math.PI * 2;
                D(
                  n.stars[e],
                  n.pos.x + Math.cos(i) * 0.45,
                  1.25 * r,
                  n.pos.z + Math.sin(i) * 0.45,
                );
              }
              if (n.stunLeft <= 0) {
                (n.state = `idle`),
                  (n.stateT = 0),
                  (n.cooldown = n.wave === 1 ? h.fox_cd_wave1 : h.fox_cd_wave2);
                for (let e of n.stars) D(e, 0, -50, 0);
              }
              J(n);
              continue;
            }
            if (n.state === `pull`) {
              J(n);
              continue;
            }
            (n.stateT += e), (n.cooldown = Math.max(0, n.cooldown - e));
            let r = gt(n.pos, V.pos),
              i = _t(n.pos, V.pos);
            if (n.state === `windup`) {
              let t = vt(i - n.lockFace),
                a = h.telegraph_track_limit * Pe;
              if (
                ((n.lockFace += Math.max(
                  (-a / Math.max(0.001, n.windupLength)) * e,
                  Math.min((a / Math.max(0.001, n.windupLength)) * e, t),
                )),
                (n.face = n.lockFace),
                En(n, e),
                g >= n.judgeTime)
              ) {
                (n.state = `active`),
                  (n.stateT = 0),
                  (n.hitDone = !0),
                  (n.scaleY = 1),
                  (n.pos.x += Math.cos(n.face) * 1.2),
                  (n.pos.z += Math.sin(n.face) * 1.2),
                  F(n.pos);
                let e = n.judgeTime - V.pressTime,
                  t = n.parryWindow;
                !(e >= 0 && e <= t) &&
                  r < h.fox_range &&
                  Math.abs(vt(_t(n.pos, V.pos) - n.face)) <
                    (h.fox_arc * Pe) / 2 &&
                  Q(n, h.fox_damage);
              }
              J(n);
              continue;
            }
            if (n.state === `active`) {
              n.stateT >= h.fox_judge &&
                ((n.state = `recover`), (n.stateT = 0)),
                J(n);
              continue;
            }
            if (n.state === `recover`) {
              n.stateT >= h.fox_recover &&
                ((n.state = `idle`),
                (n.stateT = 0),
                (n.cooldown = n.wave === 1 ? h.fox_cd_wave1 : h.fox_cd_wave2)),
                J(n);
              continue;
            }
            n.face = yt(n.face, i, 420 * Pe * e);
            let a = 1.9;
            if (n.holdT > 0) n.holdT -= e;
            else if (r > a) {
              let t = Math.min(h.fox_speed * e, r - a);
              (n.pos.x += Math.cos(i) * t),
                (n.pos.z += Math.sin(i) * t),
                F(n.pos);
            }
            if (
              !(
                n.wave === 1 &&
                G.some(
                  (e) =>
                    e !== n &&
                    e.wave === 1 &&
                    e.active &&
                    e.state !== `dead` &&
                    (e.state === `windup` ||
                      e.state === `active` ||
                      e.state === `recover`),
                )
              ) &&
              n.cooldown <= 0 &&
              r < h.fox_range + 0.9
            ) {
              let e = n.slow;
              if (
                ((n.state = `windup`),
                (n.stateT = 0),
                (n.hitDone = !1),
                (n.windupLength = h.fox_windup * (e ? h.slow_windup_scale : 1)),
                (n.telegraphLength = Math.max(
                  h.telegraph_min,
                  h.telegraph_time * (e ? h.slow_windup_scale : 1),
                )),
                (n.parryWindow = e ? h.parry_window_slow : h.parry_window),
                (n.judgeTime = g + n.windupLength),
                (n.lockFace = n.face),
                (n.slow = !1),
                (t += 1),
                n.id === `S2-A`)
              ) {
                let e = G.find((e) => e.id === `S2-B`);
                if (e !== void 0 && e.active && e.state !== `dead`) {
                  let t = Math.max(1.7, r),
                    i = _e(V.pos, t, _t(V.pos, n.pos) + 75 * Pe);
                  (e.pos = {
                    x: Math.max(0, Math.min(h.level_length, i.x)),
                    z: Math.max(
                      -h.road_half_width + 0.4,
                      Math.min(h.road_half_width - 0.4, i.z),
                    ),
                  }),
                    (e.holdT = 3),
                    (e.cooldown = 3),
                    (e.state = `idle`),
                    J(e);
                }
              }
            }
            En(n, e), J(n);
          }
        },
        On = await z(I === void 0 ? void 0 : Mt, xe.cultivator, [
          v.idle,
          v.walk,
          v.run,
          v.attack,
          v.block,
          v.hit,
          v.fall,
        ]);
      ct = await z(kt, xe.crane, [we.idle, we.wings, we.takeoff]);
      let kn = (e) => {
          if (et === `backview`) {
            let e = V.pos.x,
              t = V.pos.z;
            rn.pos = [e - 5.4, 2.5, t + 3.2];
            let n = a.fromLookAt(
              a.create(),
              rn.pos,
              [e + 5, 1.15, t - 0.3],
              [0, 1, 0],
            );
            f.set(B, se, {
              pos: [...rn.pos],
              quat: [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1],
            }).unwrap();
            return;
          }
          let t = 1 - Math.exp(-e / Math.max(0.001, h.camera_damping));
          (rn.focus.x += (V.pos.x - rn.focus.x) * t),
            (rn.focus.z += (V.pos.z - rn.focus.z) * t);
          let n = Xe ? 1.5 : 0,
            r = on() - n;
          rn.pos = [
            rn.focus.x,
            Math.sin(an()) * r,
            rn.focus.z + Math.cos(an()) * r,
          ];
          let i = a.fromLookAt(
            a.create(),
            rn.pos,
            [rn.focus.x, 0, rn.focus.z],
            [0, 1, 0],
          );
          f.set(B, se, {
            pos: [...rn.pos],
            quat: [i[0] ?? 0, i[1] ?? 0, i[2] ?? 0, i[3] ?? 1],
          }).unwrap();
          __pxEnv1.updateSky(rn.focus.x, rn.focus.z, 0, rn.pos, an());
        },
        An = () => {
          if (!Jt) return;
          let e = 0.26;
          D(Pt[0], Y.x, 0.07, Y.z),
            D(Pt[1], Y.x, 0.07, Y.z - e),
            D(Pt[2], Y.x, 0.07, Y.z + e),
            D(Pt[3], Y.x + e, 0.07, Y.z),
            D(Pt[4], Y.x - e, 0.07, Y.z);
        },
        jn = () => {
          let e = st;
          (e =
            et === `backview`
              ? v.walk
              : V.state === `attack`
                ? v.attack
                : V.state === `dodge`
                  ? v.run
                  : V.state === `hit`
                    ? v.hit
                    : V.defending
                      ? v.block
                      : V.hp <= 0
                        ? v.fall
                        : st === `walk`
                          ? v.walk
                          : v.idle),
            On?.(e),
            rt > 0 ? ct?.(we.takeoff) : Xe ? ct?.(we.wings) : ct?.(we.idle);
        },
        Mn = (e) => {
          let t = [
              [0, 0],
              [380, 0],
              [380, 96],
              [0, 96],
            ],
            n = [],
            r = [];
          for (let i = 0; i < 4; i += 1) {
            let [a, o] = t[i],
              [s, c] = e[i];
            n.push([a, o, 1, 0, 0, 0, -a * s, -o * s]),
              r.push(s),
              n.push([0, 0, 0, a, o, 1, -a * c, -o * c]),
              r.push(c);
          }
          for (let e = 0; e < 8; e += 1) {
            let t = e;
            for (let r = e + 1; r < 8; r += 1)
              Math.abs(n[r][e]) > Math.abs(n[t][e]) && (t = r);
            if (Math.abs(n[t][e]) < 1e-9) return;
            let i = n[e];
            (n[e] = n[t]), (n[t] = i);
            let a = r[e];
            (r[e] = r[t]), (r[t] = a);
            let o = n[e][e];
            for (let t = e; t < 8; t += 1) n[e][t] = n[e][t] / o;
            r[e] = r[e] / o;
            for (let t = 0; t < 8; t += 1) {
              if (t === e) continue;
              let i = n[t][e];
              if (i !== 0) {
                for (let r = e; r < 8; r += 1) n[t][r] = n[t][r] - i * n[e][r];
                r[t] = r[t] - i * r[e];
              }
            }
          }
          let i = (e) => r[e] ?? 0;
          return [
            i(0),
            i(3),
            0,
            i(6),
            i(1),
            i(4),
            0,
            i(7),
            0,
            0,
            1,
            0,
            i(2),
            i(5),
            0,
            1,
          ];
        },
        Nn = () =>
          je.map((e) => {
            let t = gt(V.pos, { x: e.x, z: e.z }) <= h.inscription_radius,
              n = cn({ x: e.x, z: e.z }),
              r = h.inscription_world_w / 2,
              i = h.inscription_world_h / 2,
              a = [
                { x: e.x - r, z: e.z - i },
                { x: e.x + r, z: e.z - i },
                { x: e.x + r, z: e.z + i },
                { x: e.x - r, z: e.z + i },
              ].map((e) => cn(e)),
              o = a.every(
                (e) =>
                  e.depth > 0.05 && Number.isFinite(e.x) && Math.abs(e.x) < 2e4,
              )
                ? Mn(a.map((e) => [e.x, e.y]))
                : void 0;
            return {
              id: e.id,
              text: e.text,
              hint: e.hint,
              stage: e.stage,
              x: n.x,
              y: n.y,
              opacity: t ? 1 : 0.4,
              scale: 1,
              matrix:
                o === void 0
                  ? ``
                  : o.map((e) => Number(e.toFixed(6))).join(`,`),
              visible:
                et !== `backview` &&
                o !== void 0 &&
                n.x > -400 &&
                n.x < Zt + 400 &&
                n.y > -300 &&
                n.y < Qt + 300,
            };
          }),
        Pn = () => {
          (De += 1),
            De % 3 == 0 &&
              (be?.postMessage({
                channel: Fe,
                kind: `state`,
                state: {
                  chapter: `level1`,
                  hp: Math.max(0, Math.round(V.hp)),
                  maxHp: h.player_hp,
                  x: Number(V.pos.x.toFixed(1)),
                  length: h.level_length,
                  stage: Ae[ze]?.id ?? `S0`,
                  stageName: Ae[ze]?.name ?? ``,
                  teach: Ae[ze]?.teach ?? ``,
                  dodgeCd: Number(V.dodgeCd.toFixed(2)),
                  dodgeMax: h.dodge_cd,
                  combo: V.state === `attack` ? V.attackIndex + 1 : 0,
                  frozen: Te,
                  freezeLeft: Math.max(0, Ee),
                  freezeMax: h.time_stop_max,
                  pulling: y?.rotating ?? !1,
                  defending: V.defending,
                  wave1Done: Be,
                  wave2Done: Ve,
                  foxes: G.filter((e) => e.active && e.state !== `dead`).map(
                    (e) => ({
                      id: e.id,
                      hp: Math.max(0, Math.round(e.hp)),
                      state: e.state,
                      slow: e.slow,
                    }),
                  ),
                  dialogueActive: Xe,
                  dialogueIndex: Ze,
                  dialogueLine: Xe ? (Me[Ze]?.text ?? ``) : ``,
                  dialogueSpeaker: `crane`,
                  dialogueEmotion: Xe ? (Me[Ze]?.emotion ?? `calm`) : `calm`,
                  dialogueChars: Math.floor(Qe),
                  dialogueTotal: Me[Ze]?.text.length ?? 0,
                  dialogueDone: $e,
                  mistCleared: it,
                  canTalk: !$e && !at && V.pos.x >= 76 && V.pos.x < 111,
                  epilogue: et,
                  cinematic: et === `backview`,
                  nearCrane: gt(V.pos, { x: 88, z: -1.8 }) <= h.interact_radius,
                  inscriptions: Nn(),
                  status: Re,
                  parryCount: Ue,
                  pullCount: We,
                  collisionCount: Ge,
                  swingCount: Ke,
                  attackHitCount: qe,
                  playerHurtCount: x,
                  guardHitCount: Je,
                  deaths: V.deaths,
                  kills: V.kills,
                  log: Oe,
                  cleared: at,
                  fadeOut: Math.max(0, C),
                  config: {
                    parry_window: h.parry_window,
                    telegraph_time: h.telegraph_time,
                    pull_angular_speed: h.pull_angular_speed,
                    guard_reduce: h.guard_reduce,
                    guard_arc: h.guard_arc,
                    player_move_speed: h.player_move_speed,
                  },
                  aimMode: ot,
                  flash: lt,
                  checklist: Ne,
                },
              }),
              (lt = Math.max(0, lt - 0.12)));
        };
      (globalThis.__chapter = () => `level1`),
        (globalThis.__parry = {
          snapshot: () => ({
            level: `level1`,
            stage: Ae[ze]?.id,
            x: Number(V.pos.x.toFixed(2)),
            z: Number(V.pos.z.toFixed(2)),
            hp: V.hp,
            state: V.state,
            faceDeg: Number((V.face / Pe).toFixed(1)),
            attackFaceDeg: Number((V.attackFace / Pe).toFixed(1)),
            defending: V.defending,
            guardArc: h.guard_arc,
            attackDamage: [...h.attack_damage],
            attackRange: [...h.attack_range],
            combo: V.state === `attack` ? V.attackIndex + 1 : 0,
            frozen: Te,
            pulling: y?.rotating ?? !1,
            wave1Done: Be,
            wave2Done: Ve,
            foxes: G.filter((e) => e.active).map((e) => ({
              id: e.id,
              hp: e.hp,
              state: e.state,
              x: Number(e.pos.x.toFixed(1)),
              slow: e.slow,
              window: e.parryWindow,
              remain:
                e.state === `windup`
                  ? Number((e.judgeTime - g).toFixed(3))
                  : -1,
            })),
            dialogueActive: Xe,
            dialogueIndex: Ze,
            dialogueDone: $e,
            epilogue: et,
            dialogueLine: Me[Ze]?.text ?? ``,
            dialogueChars: Math.floor(Qe),
            canTalk: !$e && !at && V.pos.x >= 76 && V.pos.x < 111,
            mistCleared: it,
            cleared: at,
            parryCount: Ue,
            pullCount: We,
            collisionCount: Ge,
            swingCount: Ke,
            attackHitCount: qe,
            playerHurtCount: x,
            guardHitCount: Je,
            deaths: V.deaths,
            kills: V.kills,
            inscriptions: Nn().map((e) => ({
              id: e.id,
              opacity: e.opacity,
              x: Math.round(e.x),
              y: Math.round(e.y),
              grounded: e.matrix !== ``,
            })),
            groundedInscriptions: Nn().filter((e) => e.matrix !== ``).length,
            corpses: G.filter((e) => e.corpse && !e.active).length,
            cameraAspect: Number(en.toFixed(4)),
            viewW: Zt,
            viewH: Qt,
            viewDpr: $t,
            cursorPx: { ...Yt },
            cursorScreen: (() => {
              let e = cn(Y);
              return { x: Number(e.x.toFixed(2)), y: Number(e.y.toFixed(2)) };
            })(),
            anim: { player: st },
            errors: Fn,
          }),
          setTimeScale: (e) => ((_ = Math.max(0.02, Math.min(4, e))), _),
          warp: (e) => (
            (V.pos.x = Math.max(0, Math.min(h.level_length, e))),
            (V.pos.z = 0),
            (rn.focus.x = V.pos.x),
            D(Mt, V.pos.x, 0, 0),
            V.pos.x
          ),
          killFox: (e) => {
            let t = G.find((t) => t.id === e && t.active);
            return t !== void 0 && Cn(t, t.hp + 1, { x: 0, z: 0 });
          },
          clearWave: (e) => {
            for (let t of G)
              t.wave === e && ((t.active = !1), (t.state = `dead`), Lt(t));
            e === 1
              ? ((Be = !0), (Ye = Math.max(Ye, 6)))
              : ((Ve = !0), (Ye = Ot.length));
          },
          setAimMode: (e) => ((ot = e), ot),
          tune: (e) => {
            for (let [t, n] of Object.entries(e))
              typeof n == `number` && t in h && (h[t] = n);
            return { ...h };
          },
          config: () => ({ ...h }),
        });
      let Fn = [];
      fe.effect(function* () {
        let e = (e) => {
          let t = e.data;
          if (t?.channel === Fe) {
            if (
              (t.kind === `viewport` &&
                typeof t.width == `number` &&
                typeof t.height == `number` &&
                ((Zt = Math.max(1, t.width)),
                (Qt = Math.max(1, t.height)),
                typeof t.dpr == `number` && t.dpr > 0 && ($t = t.dpr),
                tn()),
              t.kind === `pointer` &&
                typeof t.x == `number` &&
                typeof t.y == `number` &&
                ((Yt = { x: t.x, y: t.y }), (Jt = !0)),
              t.kind === `tune` && t.tunables !== void 0)
            )
              for (let [e, n] of Object.entries(t.tunables))
                typeof n == `number` && e in h && (h[e] = n);
            t.kind === `aim` &&
              (t.aimMode === `free` || t.aimMode === `follow`) &&
              (ot = t.aimMode),
              t.kind === `voice-state` &&
                (__vState1 = { key: t.key || ``, busy: !!t.busy });
          }
        };
        be?.addEventListener(`message`, e),
          be?.start(),
          f
            .addSystem(me, {
              name: `parryloop/level1-simulation`,
              before: [oe],
              queries: [],
              fn: () => {
                nn();
                let e =
                    Math.min(0.05, Math.max(0, f.getResource(pe).delta)) * _,
                  t = f.getResource(he),
                  n = et === `backview`;
                Se > 0
                  ? ((Se -= e), kn(e), n || sn())
                  : ((g += e),
                    kn(e),
                    n || sn(),
                    X(e),
                    vn(e),
                    gn(e),
                    Tn(e, t),
                    Dn(e),
                    Te && Sn(e),
                    q(e),
                    An(),
                    Ut(e),
                    qt(e),
                    jn(),
                    Pn());
              },
            })
            .unwrap(),
          yield () => {
            be?.removeEventListener(`message`, e),
              f.removeSystem(me, `parryloop/level1-simulation`).unwrap();
            for (let e of xt) ce(f, e);
            for (let e of ft) f.despawn(e);
            for (let e of bt) p.release(e);
          };
      }, `parryloop/level1`),
        D(Mt, V.pos.x, 0, V.pos.z),
        N(Mt, j(V.face));
      for (let e of G) Lt(e);
    },
  },
  ze = {
    ...b,
    boss_hp: 267,
    boss_move_speed: 3,
    boss_turn_speed: 180,
    boss_phase2_hp_ratio: 0.6,
    boss_switch_time: 0.8,
    boss_stagger: 0.15,
    boss_armor: 1.2,
    slash_warn: 0.55,
    slash_judge: 0.12,
    slash_parry_window: 0.3,
    slash_damage: 22,
    slash_range: 2.8,
    slash_arc: 110,
    slash_recovery: 0.55,
    slash_interval: 2.6,
    orb_count: 3,
    orb_warn: 0.35,
    orb_warn_last: 0.45,
    orb_interval: 0.55,
    orb_speed: 9,
    orb_damage: 12,
    orb_track_limit: 20,
    orb_radius: 0.6,
    fan_warn: 0.75,
    fan_count: 9,
    fan_waves: 2,
    fan_arc: 70,
    fan_speed: 6,
    fan_damage: 10,
    fan_wave_interval: 1.1,
    pillar_count: 3,
    pillar_damage_ratio: 0.08,
    pillar_stun: 1.5,
    tether_fail_push: 4,
    tether_fail_stun: 0.8,
    pull_impact_damage_ratio: 0.08,
    pull_impact_stun: 1.5,
    arena_radius: 10,
    pillar_ring_radius: 5,
    death_hp_bonus: 10,
    ranged_chain_chance: 0.6,
    idle_gap_p1: 0.9,
    idle_gap_p2: 0.7,
    dialog_range: 6,
    projectile_parry_window: 0.2,
    projectile_parry_flash: 0.12,
    projectile_block_reduce: 0.5,
    guard_spam_window: 1.2,
    guard_spam_max: 3,
    guard_warmup_step: 0.09,
    guard_lock_time: 1.5,
    guard_lock_recover: 0.6,
    fireball_damage: 18,
    fireball_cooldown: 3,
    fireball_charge: 0.4,
    fireball_speed: 10,
  },
  Be = [
    { id: `S0`, name: `上坡村道`, start: 0, end: 20, teach: `往上走` },
    { id: `S1`, name: `枯林狐群`, start: 20, end: 40, teach: `热身` },
    {
      id: `S2`,
      name: `灵脉石台`,
      start: 40,
      end: 57,
      teach: `读招 · 化解释放`,
    },
    { id: `S3`, name: `石台中央`, start: 57, end: 62, teach: `战后对话` },
    { id: `S4`, name: `天阶`, start: 62, end: 70, teach: `前往第三关` },
  ],
  Ve = [],
  He = [
    {
      speaker: `player`,
      emotion: `angry`,
      vdur: 4.21,
      text: `我这是替天行道。你们这群畜生，留不得。`,
    },
    {
      speaker: `boss`,
      emotion: `calm`,
      vdur: 5.58,
      text: `祸害？这山里的村子，我们一步没进过。`,
    },
    {
      speaker: `player`,
      emotion: `calm`,
      vdur: 1.72,
      text: `白鹤和我说你们吃人。`,
    },
    {
      speaker: `boss`,
      emotion: `calm`,
      vdur: 2.98,
      text: `他说的每一句，都是引诱你下手。`,
    },
    {
      speaker: `boss`,
      emotion: `sad`,
      vdur: 4.74,
      text: `他要的不是公道，是我们的灵。天庭拿它炼丹。`,
    },
    {
      speaker: `player`,
      emotion: `shock`,
      vdur: 3.12,
      text: `我杀的那些，都是拿去炼丹的？`,
    },
    {
      speaker: `boss`,
      emotion: `sigh`,
      vdur: 1.64,
      text: `你只是他手里的刀罢了。`,
    },
    {
      speaker: `boss`,
      emotion: `sad`,
      vdur: 6.47,
      text: `我这点灵，烧不到天庭。带上它，你自有定夺。`,
    },
  ],
  Ue = [
    `第二关无地面引导字：WASD / 左键不在地上重复出现`,
    `从坡底走到天阶全程可通，无卡死`,
    `前路两只灵狐血量 40，一次刷出，死后不再刷新`,
    `Boss 用素材库白狐妖模型，血条开场升起，60% 触发阶段切换`,
    `进入石台后出入口暂时封住（隐形边界，无白色横栏）；战后对话结束才放行`,
    `主角死亡一次：血量上限 +10 并回满，敌人按段重置`,
    `Boss 只有两招：近身斩 + 三连火球；扇形弹幕已删除`,
    `近身斩预警 0.55s、判定 0.12s、扇区 110°/2.8m，扇区与判定同源`,
    `近身斩 0.30s 窗口内按 E 化解：伤害 0、时停、可牵引`,
    `三连火球 3 发 / 间隔 0.55s / 速度 9m/s；普通格挡减半，完美格挡零伤且不进时停`,
    `全向格挡 360°：背身 / 侧身按住 E 同样减伤 50%，护罩是一整圈而非正面扇区`,
    `石柱挡火球，也会被牵引中的怪物撞到；石柱不碎，撞击方眩晕掉血`,
    `牵引扫掠撞墙 / 撞石柱：Boss 与灵狐都眩晕并按各自最大生命 8% 扣血`,
    `牵引到落点后 Boss / 灵狐位置稳定，不出现到达后跳变`,
    `BOSS 石台场地不刷小怪，只剩狐白妖；石台半径缩小到 10m，石柱内移到 5m 圆周`,
    `Boss 技能 / 火球 / 近战三段音效齐全且可播放`,
    `Boss 倒下不自动对话，6m 内按 R 才开始；八句逐句可跳过，不可整段跳过`,
    `第 8 句后青火渡刀、F 灵火槽出现，按键一次熄灭；石台青点 2s 后熄`,
    `不给回应镜头：镜头拉远，主角自己走向天阶`,
    `不按 R 就一直等，玩家走开也不掉进度`,
    `调试数值可把 Boss 血量压到极低，便于看后续流程`,
    `Boss 倒下与对话全程 fall 动画钉在末帧，不循环「仰卧起坐」`,
    `对话结束后 Boss 保持躺倒，不复活、不再释放技能`,
    `第二关 BGM 使用「山门狐患·妖邪版」`,
  ],
  We = Math.PI / 180,
  Ge = `parryloop/hud`,
  Ke = 26,
  qe = 10,
  x = { x: 50, z: 0 },
  Je = 0.99,
  Ye = 2.6,
  Xe = {
    name: `parryloop/level2`,
    inject: [`world`, `assets`, `gameHost`],
    async apply(fe, d) {
      let f = fe.world,
        p = fe.assets,
        m = fe.gameHost;
      if (p === void 0) throw Error(`level2 requires the asset registry`);
      m?.setPointerLockAllowed?.(!1);
      let be = m?.port,
        h = { ...ze },
        g = 0,
        _ = 1,
        Se = 0,
        we = !1,
        Ee = 0,
        y,
        De = 0,
        Oe = [],
        b = `往上走 · 这条路你走过`,
        Ae = 0,
        je = !1,
        Me = 0,
        Ne = 0,
        Pe = 0,
        Fe = 0,
        Ie = 0,
        Le = 0,
        Re = 0,
        Xe = 0,
        Ze = 0,
        S = 0,
        Qe = 0,
        $e = 0,
        et = `free`,
        tt = `idle`,
        nt = 0,
        rt = [],
        it = 0,
        C = 0,
        at = 0,
        ot = !1,
        st = 0,
        ct = 0,
        lt = !1,
        w = !1,
        ut = !1,
        dt = 0,
        T = `none`,
        ft = 0,
        E = !1,
        D = 0,
        O = {
          road: p.create(t(76, 0.3, 7).unwrap()).unwrap(),
          groundBig: p.create(t(120, 0.2, 60).unwrap()).unwrap(),
          slab: p.create(t(1.86, 0.05, 5.2).unwrap()).unwrap(),
          edge: p.create(t(76, 0.55, 0.42).unwrap()).unwrap(),
          disk: p.create(n(1, 1, 1, 40, 1).unwrap()).unwrap(),
          box: p.create(t(1, 1, 1).unwrap()).unwrap(),
          sphere: p.create(r(0.5, 14, 10).unwrap()).unwrap(),
          ring: p.create(i(1, 0.1, 8, 36).unwrap()).unwrap(),
          ringThin: p.create(i(1, 0.012, 6, 72).unwrap()).unwrap(),
          cylinder: p.create(n(0.5, 0.5, 1, 12, 1).unwrap()).unwrap(),
          sector: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: ze.slash_arc * We,
                  resolution: 34,
                },
                0.2,
              ).unwrap(),
            )
            .unwrap(),
          sectorThin: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: ze.fox_arc * We,
                  resolution: 26,
                },
                0.16,
              ).unwrap(),
            )
            .unwrap(),
          guardSector: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: ze.guard_arc * We,
                  resolution: 48,
                },
                0.58,
              ).unwrap(),
            )
            .unwrap(),
          slash: p
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 1.45,
                  resolution: 32,
                },
                0.5,
              ).unwrap(),
            )
            .unwrap(),
          spark: p.create(t(0.1, 0.1, 0.6).unwrap()).unwrap(),
          marker: p.create(t(0.16, 0.025, 0.16).unwrap()).unwrap(),
          lane: p.create(t(1, 0.02, 0.14).unwrap()).unwrap(),
        },
        pt = (e, t, n = 0.6) =>
          p
            .create(
              l.standard({
                baseColor: [...e],
                metallic: 0.05,
                roughness: 0.68,
                ...(t ? { emissive: [...t], emissiveIntensity: n } : {}),
              }),
            )
            .unwrap(),
        k = (e, t, n) =>
          p
            .create(
              l.standard({
                baseColor: [e[0], e[1], e[2], 1],
                metallic: 0,
                roughness: 1,
                emissive: [t[0], t[1], t[2]],
                emissiveIntensity: n,
                renderState: { cullMode: `none` },
              }),
            )
            .unwrap(),
        A = {
          road: pt([0.1, 0.12, 0.14, 1]),
          groundBig: pt([0.075, 0.095, 0.085, 1]),
          slabA: pt([0.128, 0.145, 0.162, 1]),
          slabB: pt([0.108, 0.124, 0.14, 1]),
          edge: pt([0.15, 0.17, 0.18, 1]),
          arena: pt([0.105, 0.12, 0.14, 1]),
          arenaLine: pt([0.17, 0.19, 0.205, 1]),
          arenaEdge: pt([0.048, 0.056, 0.068, 1]),
          pillar: pt([0.4, 0.44, 0.46, 1]),
          pillarGlow: k([0.2, 0.55, 0.72], [0.16, 0.6, 0.85], 0.9),
          bone: pt([0.78, 0.8, 0.82, 1]),
          pelt: pt([0.86, 0.88, 0.93, 1]),
          peltDark: pt([0.3, 0.29, 0.36, 1]),
          robe: pt([0.2, 0.2, 0.24, 1]),
          robeTrim: pt([0.34, 0.22, 0.4, 1]),
          bark: pt([0.2, 0.17, 0.15, 1]),
          stele: pt([0.3, 0.32, 0.34, 1]),
          crack: k([0.06, 0.13, 0.14], [0.05, 0.18, 0.19], 0.12),
          voidGround: pt([0.03, 0.036, 0.05, 1]),
          voidFar: pt([0.012, 0.015, 0.022, 1]),
          warnRed: k([0.7, 0.1, 0.06], [1, 0.12, 0.06], 1.25),
          warnWhite: k([0.82, 0.93, 1], [0.8, 0.94, 1], 1.45),
          warnBlink: k([1, 1, 1], [1, 1, 1], 2.4),
          warnDim: k([0.3, 0.36, 0.4], [0.34, 0.4, 0.44], 0.55),
          orbHot: k([1, 0.55, 0.16], [1, 0.42, 0.1], 1.8),
          fanHot: k([1, 0.72, 0.28], [1, 0.55, 0.12], 1.6),
          guard: k([0.2, 0.55, 0.95], [0.18, 0.58, 1], 1.15),
          guardRing: k([0.18, 0.48, 0.85], [0.16, 0.52, 0.95], 0.9),
          ghost: k([0.55, 0.7, 0.95], [0.35, 0.55, 0.95], 0.5),
          preview: k([0.1, 0.6, 0.52], [0.1, 0.85, 0.7], 1),
          gold: k([0.92, 0.76, 0.32], [1, 0.72, 0.22], 1.2),
          stun: k([0.62, 0.66, 1], [0.4, 0.46, 1], 1.1),
          slashHot: k([0.06, 0.52, 1], [0.08, 0.58, 1], 1.7),
          slashCore: k([0.62, 0.94, 1], [0.58, 0.92, 1], 1.9),
          slashJade: k([0.42, 1, 0.88], [0.32, 1, 0.82], 1.9),
          slashJadeCore: k([0.78, 1, 0.94], [0.6, 1, 0.86], 2),
          spark: k([1, 0.78, 0.32], [1, 0.66, 0.16], 1.5),
          hit: k([1, 0.97, 0.9], [1, 0.95, 0.85], 1.3),
          spiritFire: k([0.42, 0.95, 0.88], [0.35, 0.98, 0.88], 1.6),
          eye: k([0.3, 1, 0.82], [0.2, 1, 0.78], 1.6),
          inscriptionStone: pt([0.112, 0.128, 0.142, 1]),
        },
        j = [],
        M = (e, t, n, r = [0, -50, 0]) => {
          let i = f.spawn(
            { component: ae, data: { value: n } },
            { component: se, data: { pos: [...r], scale: [1, 1, 1] } },
            { component: u, data: { assetHandle: e } },
            { component: ee, data: { materials: [t] } },
          );
          if (!i.ok) throw i.error;
          return j.push(i.value), i.value;
        },
        N = (e, t, n, r) => {
          f.set(e, se, { pos: [t, n, r] }).unwrap();
        },
        P = (e, t, n, r) => {
          f.set(e, se, { scale: [t, n, r] }).unwrap();
        },
        mt = (e, t) => P(e, t, t, t),
        ht = (e, t) => {
          f.set(e, ee, { materials: [t] });
        },
        gt = (e, t) => {
          f.set(e, u, { assetHandle: t }).unwrap();
        },
        _t = (e) => Math.atan2(-Math.cos(e), -Math.sin(e)),
        vt = new Set(),
        yt = (e, t) => {
          let n = a.eulerY(vt.has(e) ? t + Math.PI : t);
          f.set(e, se, {
            quat: [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1],
          }).unwrap();
        },
        F = a.fromAxisAngle(a.create(), [1, 0, 0], Math.PI / 2),
        bt = (e) => {
          let t = a.multiply(a.create(), a.eulerY(e), F);
          return [t[0] ?? 0, t[1] ?? 0, t[2] ?? 0, t[3] ?? 1];
        },
        xt = (e, t) => {
          f.set(e, se, { quat: [t[0], t[1], t[2], t[3]] }).unwrap();
        },
        St = (e, t) => Math.hypot(e.x - t.x, e.z - t.z),
        Ct = (e, t) => Math.atan2(t.z - e.z, t.x - e.x),
        I = (e) => {
          let t = e;
          for (; t > Math.PI; ) t -= Math.PI * 2;
          for (; t <= -Math.PI; ) t += Math.PI * 2;
          return t;
        },
        wt = (e, t, n) => e + Math.max(-n, Math.min(n, I(t - e))),
        Tt = !1,
        Et = (e) => {
          Tt = e;
        },
        Dt = (e) => {
          L(e), Tt && (e.x = Math.max(39.6, Math.min(56, e.x)));
        },
        L = (e) => {
          let t = Math.hypot(e.x - x.x, e.z),
            n = e.x >= 0 && e.x <= 40 && Math.abs(e.z) <= Ye,
            r = t <= h.arena_radius - 0.6,
            i = e.x >= 56 && e.x <= 68 && Math.abs(e.z) <= 2;
          if (n || r || i) {
            e.x < 0 && (e.x = 0);
            return;
          }
          if (e.x <= 40) {
            (e.x = Math.max(0, Math.min(40, e.x))),
              (e.z = Math.max(-2.6, Math.min(Ye, e.z)));
            return;
          }
          if (e.x > 56) {
            (e.z = Math.max(-2, Math.min(2, e.z))), (e.x = Math.min(68, e.x));
            return;
          }
          let a = (h.arena_radius - 0.6) / Math.max(0.001, t);
          (e.x = x.x + (e.x - x.x) * a), (e.z *= a);
        },
        R = f
          .spawn(
            { component: ae, data: { value: `固定俯视相机` } },
            { component: se, data: { pos: [0, 12, 12] } },
            {
              component: s,
              data: {
                ...ie({ fov: h.camera_fov * We, aspect: 16 / 9 }),
                tonemap: re,
                antialias: o,
                clearColor: [0.07, 0.09, 0.12, 1],
              },
            },
          )
          .unwrap();
      j.push(R),
        j.push(
          f
            .spawn(
              { component: ae, data: { value: `主光` } },
              {
                component: c,
                data: {
                  direction: [-0.46, -1, -0.42],
                  color: [0.86, 0.9, 1],
                  intensity: 1.35,
                  lightingChannels: 3,
                  shadowCasterChannels: 1,
                  castShadow: !0,
                  shadowDistance: 70,
                },
              },
            )
            .unwrap(),
        ),
        j.push(
          f
            .spawn(
              { component: ae, data: { value: `天光` } },
              {
                component: ne,
                data: {
                  color: [0.3, 0.4, 0.58],
                  groundColor: [0.06, 0.07, 0.09],
                  intensity: 0.5,
                },
              },
            )
            .unwrap(),
        );
      let z = [],
        Ot = [],
        kt = async (e) => {
          let t = await p.load(p.parseGuid(e), `scene`);
          if (t.ok) return z.push(t.value), t.value;
        },
        At = (e, t, n, r, i, a, o, s = !1) => {
          if (e === void 0) return;
          let c = p.instantiate(e, f);
          if (!c.ok) return;
          let l = c.value;
          return (
            Ot.push(l), s && vt.add(l), N(l, n, r, i), yt(l, o), mt(l, a), l
          );
        },
        [jt, B, V, Mt] = await Promise.all([
          kt(Ce.cultivator),
          kt(Ce.fox),
          kt(Ce.mountainGate),
          kt(Ce.foxBoss),
        ]),
        H = async (e, t, n) => {
          if (e === void 0) return;
          let r = f.get(e, te);
          if (!r.ok) return;
          let i = [...r.value.mapping]
            .map((e) => e)
            .filter((e) => f.get(e, ue).ok);
          if (i.length === 0) return;
          let a = [];
          for (let e of n) {
            let n = await p.load(p.parseGuid(ke(t, e)), `animation-clip`);
            if (!n.ok) {
              for (let e of a) p.release(e);
              return;
            }
            a.push(n.value);
          }
          let o = a.map((e, t) => +(t === 0)),
            s = a.map(() => 0),
            c = a.map(() => 1);
          if (
            !f.addComponent(e, {
              component: le,
              data: {
                clips: a,
                times: [...s],
                weights: [...o],
                speeds: [...c],
                looping: !0,
              },
            }).ok
          ) {
            for (let e of a) p.release(e);
            return;
          }
          if (!de(f, e, i).ok) {
            f.removeComponent(e, le);
            for (let e of a) p.release(e);
            return;
          }
          await fe.effect(async function* () {
            yield () => {
              f.removeComponent(e, le);
              for (let e of a) p.release(e);
            };
          });
          let l = ``,
            u = !1;
          return (t, r = !1) => {
            let i = n.indexOf(t);
            if (!(i < 0) && (t !== l || r !== u)) {
              for (let e = 0; e < o.length; e += 1) o[e] = +(e === i);
              if (r)
                (s[i] = Je),
                  (c[i] = 0),
                  f.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !0,
                  });
              else {
                if (u) {
                  let e = n.indexOf(l);
                  e >= 0 && ((s[e] = 0), (c[e] = 1));
                }
                (s[i] = 0),
                  (c[i] = 1),
                  f.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !1,
                  });
              }
              (l = t), (u = r);
            }
          };
        };
      const __pxEnv2 = __buildPixelEnv(2, p, f, M, O, A);
      M(O.groundBig, A.groundBig, `岭上坡地`, [30, -0.5, 0]),
        M(O.road, A.road, `上坡碎石道`, [19, -0.2, 0]);
      for (let e of [2.8000000000000003, -2.6 - 0.2])
        P(M(O.edge, A.edge, `路沿`, [5.5, 0.22, e]), 53 / 76, 1, 1);
      for (let e = -6; e < 18; e += 1)
        M(O.slab, e % 2 == 0 ? A.slabA : A.slabB, `碎石板 ${e}`, [
          e * 2 + 1,
          -0.035,
          0,
        ]);
      for (let e of Ve)
        P(
          M(O.box, A.inscriptionStone, `旧刻字石 ${e.id}`, [e.x, -0.028, e.z]),
          h.inscription_world_w,
          0.02,
          h.inscription_world_h,
        );
      P(
        M(O.disk, A.arena, `灵脉石台`, [x.x, -0.14, x.z]),
        h.arena_radius,
        0.32,
        h.arena_radius,
      ),
        O.ringThin;
      for (let e = 0; e < 4; e += 1) {
        let t = M(O.box, A.arenaLine, `天阶引路 ${e}`, [
          59.75 + e * 0.88,
          0.01 + e * 0.018,
          0,
        ]);
        P(t, 0.95, 0.16, 3.4);
      }
      let Nt = [];
      for (let e = 0; e < 6; e += 1) {
        let t = M(O.box, A.arenaLine, `天阶 ${e}`, [
          63.2 + e * 0.9,
          0.08 + e * 0.12,
          0,
        ]);
        P(t, 0.9, 0.16, 3.4), Nt.push(t);
      }
      At(V, `天阶尽头`, 68.4, 0.9, 0, 0.9, 0),
        P(
          M(O.disk, A.voidGround, `台外暗地`, [x.x, -0.34, x.z]),
          h.arena_radius + 12,
          0.2,
          h.arena_radius + 12,
        ),
        P(
          M(O.disk, A.voidFar, `台外远雾`, [x.x, -0.4, x.z]),
          h.arena_radius + 60,
          0.2,
          h.arena_radius + 60,
        );
      let Pt = 24378,
        U = () => (
          (Pt = (Pt * 1103515245 + 12345) & 2147483647), Pt / 2147483647
        ),
        Ft = (e, t, n) => {
          let r = M(O.cylinder, A.bark, `枯树 ${e.toFixed(0)}`, [
            e,
            -0.38 + 1.32 * n,
            t,
          ]);
          P(r, 0.3 * n, 2.65 * n, 0.3 * n);
          for (let r = 0; r < 3; r += 1) {
            let i = U() * Math.PI * 2,
              a = (0.75 + U() * 0.65) * n,
              o = M(O.box, A.bark, `枯枝`, [
                e + Math.cos(i) * a * 0.45,
                -0.38 + (1.62 + r * 0.36) * n,
                t + Math.sin(i) * a * 0.45,
              ]);
            P(o, a, 0.12 * n, 0.12 * n), yt(o, -i);
          }
        },
        W = (e, t, n, r) => {
          let i = M(O.box, A.stele, `断碑 ${e.toFixed(0)}`, [
            e,
            -0.38 + (r ? 0.16 : n * 0.5),
            t,
          ]);
          P(i, 0.62, r ? 0.3 : n, 0.26),
            yt(i, U() * Math.PI),
            r && P(i, 0.62, 0.3, n);
        };
      for (let e = 0; e < 26; e += 1)
        Ft(
          2 + U() * 36,
          (U() < 0.5 ? -1 : 1) * (3.25 + U() * 1.05),
          0.72 + U() * 0.38,
        );
      for (let e = 0; e < 9; e += 1)
        W(
          3 + U() * 33,
          (U() < 0.5 ? -1 : 1) * (3.25 + U() * 1.1),
          1.1 + U() * 0.9,
          U() < 0.45,
        );
      for (let e = 0; e < 16; e += 1) {
        let t = 1 + U() * 44,
          n = (U() - 0.5) * (Ye * 1.7),
          r = M(O.box, A.crack, `地缝 ${e}`, [t, 0.045, n]);
        P(r, 0.9 + U() * 1.9, 0.01, 0.07 + U() * 0.06), yt(r, U() * Math.PI);
      }
      for (let e = 0; e < 8; e += 1) {
        let t = (e / 8) * Math.PI * 2 + 0.13,
          n = h.arena_radius - 1.8,
          r = 1.4 + U() * 0.8;
        for (; r < n; ) {
          let i = Math.min(n - r, 1.2 + U() * 1.8),
            a = r + i / 2,
            o = M(O.box, A.crack, `灵脉纹 ${e}`, [
              x.x + Math.cos(t) * a,
              0.055,
              x.z + Math.sin(t) * a,
            ]);
          P(o, i, 0.01, 0.035 + U() * 0.02),
            yt(o, -t),
            (r += i + 0.9 + U() * 1.4);
        }
      }
      let It = [];
      for (let e = 0; e < h.pillar_count; e += 1) {
        let t = -Math.PI / 2 + (e / h.pillar_count) * Math.PI * 2,
          n = x.x + Math.cos(t) * h.pillar_ring_radius,
          r = x.z + Math.sin(t) * h.pillar_ring_radius,
          i = M(O.cylinder, A.pillar, `灵脉石柱 ${e}`, [n, 1.5, r]);
        P(i, 1.05, 3.2, 1.05);
        let a = M(O.box, A.arenaLine, `石柱基座 ${e}`, [n, 0.12, r]);
        P(a, 1.9, 0.22, 1.9);
        let o = M(O.ring, A.pillarGlow, `石柱灵光 ${e}`, [n, 0.6, r]);
        P(o, 1.15, 0.18, 1.15),
          It.push({
            id: `P${e}`,
            body: i,
            cap: a,
            glow: o,
            x: n,
            z: r,
            alive: !0,
          });
      }
      let G = {
          pos: { x: d?.startX ?? 1, z: 0 },
          face: 0,
          attackFace: 0,
          hp: h.player_hp,
          maxHp: h.player_hp,
          state: `idle`,
          stateT: 0,
          attackIndex: 0,
          comboQueued: !1,
          hitDone: !1,
          attackLunge: 0,
          dodgeFrom: { x: 1, z: 0 },
          dodgeTo: { x: 1, z: 0 },
          dodgeCd: 0,
          defending: !1,
          guardT: 0,
          guardFade: 0,
          guardEnter: h.guard_enter,
          pressTime: -99,
          deaths: 0,
          kills: 0,
        },
        Lt =
          At(jt, `主角 · 修士`, G.pos.x, 0, G.pos.z, 0.95, 0, !0) ??
          M(O.box, A.bone, `主角（占位）`),
        Rt = M(O.guardSector, A.guard, `全向护罩`),
        K = M(O.ring, A.guardRing, `脚下同色光环`);
      P(K, 0.62, 0.12, 0.62);
      let q = [0, 1, 2, 3, 4].map((e) => M(O.marker, A.preview, `准星 ${e}`)),
        J = Array.from({ length: Ke }, (e, t) =>
          M(O.marker, A.preview, `牵引弧 ${t}`),
        ),
        zt = Array.from({ length: qe }, (e, t) =>
          M(O.marker, A.preview, `指示线 ${t}`),
        );
      for (let e of [...J, ...zt]) P(e, 2.2, 1, 2.2);
      let Bt = M(O.box, A.ghost, `落点虚影`);
      P(Bt, 0.6, 1.8, 0.6);
      let Vt =
        At(Mt, `狐白妖 · 白狐妖`, x.x, 0, x.z, 1.35, Math.PI, !0) ??
        M(O.box, A.pelt, `狐白妖（占位）`);
      N(Vt, x.x, -50, x.z);
      let Ht = M(O.sector, A.warnRed, `近身斩预警`),
        Ut = M(O.ring, A.warnWhite, `化解窗口白环`),
        Wt = M(O.sphere, A.orbHot, `火球起手`),
        Gt = M(O.lane, A.warnRed, `火球瞄准线`),
        Kt = M(O.ring, A.gold, `阶段裂缝`),
        qt = M(O.disk, A.spiritFire, `石台 · 青色灵火光点`);
      P(qt, 0.42, 0.02, 0.42), N(qt, 0, -50, 0);
      for (let e of [Ht, Ut, Wt, Gt, Kt, qt]) N(e, 0, -50, 0);
      let Y = {
          pos: { x: x.x, z: x.z },
          face: Math.PI,
          hp: h.boss_hp,
          state: `dormant`,
          stateT: 0,
          cooldown: 0,
          judgeTime: -99,
          lockFace: 0,
          hitDone: !1,
          stunLeft: 0,
          phase: 1,
          skill: `slash`,
          orbLeft: 0,
          orbTimer: 0,
          lastSkill: `slash`,
          switchT: 0,
          kneelT: 0,
          pose: { armRaise: 0, lean: 0, crouch: 0 },
          deadT: 0,
          active: !1,
        },
        Jt = (e) => {
          let t =
              At(B, `灵狐 ${e}`, -60, 0, 0, 0.9, 0, !0) ??
              M(O.box, A.bone, `灵狐 ${e} 占位`),
            n = M(O.sectorThin, A.warnRed, `预警扇区 ${e}`),
            r = M(O.sphere, A.eye, `眼瞳 ${e}`);
          return (
            mt(r, 0.13),
            {
              id: e,
              root: t,
              sector: n,
              eye: r,
              stars: [0, 1, 2].map((t) => {
                let n = M(O.sphere, A.stun, `星环 ${e}-${t}`);
                return mt(n, 0.16), N(n, 0, -50, 0), n;
              }),
              active: !1,
              pos: { x: -60, z: 0 },
              face: 0,
              hp: h.fox_hp,
              state: `dead`,
              stateT: 0,
              windupLength: h.fox_windup,
              judgeTime: -99,
              lockFace: 0,
              cooldown: 0,
              stunLeft: 0,
              scaleY: 1,
              deathT: 0,
              corpse: !1,
            }
          );
        },
        Yt = [Jt(`L2-A`), Jt(`L2-B`)],
        Xt = () => Yt,
        Zt = !1,
        Qt = (e) => {
          (e.corpse = !1), N(e.root, e.pos.x, -50, e.pos.z);
          for (let t of [e.sector, e.eye, ...e.stars]) N(t, 0, -50, 0);
        },
        $t = (e) => {
          N(e.root, e.pos.x, 0, e.pos.z),
            yt(e.root, _t(e.face)),
            P(e.root, 0.9, 0.9 * e.scaleY, 0.9),
            N(
              e.eye,
              e.pos.x + Math.cos(e.face) * 0.35,
              0.62 * e.scaleY,
              e.pos.z + Math.sin(e.face) * 0.35,
            );
        },
        en = (e, t, n) => {
          (e.pos = { x: t, z: n }),
            (e.face = Math.PI),
            (e.hp = h.fox_hp),
            (e.active = !0),
            (e.state = `chase`),
            (e.stateT = 0),
            (e.stunLeft = 0),
            (e.scaleY = 1),
            (e.cooldown = 0.8),
            (e.deathT = 0),
            (e.corpse = !1),
            $t(e);
        },
        tn = Array.from({ length: 56 }, (e, t) => ({
          root: M(O.sphere, A.spiritFire, `特效 ${t}`),
          active: !1,
          t: 0,
          duration: 0.5,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 0.3,
        })),
        nn = () => tn.find((e) => !e.active) ?? tn[0],
        rn = (e, t, n, r, i, a, o, s = 2) => {
          for (let c = 0; c < t; c += 1) {
            let t = nn();
            (t.active = !0),
              (t.t = 0),
              (t.duration = a * (0.7 + Math.random() * 0.6)),
              (t.x = e.x),
              (t.y = 0.6 + Math.random() * 0.6),
              (t.z = e.z);
            let c = Math.random() * Math.PI * 2;
            (t.vx = Math.cos(c) * i * (0.4 + Math.random())),
              (t.vz = Math.sin(c) * i * (0.4 + Math.random())),
              (t.vy = s * (0.5 + Math.random())),
              (t.size = o * (0.6 + Math.random() * 0.8)),
              gt(t.root, r),
              ht(t.root, n),
              N(t.root, t.x, t.y, t.z),
              mt(t.root, t.size);
          }
        },
        an = (e) => {
          for (let t of tn)
            t.active &&
              ((t.t += e),
              t.t >= t.duration
                ? ((t.active = !1), N(t.root, 0, -50, 0))
                : ((t.x += t.vx * e),
                  (t.y += t.vy * e),
                  (t.z += t.vz * e),
                  (t.vy -= 5.5 * e),
                  N(t.root, t.x, Math.max(0.05, t.y), t.z),
                  mt(t.root, t.size * (1 - t.t / t.duration) + 0.03)));
        },
        on = Array.from({ length: 6 }, () => ({
          root: M(O.slash, A.slashHot, `刀光`),
          active: !1,
          t: 0,
          duration: 0.24,
          base: 1.8,
        })),
        sn = (e, t, n, r) => {
          let i = on.find((e) => !e.active) ?? on[0];
          (i.active = !0),
            (i.t = 0),
            (i.duration = r ? 0.32 : 0.22),
            (i.base = n * (r ? 1.15 : 0.95)),
            ht(
              i.root,
              E
                ? r
                  ? A.slashJadeCore
                  : A.slashJade
                : r
                  ? A.slashCore
                  : A.slashHot,
            ),
            N(i.root, e.x, r ? 0.66 : 0.8, e.z),
            xt(i.root, bt(_t(t))),
            mt(i.root, i.base);
        },
        cn = (e) => {
          for (let t of on) {
            if (!t.active) continue;
            if (((t.t += e), t.t >= t.duration)) {
              (t.active = !1), N(t.root, 0, -50, 0);
              continue;
            }
            let n = 1 - t.t / t.duration;
            mt(t.root, t.base * (0.35 + 0.65 * n));
          }
        },
        ln = Array.from({ length: 44 }, (e, t) => ({
          active: !1,
          kind: `orb`,
          x: 0,
          z: 0,
          dir: 0,
          speed: 0,
          damage: 0,
          radius: 0.6,
          life: 0,
          y: 1.1,
          root: M(O.sphere, A.orbHot, `投射物 ${t}`),
          track: 0,
        }));
      for (let e of ln) N(e.root, 0, -50, 0);
      let un = () => ln.find((e) => !e.active) ?? ln[0],
        dn = (e, t, n, r, i, a) => {
          let o = un();
          (o.active = !0),
            (o.kind = `orb`),
            (o.x = e.x),
            (o.z = e.z),
            (o.dir = t),
            (o.speed = n),
            (o.damage = r),
            (o.radius = i),
            (o.track = a),
            (o.life = 3.2),
            (o.y = 1.15),
            gt(o.root, O.sphere),
            ht(o.root, A.orbHot),
            N(o.root, o.x, o.y, o.z),
            mt(o.root, i * 1.6);
        },
        fn = { x: 4, z: 0 },
        X = !1,
        pn = { x: 900, y: 360 },
        mn = { x: 1, z: 0 },
        hn = 1280,
        gn = 720,
        _n = 16 / 9,
        vn = () => {
          let e = hn / Math.max(1, gn);
          Math.abs(e - _n) <= 1e-4 ||
            ((_n = e),
            f
              .set(R, s, {
                ...ie({ fov: h.camera_fov * We, aspect: _n }),
                tonemap: re,
                antialias: o,
                clearColor: [0.07, 0.09, 0.12, 1],
              })
              .unwrap());
        },
        yn = { focus: { x: G.pos.x, z: 0 }, pos: [0, 12, 12] },
        bn = () => h.camera_angle * We,
        Z = () => h.camera_height / Math.sin(bn()),
        xn = () => {
          if (!X) return;
          let e = bn(),
            t = Math.tan((h.camera_fov * We) / 2),
            n = (pn.x / Math.max(1, hn)) * 2 - 1,
            r = 1 - (pn.y / Math.max(1, gn)) * 2,
            i = yn.pos,
            a = 0.06 - i[1],
            o = Math.sin(e),
            s = Math.cos(e),
            c = o - r * t * s;
          if (Math.abs(c) < 1e-4) return;
          let l = (a * (s + r * t * o)) / c,
            u = -a * o - l * s;
          if (u <= 0.01 || u > 400) return;
          let ee = n * t * _n * u;
          fn = { x: i[0] + ee, z: i[2] + l };
        },
        Sn = (e) => {
          let t = bn(),
            n = Math.tan((h.camera_fov * We) / 2),
            r = yn.pos,
            i = e.x - r[0],
            a = 0.06 - r[1],
            o = e.z - r[2],
            s = i,
            c = a * Math.cos(t) - o * Math.sin(t),
            l = -a * Math.sin(t) - o * Math.cos(t);
          if (l <= 0.01) return { x: -999, y: -999, depth: 999 };
          let u = s / (l * n * _n),
            ee = c / (l * n);
          return { x: (u + 1) * 0.5 * hn, y: (1 - ee) * 0.5 * gn, depth: l };
        },
        Q = () => {
          let e = fn.x - G.pos.x,
            t = fn.z - G.pos.z,
            n = Math.hypot(e, t),
            r = (h.cursor_deadzone / Math.max(1, hn)) * 24;
          return (
            !X || n < Math.max(0.25, r) || (mn = { x: e / n, z: t / n }), mn
          );
        },
        Cn = () => {
          let e = Q();
          (G.face = Math.atan2(e.z, e.x)), yt(Lt, _t(G.face));
        },
        wn = () => Yt.filter((e) => e.active && e.state !== `dead`).length,
        Tn = (e) => {
          for (let t = 0; t < Be.length; t += 1) if (e < Be[t].end) return t;
          return Be.length - 1;
        },
        En = !1,
        Dn = !1,
        On = (e = !0) => {
          (Y.pos = { x: x.x, z: x.z }),
            (Y.face = Math.PI),
            (Y.state = `dormant`),
            (Y.stateT = 0),
            (Y.cooldown = 1.2),
            (Y.hitDone = !1),
            (Y.stunLeft = 0),
            (Y.phase = 1),
            (Y.orbLeft = 0),
            (Y.switchT = 0),
            (Y.deadT = 0),
            (Y.pose = { armRaise: 0, lean: 0, crouch: 0 }),
            (Y.active = !1),
            (Dn = !1),
            e && (Y.hp = h.boss_hp);
          for (let e of ln) (e.active = !1), N(e.root, 0, -50, 0);
          Et(!1), er(0);
        },
        kn = () => {
          let e = Be[Ae]?.start ?? 0;
          (G.deaths += 1),
            (G.maxHp = h.player_hp + G.deaths * h.death_hp_bonus),
            (G.hp = G.maxHp),
            (G.pos = { x: Math.max(1, e + 1), z: 0 }),
            (G.state = `idle`),
            (G.stateT = 0),
            (G.defending = !1),
            (Oe = [
              `死亡 ${G.deaths} 次：上限 +10 → ${G.maxHp}，在 ${Be[Ae]?.id ?? `?`} 段起点复活`,
              ...Oe,
            ].slice(0, 5));
          for (let e of Xt()) (e.active = !1), (e.state = `dead`), Qt(e);
          (En = Zt),
            On(!0),
            (we = !1),
            (y = void 0),
            (Ee = 0),
            (b = `在本段起点复活 · 血量上限 ${G.maxHp} · 敌人已重置`);
        },
        An = (e) => {
          (Ae = Tn(G.pos.x)),
            !En &&
              G.pos.x >= 21 &&
              ((En = !0),
              en(Yt[0], 26, -1.2),
              en(Yt[1], 33, 1.3),
              (b = `两只灵狐 · 它们一起上`)),
            En && wn() === 0 && (Zt = !0),
            !Dn &&
              G.pos.x >= 40 &&
              ((Dn = !0),
              (Y.active = !0),
              (Y.state = `idle`),
              (Y.cooldown = 1.6),
              Et(!0),
              (b = `狐白妖 · 出入口已封 · 先看它抬手`)),
            Me > 0 &&
              ((Me -= e),
              Me <= 0 &&
                !je &&
                ((je = !0), (b = `第三关：天庭·神`), d?.onCleared?.())),
            !je && Me <= 0 && G.pos.x >= 65.4 && ((Me = 2), (b = `走上天阶`)),
            En && wn() === 0 && !Dn && (b = `狐群散了 · 继续往上`);
        },
        jn = 0,
        Mn = (e) => {
          if (lt && !(jn >= 6)) {
            jn = Math.min(6, jn + e * 3.2);
            for (let e = 0; e < Nt.length; e += 1)
              ht(Nt[e], jn >= e + 1 ? A.gold : A.arenaLine);
          }
        },
        Nn = (e) => {
          if ((D > 0 && ((D -= e), D <= 0 && N(qt, 0, -50, 0)), T !== `none`)) {
            if (((ft += e), T === `handfire`)) {
              E = !0;
              let e = Math.min(1, ft / 1.6),
                t = {
                  x: Y.pos.x + (G.pos.x - Y.pos.x) * e,
                  z: Y.pos.z + (G.pos.z - Y.pos.z) * e,
                };
              rn(t, 2, A.spiritFire, O.sphere, 0.9, 0.5, 0.22, 1.2),
                ft >= 1.6 &&
                  ((T = `dissolve`),
                  (ft = 0),
                  (Y.state = `dead`),
                  er(0),
                  rn(Y.pos, 36, A.spiritFire, O.sphere, 3.6, 1.6, 0.34, 3.2),
                  N(qt, Y.pos.x, 0.075, Y.pos.z),
                  (D = 2),
                  (b = `它散成灵火 · 石台上留了一点青光`));
            } else
              T === `dissolve`
                ? ft >= 1.2 &&
                  ((T = `walk`), (ft = 0), (b = `刀是青的 · 路往上`))
                : T === `walk` &&
                  ((G.pos.x = Math.min(
                    63,
                    G.pos.x + h.player_move_speed * 0.85 * e,
                  )),
                  (G.pos.z += (0 - G.pos.z) * Math.min(1, e * 4)),
                  (G.face = 0),
                  (G.attackFace = 0),
                  N(Lt, G.pos.x, 0, G.pos.z),
                  yt(Lt, _t(G.face)),
                  (tt = `walk`),
                  G.pos.x >= 62.9 &&
                    ((T = `none`), (Me = 2), (b = `走上天阶`)));
          }
        },
        Pn = () => {
          (we = !1), (Ee = 0), (y = void 0);
          for (let e of [...J, ...zt]) N(e, 0, -50, 0);
          N(Bt, 0, -50, 0),
            Y.state === `pull` && ((Y.state = `idle`), (Y.cooldown = 0.8));
          for (let e of Xt()) e.state === `pull` && (e.state = `idle`);
        },
        Fn = (e) =>
          e.kind === `boss`
            ? Y.active && Y.state !== `dead` && Y.state !== `kneel`
              ? Y.pos
              : void 0
            : Xt().find((t) => t.id === e.id && t.active && t.state !== `dead`)
                ?.pos,
        In = (e = { kind: `boss` }) => {
          let t = Fn(e);
          if (t === void 0) return !1;
          let n = St(G.pos, t);
          if (n < h.pull_min_radius) return !1;
          (we = !0),
            (Ee = h.time_stop_max),
            (Ne += 1),
            ($e = 1),
            N(Ht, 0, -50, 0),
            N(Ut, 0, -50, 0);
          for (let e of Xt()) N(e.sector, 0, -50, 0);
          if ((N(Rt, 0, -50, 0), N(K, 0, -50, 0), e.kind === `boss`))
            (Y.state = `pull`), (Y.stateT = 0), (Y.hitDone = !0);
          else {
            let t = Xt().find((t) => t.id === e.id);
            if (t === void 0) return !1;
            (t.state = `pull`), (t.stateT = 0);
          }
          let r = Ct(G.pos, t);
          return (
            (y = {
              radius: n,
              angle: r,
              targetAngle: r,
              rotating: !1,
              armLeft: h.pull_arm_delay,
              target: e,
            }),
            (b = `化解成功 · 时停 · 选好落点，再按 E 确认牵引`),
            rn(G.pos, 12, A.hit, O.sphere, 3.2, 0.45, 0.34, 1.4),
            (Se = 0.06),
            !0
          );
        },
        Ln = (e) => {
          for (let t of Xt()) {
            if (!t.active || t.state !== `windup`) continue;
            let n = t.judgeTime - e;
            if (!(n < 0 || n > h.parry_window))
              return In({ kind: `fox`, id: t.id });
          }
          if (Y.active && Y.state === `slash_windup` && !Y.hitDone) {
            let t = Y.judgeTime - e;
            if (t >= 0 && t <= h.slash_parry_window)
              return In({ kind: `boss` });
          }
          return !1;
        },
        Rn = () => {
          y === void 0 ||
            y.rotating ||
            y.armLeft > 0 ||
            ((y.targetAngle = Ct({ x: 0, z: 0 }, Q())),
            (y.rotating = !0),
            (Pe += 1),
            (Ee = h.time_stop_max),
            (b = `牵引中 · 松手就摔在落点`));
        },
        zn = (e, t) =>
          !Y.active || Y.state === `dead` || Y.state === `kneel`
            ? !1
            : (Y.state,
              (Y.hp = Math.max(0, Y.hp - e)),
              rn(Y.pos, 4, A.hit, O.sphere, 2.2, 0.24, 0.32, 1.4),
              Y.hp <= 0
                ? ((Y.state = `kneel`),
                  (Y.kneelT = 0),
                  (G.kills += 1),
                  (b = `狐白妖跪坐下去 · 走近，按 R`),
                  N(Ht, 0, -50, 0),
                  N(Ut, 0, -50, 0))
                : Y.phase === 1 &&
                  Y.hp <= h.boss_hp * h.boss_phase2_hp_ratio &&
                  ((Y.phase = 2),
                  (Y.state = `switch`),
                  (Y.switchT = h.boss_switch_time),
                  (b = `它在往下跪 · 石台裂了`)),
              !0),
        Bn = (e) => {
          if (!we || y === void 0) return;
          let t = y,
            n = t.target.kind === `fox` ? t.target.id : void 0,
            r =
              n === void 0
                ? void 0
                : Xt().find(
                    (e) => e.id === n && e.active && e.state !== `dead`,
                  ),
            i = Fn(t.target);
          if (i === void 0 || (r === void 0 && t.target.kind === `fox`)) {
            Pn();
            return;
          }
          let a = t.target.kind === `boss` ? `狐白妖` : `灵狐`,
            o = (e) => {
              (i.x = e.x), (i.z = e.z), L(i), r !== void 0 && $t(r);
            },
            s = (e) => {
              (Fe += 1),
                (Se = h.hitstop_heavy),
                rn(i, 20, A.hit, O.sphere, 3.4, 0.5, 0.6, 3.2),
                rn(i, 10, A.spark, O.spark, 6, 0.45, 0.7, 2.6);
              let n = 0,
                o = ``;
              t.target.kind === `boss`
                ? ((n = h.boss_hp * h.pull_impact_damage_ratio),
                  (Y.hp = Math.max(0, Y.hp - n)),
                  (Y.state = `stunned`),
                  (Y.stunLeft = h.pull_impact_stun),
                  Y.hp <= 0 &&
                    ((Y.state = `kneel`),
                    (Y.kneelT = 0),
                    (G.kills += 1),
                    N(Ht, 0, -50, 0),
                    N(Ut, 0, -50, 0),
                    (o = ` · 狐白妖跪下 · 走近按 R`)))
                : r !== void 0 &&
                  ((n = h.fox_hp * h.pull_impact_damage_ratio),
                  Un(r, n, { x: 0, z: 0 }),
                  r.state === `dead`
                    ? (o = ` · 灵狐倒下`)
                    : ((r.state = `stunned`),
                      (r.stunLeft = h.pull_impact_stun),
                      $t(r))),
                Pn(),
                (b = `撞${e === `wall` ? `墙` : `上石柱`} · ${a} 眩晕 ${h.pull_impact_stun}s，掉 ${Math.round(n)} 血${o}`);
            },
            c = () => {
              (Se = h.hitstop_light),
                t.target.kind === `boss`
                  ? ((Y.state = `stunned`), (Y.stunLeft = h.tether_fail_stun))
                  : r !== void 0 &&
                    r.state !== `dead` &&
                    ((r.state = `stunned`),
                    (r.stunLeft = h.tether_fail_stun),
                    $t(r)),
                Pn(),
                (b = `牵引落地 · 位置稳定 · 趁硬直打它`);
            };
          if (!t.rotating)
            (t.armLeft = Math.max(0, t.armLeft - e)),
              (t.targetAngle = Ct({ x: 0, z: 0 }, Q()));
          else {
            if (((Ee -= e), Ee <= 0)) {
              Pn(), (b = `时停超时 · 它恢复行动`);
              return;
            }
            let n = h.pull_angular_speed * We * e,
              r = t.angle,
              a = ve(r, t.targetAngle, n),
              l;
            for (let e of ye(r, a, 0.06)) {
              let n = _e(G.pos, t.radius, e);
              for (let t of It)
                if (t.alive && Math.hypot(n.x - t.x, n.z - t.z) < 1.8) {
                  l = { angle: e, source: `pillar` };
                  break;
                }
              if (l !== void 0) break;
              let r = { x: n.x, z: n.z };
              if ((L(r), Math.hypot(r.x - n.x, r.z - n.z) > 0.08)) {
                l = { angle: e, source: `wall` };
                break;
              }
            }
            if (l !== void 0) {
              (t.angle = l.angle), o(_e(G.pos, t.radius, t.angle)), s(l.source);
              return;
            }
            if (
              ((t.angle = a),
              o(_e(G.pos, t.radius, t.angle)),
              t.target.kind === `boss` && er(e),
              rn(i, 1, A.ghost, O.sphere, 0.6, 0.22, 0.2, 0.4),
              Math.abs(I(t.targetAngle - t.angle)) < 0.001)
            ) {
              c();
              return;
            }
          }
          let l = Ct(G.pos, i),
            u = t.rotating ? t.targetAngle : l + ge(l, Ct({ x: 0, z: 0 }, Q()));
          for (let e = 0; e < J.length; e += 1) {
            let n = e / (J.length - 1),
              r = t.rotating ? t.angle + (u - t.angle) * n : l + (u - l) * n,
              i = _e(G.pos, t.radius, r);
            N(J[e], i.x, 0.045, i.z);
          }
          for (let e = 0; e < zt.length; e += 1) {
            let t = (e + 1) / (zt.length + 1);
            N(
              zt[e],
              G.pos.x + (fn.x - G.pos.x) * t,
              0.045,
              G.pos.z + (fn.z - G.pos.z) * t,
            );
          }
          let ee = _e(G.pos, t.radius, u);
          N(Bt, ee.x, 1, ee.z);
        },
        Vn = (e, t, n) => {
          let r = n ? t * (1 - h.guard_reduce) : t;
          (G.hp = Math.max(0, G.hp - r)),
            rn(G.pos, 4, A.warnRed, O.sphere, 2.2, 0.3, 0.3, 1.6),
            n
              ? ((Xe += 1), (b = `全向格挡 · 减伤，掉 ${Math.round(r)} 点`))
              : ((Re += 1),
                (G.state = `hit`),
                (G.stateT = 0),
                (b = `受击 · 掉 ${Math.round(r)} 点`),
                (tt = `hit`)),
            G.hp <= 0 && kn();
        },
        Hn = (e) =>
          G.defending &&
          G.guardT >= G.guardEnter &&
          (h.guard_arc >= 360 ||
            Math.abs(I(Ct(G.pos, e) - G.face)) <= (h.guard_arc * We) / 2),
        Un = (e, t, n) =>
          !e.active || e.state === `dead`
            ? !1
            : ((e.hp -= t),
              (e.pos.x += n.x),
              (e.pos.z += n.z),
              L(e.pos),
              $t(e),
              rn(e.pos, 3, A.hit, O.sphere, 2, 0.22, 0.3, 1.2),
              e.hp <= 0 &&
                ((e.active = !1),
                (e.state = `dead`),
                (e.deathT = 0),
                (e.corpse = !0),
                N(e.sector, 0, -50, 0),
                N(e.eye, 0, -50, 0),
                rn(e.pos, 14, A.spiritFire, O.sphere, 1.6, 1.1, 0.28, 2.6),
                (G.kills += 1),
                N(e.root, e.pos.x, -0.1, e.pos.z),
                P(e.root, 1, 0.35, 1),
                yt(e.root, _t(e.face) + 1.1)),
              !0),
        Wn = (e) => {
          (G.state = `attack`),
            (G.stateT = 0),
            (G.attackIndex = e),
            (G.comboQueued = !1),
            (G.hitDone = !1),
            (G.attackLunge = 0),
            Cn(),
            (G.attackFace = G.face),
            (tt = `attack`);
        },
        Gn = () => {
          if (it > 0)
            return (
              (b = `防御锁定中 · 按 E 没有反应`), ($e = Math.max($e, 0.35)), 0
            );
          if (C > 0) return h.guard_enter;
          for (; rt.length > 0 && g - rt[0] > h.guard_spam_window; ) rt.shift();
          let e = rt.length;
          return (
            rt.push(g), (at = e + 1), h.guard_enter + e * h.guard_warmup_step
          );
        },
        Kn = () => {
          at >= h.guard_spam_max
            ? ((it = h.guard_lock_time),
              (qn = h.guard_lock_recover),
              (rt.length = 0),
              (at = 0),
              (b = `连点太多 · 防御锁死 1.5s`),
              rn(G.pos, 8, A.guardRing, O.sphere, 2.2, 0.32, 0.26, 1.2))
            : rt.length > 0 &&
              g - rt[rt.length - 1] > h.guard_spam_window &&
              ((rt.length = 0), (at = 0));
        },
        qn = 0,
        Jn = (e, t) => {
          (G.dodgeCd = Math.max(0, G.dodgeCd - e)),
            (it = Math.max(0, it - e)),
            (C = Math.max(0, C - e)),
            it <= 0 &&
              qn > 0 &&
              ((qn = Math.max(0, qn - e)),
              qn <= 0 && (C = h.guard_lock_recover));
          let n =
              we ||
              ot ||
              T !== `none` ||
              je ||
              Me > 0 ||
              G.state === `dead` ||
              Y.state === `switch`,
            r =
              t.keyboard.downCode(`KeyE`) ||
              t.keyboard.down(`e`) ||
              t.keyboard.down(`E`),
            i =
              t.keyboard.justPressedCode(`KeyE`) ||
              t.keyboard.justPressed(`e`) ||
              t.keyboard.justPressed(`E`),
            a = t.mouse.justPressed(0),
            o = t.keyboard.justPressedCode(`KeyR`),
            s = t.keyboard.justPressedCode(`KeyF`),
            c = t.keyboard.justPressedCode(`Space`);
          i && (G.pressTime = g);
          let l = Y.state === `kneel` || Y.state === `dead`,
            u = l && St(G.pos, Y.pos) <= h.dialog_range;
          if (
            (!ot &&
              !lt &&
              l &&
              u &&
              o &&
              !je &&
              ((ot = !0), (st = 0), (ct = 0), (b = `它开口了 · 左键推进`)),
            ot)
          ) {
            let t = He[st]?.text ?? ``;
            ct = Math.min(t.length, ct + e * h.dialogue_type_speed);
            let n = ct >= t.length;
            (a || c) &&
              (n
                ? ((st += 1),
                  (ct = 0),
                  st >= He.length &&
                    ((ot = !1),
                    (lt = !0),
                    (w = !0),
                    (dt = 1.6),
                    (T = `handfire`),
                    (ft = 0),
                    Et(!1),
                    (b = `青火渡刀 · 刀光从冷白染成青白`)))
                : (ct = t.length)),
              (G.defending = !1),
              N(Rt, 0, -50, 0),
              N(K, 0, -50, 0);
            return;
          }
          if (
            (s && !w && (b = `手里什么都没有`),
            s &&
              w &&
              !ut &&
              ((ut = !0), (dt = 0), (b = `灵火 · 第三关才能烧出去`)),
            n)
          ) {
            (G.defending = !1),
              (G.guardFade = 0),
              N(Rt, 0, -50, 0),
              N(K, 0, -50, 0),
              we && i && Rn();
            return;
          }
          if (i && G.state !== `attack` && G.state !== `dodge` && Ln(g)) {
            (rt.length = 0), (at = 0), (C = 0.3);
            return;
          }
          let ee = G.state === `idle` || G.state === `hit`,
            te = G.defending;
          i && ee && (G.guardEnter = Gn()),
            (G.defending = r && ee && it <= 0),
            G.defending
              ? ((G.guardT += e), (tt = `block`))
              : ((G.guardT = 0), te && Kn()),
            (G.guardFade = G.defending ? 0.2 : Math.max(0, G.guardFade - e));
          let ne =
              Number(
                t.keyboard.downCode(`KeyD`) ||
                  t.keyboard.downCode(`ArrowRight`),
              ) -
              Number(
                t.keyboard.downCode(`KeyA`) || t.keyboard.downCode(`ArrowLeft`),
              ),
            re =
              Number(
                t.keyboard.downCode(`KeyS`) || t.keyboard.downCode(`ArrowDown`),
              ) -
              Number(
                t.keyboard.downCode(`KeyW`) || t.keyboard.downCode(`ArrowUp`),
              );
          if (et === `follow` && G.state === `idle` && !G.defending) {
            let t = Q();
            G.face = wt(
              G.face,
              Math.atan2(t.z, t.x),
              h.player_turn_speed * We * e,
            );
          } else if (G.defending) {
            let t = Q();
            G.face = wt(
              G.face,
              Math.atan2(t.z, t.x),
              h.guard_turn_speed * We * e,
            );
          }
          if (
            (yt(Lt, _t(G.face)),
            c && G.state === `idle` && G.dodgeCd <= 0 && !G.defending)
          ) {
            let e = Math.hypot(ne, re),
              t = e > 0 ? ne / e : Math.cos(G.face),
              n = e > 0 ? re / e : Math.sin(G.face);
            (G.dodgeFrom = { ...G.pos }),
              (G.dodgeTo = {
                x: G.pos.x + t * h.dodge_distance,
                z: G.pos.z + n * h.dodge_distance,
              }),
              Dt(G.dodgeTo),
              (G.state = `dodge`),
              (G.stateT = 0),
              (G.dodgeCd = h.dodge_cd),
              rn(G.pos, 6, A.arenaLine, O.sphere, 1.4, 0.3, 0.2, 0.8);
          }
          if (a && !G.defending) {
            if (G.state === `idle`) Wn(0);
            else if (G.state === `attack`) {
              let e =
                h.attack_windup[G.attackIndex] +
                h.attack_judge[G.attackIndex] +
                h.attack_recover[G.attackIndex];
              G.stateT >= e - h.combo_window &&
                G.attackIndex < 2 &&
                (G.comboQueued = !0);
            }
          }
          if (G.state === `attack`) {
            let t = G.attackIndex,
              n = h.attack_windup[t],
              r = n + h.attack_judge[t] + h.attack_recover[t];
            G.stateT += e;
            let i = Math.min(1, G.stateT / Math.max(0.001, n)),
              a = h.attack_lunge[t] * i - G.attackLunge;
            if (
              ((G.attackLunge = h.attack_lunge[t] * i),
              (G.pos.x += Math.cos(G.attackFace) * a),
              (G.pos.z += Math.sin(G.attackFace) * a),
              Dt(G.pos),
              G.stateT >= n && !G.hitDone)
            ) {
              G.hitDone = !0;
              let e = G.attackFace;
              (Ie += 1), (Qe += 1), sn(G.pos, e, h.attack_range[t], t === 2);
              for (let n of Xt())
                n.active &&
                  n.state !== `dead` &&
                  (St(G.pos, n.pos) > h.attack_range[t] + 0.45 ||
                    Math.abs(I(Ct(G.pos, n.pos) - e)) >
                      (h.attack_arc[t] * We) / 2 ||
                    (Un(n, h.attack_damage[t], {
                      x: Math.cos(e) * 0.34,
                      z: Math.sin(e) * 0.34,
                    }) &&
                      ((Le += 1),
                      (Se = t === 2 ? h.hitstop_heavy : h.hitstop_light))));
              Y.active &&
                Y.state !== `dead` &&
                Y.state !== `kneel` &&
                St(G.pos, Y.pos) <= h.attack_range[t] + 1.4 &&
                Math.abs(I(Ct(G.pos, Y.pos) - e)) <=
                  (h.attack_arc[t] * We) / 2 &&
                zn(h.attack_damage[t], G.pos) &&
                ((Le += 1), (Se = t === 2 ? h.hitstop_heavy : h.hitstop_light));
            }
            G.stateT >= r &&
              (G.comboQueued && G.attackIndex < 2
                ? Wn(G.attackIndex + 1)
                : ((G.state = `idle`), (G.stateT = 0), (G.attackIndex = 0)));
          } else if (G.state === `dodge`) {
            G.stateT += e;
            let t = Math.min(1, G.stateT / h.dodge_duration),
              n = 1 - (1 - t) * (1 - t);
            (G.pos.x = G.dodgeFrom.x + (G.dodgeTo.x - G.dodgeFrom.x) * n),
              (G.pos.z = G.dodgeFrom.z + (G.dodgeTo.z - G.dodgeFrom.z) * n),
              t >= 1 && ((G.state = `idle`), (G.stateT = 0));
          } else if (G.state === `hit`)
            (G.stateT += e),
              G.stateT >= 0.3 && ((G.state = `idle`), (G.stateT = 0));
          else {
            let t = Math.hypot(ne, re);
            if (t > 0) {
              let n =
                h.player_move_speed * (G.defending ? h.guard_move_ratio : 1);
              (G.pos.x += (ne / t) * n * e),
                (G.pos.z += (re / t) * n * e),
                Dt(G.pos),
                (tt = `walk`),
                et === `free` &&
                  !G.defending &&
                  ((G.face = wt(G.face, Math.atan2(re, ne), 220 * We * e)),
                  yt(Lt, _t(G.face)));
            } else tt === `walk` && (tt = `idle`);
          }
          N(Lt, G.pos.x, 0, G.pos.z);
          let ie = G.defending && G.guardT >= G.guardEnter,
            ae = G.defending && !ie;
          if (G.defending || G.guardFade > 0) {
            let e = 0.92 + 0.08 * Math.sin(g * Math.PI * 2),
              t = G.defending ? 1 : G.guardFade / 0.2,
              n = ae ? 0.66 : 1,
              r = 1.25 * e * (0.6 + 0.4 * t) * n;
            ht(Rt, ae ? A.ghost : A.guard),
              N(Rt, G.pos.x, 0.35, G.pos.z),
              xt(Rt, bt(_t(G.face))),
              P(Rt, r, r, r),
              N(K, G.pos.x, 0.05, G.pos.z);
            let i = 0.62 * (0.7 + 0.3 * t);
            P(K, i, 0.12, i);
          } else N(Rt, 0, -50, 0), N(K, 0, -50, 0);
        },
        Yn = (e) => {
          if (e.state !== `windup`) {
            N(e.sector, 0, -50, 0);
            return;
          }
          let t = e.judgeTime - g;
          if (t > h.telegraph_time) {
            N(e.sector, 0, -50, 0);
            return;
          }
          let n = Math.max(
              0,
              Math.min(1, (h.telegraph_time - t) / h.telegraph_time),
            ),
            r =
              t <= h.parry_window ||
              (n >= h.telegraph_flash_at && Math.sin(g * Math.PI * 2 * 4) > 0);
          N(e.sector, e.pos.x, 0.055, e.pos.z),
            xt(e.sector, bt(_t(e.lockFace))),
            P(e.sector, h.fox_range, h.fox_range, h.fox_range),
            ht(e.sector, r ? A.warnWhite : A.warnRed),
            (e.scaleY = 0.82 - 0.08 * n);
        },
        Xn = (e) => {
          if (!we)
            for (let t of Xt()) {
              if (!t.active || t.state === `dead`) continue;
              if (t.state === `stunned`) {
                t.stunLeft -= e;
                for (let e = 0; e < t.stars.length; e += 1) {
                  let n = g * 3.2 + (e / t.stars.length) * Math.PI * 2;
                  N(
                    t.stars[e],
                    t.pos.x + Math.cos(n) * 0.45,
                    1.25,
                    t.pos.z + Math.sin(n) * 0.45,
                  );
                }
                if (t.stunLeft <= 0) {
                  (t.state = `idle`), (t.stateT = 0), (t.cooldown = 1.4);
                  for (let e of t.stars) N(e, 0, -50, 0);
                }
                $t(t);
                continue;
              }
              (t.stateT += e), (t.cooldown = Math.max(0, t.cooldown - e));
              let n = St(t.pos, G.pos),
                r = Ct(t.pos, G.pos);
              if (t.state === `windup`) {
                if (
                  ((t.lockFace = wt(
                    t.lockFace,
                    r,
                    h.telegraph_track_limit * We * e,
                  )),
                  (t.face = t.lockFace),
                  Yn(t),
                  g >= t.judgeTime)
                ) {
                  (t.state = `active`), (t.stateT = 0), (t.scaleY = 1);
                  let e = t.judgeTime - G.pressTime;
                  !(e >= 0 && e <= h.parry_window) &&
                    n < h.fox_range + 0.6 &&
                    Math.abs(I(Ct(t.pos, G.pos) - t.face)) <
                      (h.fox_arc * We) / 2 &&
                    Vn(t.pos, h.fox_damage, Hn(t.pos));
                }
                $t(t);
                continue;
              }
              if (t.state === `active`) {
                t.stateT >= h.fox_judge &&
                  ((t.state = `recover`), (t.stateT = 0)),
                  $t(t);
                continue;
              }
              if (t.state === `recover`) {
                t.stateT >= h.fox_recover &&
                  ((t.state = `idle`), (t.stateT = 0), (t.cooldown = 1.6)),
                  $t(t);
                continue;
              }
              t.face = wt(t.face, r, 420 * We * e);
              let i = 1.9;
              if (n > i) {
                let a = Math.min(h.fox_speed * e, n - i);
                (t.pos.x += Math.cos(r) * a),
                  (t.pos.z += Math.sin(r) * a),
                  L(t.pos);
              }
              t.cooldown <= 0 &&
                n < h.fox_range + 0.9 &&
                ((t.state = `windup`),
                (t.stateT = 0),
                (t.windupLength = h.fox_windup),
                (t.judgeTime = g + h.fox_windup),
                (t.lockFace = t.face)),
                Yn(t),
                $t(t);
            }
        },
        Zn = await H(Mt === void 0 ? void 0 : Vt, xe.foxBoss, [
          Te.idle,
          Te.walk,
          Te.attack,
          Te.block,
          Te.hit,
          Te.fall,
        ]),
        Qn = Te.idle,
        $n = !1;
      function er(e) {
        let t = Y.state === `kneel` || Y.state === `dead`;
        if (!Y.active || Y.state === `dormant`) {
          (Qn = Te.idle),
            ($n = !1),
            Zn?.(Te.idle, !1),
            N(Vt, Y.pos.x, -50, Y.pos.z);
          return;
        }
        let n =
          Y.state === `dead`
            ? 0.55
            : Y.state === `kneel`
              ? Math.min(0.55, 0.18 + Y.kneelT * 0.3)
              : Y.pose.crouch * 0.3;
        N(Vt, Y.pos.x, -n, Y.pos.z), yt(Vt, _t(Y.face));
        let r = 1.35 * (1 - n * 0.25);
        if ((P(Vt, r, r, r), t)) {
          (Qn = Te.fall), ($n = !0), Zn?.(Te.fall, !0);
          return;
        }
        let i = Te.idle;
        Y.state === `slash_windup` || Y.state === `orb_windup`
          ? (i = Te.block)
          : Y.state === `slash_active` || Y.state === `orb_recover`
            ? (i = Te.attack)
            : Y.state === `stunned`
              ? (i = Te.hit)
              : Y.state === `pull` && (i = Te.fall),
          (Qn = i),
          ($n = !1),
          Zn?.(i, !1);
      }
      let tr = (e) => {
          (Y.skill = e),
            (Y.stateT = 0),
            (Y.hitDone = !1),
            (Y.lastSkill = e),
            (Ze += 1),
            e === `slash`
              ? ((Y.state = `slash_windup`),
                (Y.judgeTime = g + h.slash_warn),
                (Y.lockFace = Y.face),
                (Y.pose.armRaise = 1),
                (b = `它抬手了 · 这一下能化解`))
              : e === `orb` &&
                ((Y.state = `orb_windup`),
                (Y.orbLeft = h.orb_count),
                (Y.orbTimer = 0),
                (b = `抬手凝火 · 三发，挡一发是一发`));
        },
        nr = () =>
          Y.phase === 1
            ? Y.lastSkill === `slash`
              ? `orb`
              : `slash`
            : Y.lastSkill === `slash` || Math.random() < h.ranged_chain_chance
              ? `orb`
              : `slash`,
        rr = (e) => {
          if (!Y.active || we) {
            er(e);
            return;
          }
          if (Y.state === `dead`) {
            (Y.deadT += e),
              (Y.pose.armRaise = 0),
              (Y.pose.crouch = 0),
              N(Ht, 0, -50, 0),
              N(Ut, 0, -50, 0),
              N(Wt, 0, -50, 0),
              N(Gt, 0, -50, 0),
              er(e);
            return;
          }
          let t = St(Y.pos, G.pos),
            n = Ct(Y.pos, G.pos);
          if (
            ((Y.stateT += e),
            (Y.cooldown = Math.max(0, Y.cooldown - e)),
            Y.state === `kneel`)
          )
            (Y.kneelT = Math.min(1.4, Y.kneelT + e)),
              (Y.pose.crouch = 1),
              (Y.pose.armRaise = 0),
              er(e);
          else if (Y.state === `switch`) {
            (Y.switchT -= e), (Y.pose.crouch = 1);
            let t = 1 - Math.max(0, Y.switchT) / h.boss_switch_time;
            N(Kt, x.x, 0.05, x.z),
              P(Kt, 2 + t * 7, 0.2, 2 + t * 7),
              ht(Kt, A.gold),
              Y.switchT <= 0 &&
                ((Y.state = `idle`),
                (Y.cooldown = 0.5),
                (Y.pose.crouch = 0),
                N(Kt, 0, -50, 0),
                (b = `它站起来了 · 出招更连贯了`)),
              er(e);
          } else if (Y.state === `stunned`)
            (Y.stunLeft -= e),
              (Y.pose.crouch = 0.25),
              (Y.pose.armRaise = 0),
              Y.stunLeft <= 0 &&
                ((Y.state = `idle`), (Y.cooldown = 0.6), (Y.pose.crouch = 0)),
              er(e);
          else if (Y.state === `pull`) er(e);
          else if (Y.state === `slash_windup`) {
            let t = Y.judgeTime - g;
            (Y.lockFace = wt(
              Y.lockFace,
              n,
              (15 * We * e) / Math.max(0.001, h.slash_warn),
            )),
              (Y.face = Y.lockFace);
            let r = Math.max(0, Math.min(1, 1 - t / h.slash_warn)),
              i = t <= h.slash_parry_window,
              s_freq =
                6 +
                (1 - Math.max(0, t) / Math.max(0.001, h.slash_parry_window)) *
                  10,
              s_blink = i
                ? Math.sin(g * Math.PI * 2 * s_freq) > 0
                  ? A.warnBlink
                  : A.warnDim
                : r > 0.6 && Math.sin(g * Math.PI * 2 * 4) > 0
                  ? A.warnWhite
                  : A.warnRed;
            if (
              (N(Ht, Y.pos.x, 0.06, Y.pos.z),
              xt(Ht, bt(_t(Y.lockFace))),
              P(Ht, h.slash_range, h.slash_range, h.slash_range),
              ht(Ht, s_blink),
              i)
            ) {
              let e = Math.max(0, Math.min(1, t / h.slash_parry_window));
              N(Ut, Y.pos.x, 0.09, Y.pos.z),
                P(Ut, 0.9 + 1.4 * e, 0.1, 0.9 + 1.4 * e);
            } else N(Ut, 0, -50, 0);
            if (((Y.pose.armRaise = 0.75 + 0.25 * r), g >= Y.judgeTime)) {
              (Y.state = `slash_active`),
                (Y.stateT = 0),
                (Y.pose.armRaise = 0),
                (Y.hitDone = !0),
                N(Ht, 0, -50, 0),
                N(Ut, 0, -50, 0),
                (Y.pos.x += Math.cos(Y.face) * 1.4),
                (Y.pos.z += Math.sin(Y.face) * 1.4),
                L(Y.pos);
              let e = Y.judgeTime - G.pressTime;
              !(e >= 0 && e <= h.slash_parry_window) &&
                St(Y.pos, G.pos) <= h.slash_range &&
                Math.abs(I(Ct(Y.pos, G.pos) - Y.face)) <
                  (h.slash_arc * We) / 2 &&
                Vn(Y.pos, h.slash_damage, Hn(Y.pos)),
                sn(Y.pos, Y.face, h.slash_range, !0);
            }
            er(e);
          } else if (Y.state === `slash_active`)
            Y.stateT >= h.slash_judge &&
              ((Y.state = `slash_recover`), (Y.stateT = 0)),
              er(e);
          else if (Y.state === `slash_recover`)
            Y.stateT >= h.slash_recovery &&
              ((Y.state = `idle`),
              (Y.cooldown = h.slash_interval - h.slash_recovery)),
              er(e);
          else if (Y.state === `orb_windup`) {
            Y.orbLeft === 1 ? h.orb_warn_last : h.orb_warn, (Y.orbTimer += e);
            let t = h.orb_interval;
            Y.pose.armRaise = 0.5;
            let n = {
                x: Y.pos.x + Math.cos(Y.face) * 0.9,
                z: Y.pos.z + Math.sin(Y.face) * 0.9,
              },
              r = Ct(Y.pos, G.pos);
            N(Wt, n.x, 1.9, n.z),
              mt(Wt, 0.4 + 0.2 * Math.sin(g * 26)),
              N(
                Gt,
                Y.pos.x + Math.cos(r) * 2.2,
                0.06,
                Y.pos.z + Math.sin(r) * 2.2,
              ),
              xt(Gt, bt(_t(r))),
              P(Gt, 4.4, 1, 0.5),
              ht(Gt, A.warnRed),
              (Y.face = wt(Y.face, r, h.boss_turn_speed * We * e)),
              Y.orbTimer >= t &&
                ((Y.orbTimer = 0),
                --Y.orbLeft,
                dn(
                  n,
                  r,
                  h.orb_speed,
                  h.orb_damage,
                  h.orb_radius,
                  h.orb_track_limit,
                ),
                (S += 1),
                rn(n, 6, A.orbHot, O.sphere, 2.4, 0.26, 0.22, 1.2),
                Y.orbLeft <= 0 &&
                  ((Y.state = `orb_recover`),
                  (Y.stateT = 0),
                  N(Wt, 0, -50, 0),
                  N(Gt, 0, -50, 0),
                  (Y.pose.armRaise = 0))),
              er(e);
          } else if (Y.state === `orb_recover`)
            N(Wt, 0, -50, 0),
              N(Gt, 0, -50, 0),
              Y.stateT >= 0.45 &&
                ((Y.state = `idle`), (Y.cooldown = h.idle_gap_p2)),
              er(e);
          else {
            if (
              ((Y.pose.armRaise = 0),
              (Y.pose.crouch = 0),
              N(Ht, 0, -50, 0),
              N(Ut, 0, -50, 0),
              (Y.face = wt(Y.face, n, h.boss_turn_speed * We * e)),
              t > 3.2)
            ) {
              let r = Math.min(h.boss_move_speed * e, t - 3.2);
              (Y.pos.x += Math.cos(n) * r), (Y.pos.z += Math.sin(n) * r);
              let i = Math.hypot(Y.pos.x - x.x, Y.pos.z - x.z),
                a = h.arena_radius - 1.2;
              if (i > a) {
                let e = a / i;
                (Y.pos.x = x.x + (Y.pos.x - x.x) * e), (Y.pos.z = Y.pos.z * e);
              }
            }
            Y.cooldown <= 0 && t < 16 && tr(nr()), er(e);
          }
        },
        ir = (e) => {
          (e.active = !1),
            N(e.root, 0, -50, 0),
            rn({ x: e.x, z: e.z }, 5, A.spark, O.spark, 3.2, 0.22, 0.4, 1.6);
        },
        ar = (e) => {
          if (!we)
            for (let t of ln) {
              if (!t.active) continue;
              if (((t.life -= e), t.life <= 0)) {
                ir(t);
                continue;
              }
              if (t.track > 0) {
                let n = Ct({ x: t.x, z: t.z }, G.pos);
                t.dir = wt(t.dir, n, t.track * We * e);
              }
              (t.x += Math.cos(t.dir) * t.speed * e),
                (t.z += Math.sin(t.dir) * t.speed * e),
                N(t.root, t.x, t.y, t.z);
              let n = Math.hypot(t.x - x.x, t.z);
              if (t.x < 0 || t.x > 70 || n > h.arena_radius + 2) {
                ir(t);
                continue;
              }
              let r = !1;
              for (let e of It)
                if (e.alive && Math.hypot(t.x - e.x, t.z - e.z) < 1.1) {
                  r = !0;
                  break;
                }
              if (r) ir(t);
              else if (St({ x: t.x, z: t.z }, G.pos) <= t.radius * 1.6 + 0.45) {
                let e = Hn({ x: t.x, z: t.z }),
                  n = g - G.pressTime;
                e && n >= 0 && n <= h.projectile_parry_window
                  ? (($e = Math.max($e, 0.7)),
                    (nt = h.projectile_parry_flash),
                    (b = `挡掉了 · 这一发不算`),
                    rn(
                      { x: t.x, z: t.z },
                      8,
                      A.hit,
                      O.sphere,
                      3.2,
                      0.24,
                      0.3,
                      1.4,
                    ))
                  : Vn({ x: t.x, z: t.z }, t.damage, e),
                  ir(t);
              }
            }
        },
        or = await H(jt === void 0 ? void 0 : Lt, xe.cultivator, [
          v.idle,
          v.walk,
          v.run,
          v.attack,
          v.block,
          v.hit,
          v.fall,
        ]),
        sr = (e) => {
          let t = 1 - Math.exp(-e / Math.max(0.001, h.camera_damping));
          (yn.focus.x += (G.pos.x - yn.focus.x) * t),
            (yn.focus.z += (G.pos.z - yn.focus.z) * t);
          let n = ot ? 1.5 : 0,
            r = T === `walk` ? Math.min(4, ft * 0.8) : 0,
            i = Z() - n + r;
          yn.pos = [
            yn.focus.x,
            Math.sin(bn()) * i,
            yn.focus.z + Math.cos(bn()) * i,
          ];
          let o = a.fromLookAt(
            a.create(),
            yn.pos,
            [yn.focus.x, 0, yn.focus.z],
            [0, 1, 0],
          );
          f.set(R, se, {
            pos: [...yn.pos],
            quat: [o[0] ?? 0, o[1] ?? 0, o[2] ?? 0, o[3] ?? 1],
          }).unwrap();
          __pxEnv2.updateSky(yn.focus.x, yn.focus.z, 0, yn.pos, bn());
        },
        $ = () => {
          if (!X) return;
          let e = 0.26;
          N(q[0], fn.x, 0.07, fn.z),
            N(q[1], fn.x, 0.07, fn.z - e),
            N(q[2], fn.x, 0.07, fn.z + e),
            N(q[3], fn.x + e, 0.07, fn.z),
            N(q[4], fn.x - e, 0.07, fn.z);
        },
        cr = () => {
          let e = tt;
          (e =
            G.state === `attack`
              ? v.attack
              : G.state === `dodge`
                ? v.run
                : G.state === `hit`
                  ? v.hit
                  : G.defending
                    ? v.block
                    : G.hp <= 0
                      ? v.fall
                      : tt === `walk`
                        ? v.walk
                        : v.idle),
            or?.(e);
        },
        lr = (e) => {
          let t = [
              [0, 0],
              [380, 0],
              [380, 96],
              [0, 96],
            ],
            n = [],
            r = [];
          for (let i = 0; i < 4; i += 1) {
            let [a, o] = t[i],
              [s, c] = e[i];
            n.push([a, o, 1, 0, 0, 0, -a * s, -o * s]),
              r.push(s),
              n.push([0, 0, 0, a, o, 1, -a * c, -o * c]),
              r.push(c);
          }
          for (let e = 0; e < 8; e += 1) {
            let t = e;
            for (let r = e + 1; r < 8; r += 1)
              Math.abs(n[r][e]) > Math.abs(n[t][e]) && (t = r);
            if (Math.abs(n[t][e]) < 1e-9) return;
            let i = n[e];
            (n[e] = n[t]), (n[t] = i);
            let a = r[e];
            (r[e] = r[t]), (r[t] = a);
            let o = n[e][e];
            for (let t = e; t < 8; t += 1) n[e][t] = n[e][t] / o;
            r[e] = r[e] / o;
            for (let t = 0; t < 8; t += 1) {
              if (t === e) continue;
              let i = n[t][e];
              if (i !== 0) {
                for (let r = e; r < 8; r += 1) n[t][r] = n[t][r] - i * n[e][r];
                r[t] = r[t] - i * r[e];
              }
            }
          }
          let i = (e) => r[e] ?? 0;
          return [
            i(0),
            i(3),
            0,
            i(6),
            i(1),
            i(4),
            0,
            i(7),
            0,
            0,
            1,
            0,
            i(2),
            i(5),
            0,
            1,
          ];
        },
        ur = () =>
          Ve.map((e) => {
            let t = St(G.pos, { x: e.x, z: e.z }) <= h.inscription_radius,
              n = Sn({ x: e.x, z: e.z }),
              r = h.inscription_world_w / 2,
              i = h.inscription_world_h / 2,
              a = [
                { x: e.x - r, z: e.z - i },
                { x: e.x + r, z: e.z - i },
                { x: e.x + r, z: e.z + i },
                { x: e.x - r, z: e.z + i },
              ].map((e) => Sn(e)),
              o = a.every(
                (e) =>
                  e.depth > 0.05 && Number.isFinite(e.x) && Math.abs(e.x) < 2e4,
              )
                ? lr(a.map((e) => [e.x, e.y]))
                : void 0;
            return {
              id: e.id,
              text: e.text,
              hint: e.hint,
              stage: e.stage,
              x: n.x,
              y: n.y,
              opacity: t ? 0.8 : 0.26,
              scale: 1,
              matrix:
                o === void 0
                  ? ``
                  : o.map((e) => Number(e.toFixed(6))).join(`,`),
              visible:
                o !== void 0 &&
                n.x > -400 &&
                n.x < hn + 400 &&
                n.y > -300 &&
                n.y < gn + 300,
            };
          }),
        dr = () => {
          if (((De += 1), De % 3 != 0)) return;
          let e = Y.state === `kneel` || Y.state === `dead`;
          be?.postMessage({
            channel: Ge,
            kind: `state`,
            state: {
              chapter: `level2`,
              title: `第二关 · 灵狐岭·狐白妖`,
              hp: Math.max(0, Math.round(G.hp)),
              maxHp: G.maxHp,
              x: Number(G.pos.x.toFixed(1)),
              length: 70,
              stage: Be[Ae]?.id ?? `S0`,
              stageName: Be[Ae]?.name ?? ``,
              teach: Be[Ae]?.teach ?? ``,
              dodgeCd: Number(G.dodgeCd.toFixed(2)),
              dodgeMax: h.dodge_cd,
              combo: G.state === `attack` ? G.attackIndex + 1 : 0,
              frozen: we,
              freezeLeft: Math.max(0, Ee),
              freezeMax: h.time_stop_max,
              pulling: y?.rotating ?? !1,
              defending: G.defending,
              guardStacks: at,
              guardLocked: it > 0,
              guardLockLeft: Math.max(0, it),
              guardWarmup: G.defending && G.guardT < G.guardEnter,
              wave1Done: En && wn() === 0,
              wave2Done: e,
              foxes: Xt()
                .filter((e) => e.active && e.state !== `dead`)
                .map((e) => ({
                  id: e.id,
                  hp: Math.max(0, Math.round(e.hp)),
                  state: e.state,
                  slow: !1,
                })),
              boss: {
                name: `狐白妖`,
                hp: Math.max(0, Math.round(Y.hp)),
                maxHp: h.boss_hp,
                state: Y.state,
                phase: Y.phase,
                active: Y.active,
                stagger: Y.state === `stunned`,
              },
              bossVisible: Y.active,
              pillars: It.map((e) => ({
                id: e.id,
                alive: e.alive,
                x: Number(e.x.toFixed(1)),
                z: Number(e.z.toFixed(1)),
              })),
              projectiles: ln.filter((e) => e.active).length,
              dialogueActive: ot,
              dialogueIndex: st,
              dialogueLine: ot ? (He[st]?.text ?? ``) : ``,
              dialogueSpeaker: He[st]?.speaker ?? `boss`,
              dialogueEmotion: ot ? (He[st]?.emotion ?? `calm`) : `calm`,
              dialogueChars: Math.floor(ct),
              dialogueTotal: He[st]?.text.length ?? 0,
              dialogueDone: lt,
              dialogueTotalLines: He.length,
              cinematic: !1,
              epilogue: T,
              mistCleared: !1,
              canTalk: e && !lt && St(G.pos, Y.pos) <= h.dialog_range,
              nearCrane: fr(),
              fireUnlocked: w,
              fireSlotSeen: ut,
              inscriptions: ur(),
              status: b,
              parryCount: Ne,
              pullCount: Pe,
              collisionCount: Fe,
              swingCount: Ie,
              attackHitCount: Le,
              playerHurtCount: Re,
              guardHitCount: Xe,
              bossSkillCount: Ze,
              fireballCount: S,
              meleeSwingCount: Qe,
              deaths: G.deaths,
              kills: G.kills,
              log: Oe,
              cleared: je,
              fadeOut: Math.max(0, Me),
              config: {
                parry_window: h.slash_parry_window,
                telegraph_time: h.slash_warn,
                slash_parry_window: h.slash_parry_window,
                slash_warn: h.slash_warn,
                pull_angular_speed: h.pull_angular_speed,
                guard_reduce: h.guard_reduce,
                guard_arc: h.guard_arc,
                player_move_speed: h.player_move_speed,
                boss_hp: h.boss_hp,
                fan_count: h.fan_count,
              },
              aimMode: et,
              flash: $e,
              flashTint: nt,
              checklist: Ue,
            },
          }),
            ($e = Math.max(0, $e - 0.12)),
            (nt = Math.max(0, nt - 0.02)),
            (dt = Math.max(0, dt - 0.03));
        },
        fr = () =>
          (Y.state === `kneel` || Y.state === `dead`) &&
          St(G.pos, Y.pos) <= h.dialog_range,
        pr = [];
      (globalThis.__parry = {
        hideInstances: () => {
          let e = 0;
          for (let t of Ot) f.set(t, se, { scale: [0, 0, 0] }), (e += 1);
          return e;
        },
        cam: (e, t) => (
          f.set(R, se, { pos: [G.pos.x, e, G.pos.z + t] }),
          [G.pos.x, e, G.pos.z + t]
        ),
        dump: () =>
          j.map((e) => {
            let t = f.get(e, ae),
              n = f.get(e, se),
              r = t.ok ? t.value.value : `?`,
              i = n.ok ? n.value.pos : [0, 0, 0],
              a = n.ok ? n.value.scale : [1, 1, 1];
            return `${r}|${Array.from(i)
              .map((e) => e.toFixed(1))
              .join(`,`)}|${Array.from(a)
              .map((e) => e.toFixed(2))
              .join(`,`)}`;
          }),
        snapshot: () => {
          let e = f.get(Vt, le);
          return {
            level: `level2`,
            stage: Be[Ae]?.id,
            x: Number(G.pos.x.toFixed(2)),
            z: Number(G.pos.z.toFixed(2)),
            hp: Math.round(G.hp),
            maxHp: G.maxHp,
            state: G.state,
            defending: G.defending,
            bossGateClosed: Tt,
            epilogue: T,
            jadeBlade: E,
            guardArc: h.guard_arc,
            attackDamage: [...h.attack_damage],
            attackRange: [...h.attack_range],
            guardStacks: at,
            guardLocked: it > 0,
            guardT: Number(G.guardT.toFixed(2)),
            boss: {
              hp: Math.round(Y.hp),
              state: Y.state,
              phase: Y.phase,
              x: Number(Y.pos.x.toFixed(1)),
              z: Number(Y.pos.z.toFixed(1)),
              remain:
                Y.state === `slash_windup`
                  ? Number((Y.judgeTime - g).toFixed(3))
                  : -1,
              skill: Y.skill,
            },
            projectiles: ln
              .filter((e) => e.active)
              .map((e) => ({
                k: e.kind,
                x: Number(e.x.toFixed(1)),
                z: Number(e.z.toFixed(1)),
              })),
            pillars: It.map((e) => ({
              id: e.id,
              alive: e.alive,
              x: Number(e.x.toFixed(2)),
              z: Number(e.z.toFixed(2)),
            })),
            foxes: Xt()
              .filter((e) => e.active)
              .map((e) => ({
                id: e.id,
                hp: Math.round(e.hp),
                state: e.state,
                remain:
                  e.state === `windup`
                    ? Number((e.judgeTime - g).toFixed(3))
                    : -1,
              })),
            frozen: we,
            pulling: y?.rotating ?? !1,
            pullTarget: y?.target ?? null,
            dialogueActive: ot,
            dialogueIndex: st,
            dialogueDone: lt,
            fireUnlocked: w,
            cleared: je,
            canTalk: fr(),
            parryCount: Ne,
            pullCount: Pe,
            collisionCount: Fe,
            swingCount: Ie,
            attackHitCount: Le,
            playerHurtCount: Re,
            guardHitCount: Xe,
            bossSkillCount: Ze,
            fireballCount: S,
            meleeSwingCount: Qe,
            deaths: G.deaths,
            kills: G.kills,
            inscriptions: ur().map((e) => ({
              id: e.id,
              grounded: e.matrix !== ``,
            })),
            cameraAspect: Number(_n.toFixed(4)),
            viewW: hn,
            viewH: gn,
            cursorPx: { ...pn },
            cursorScreen: (() => {
              let e = Sn(fn);
              return { x: Number(e.x.toFixed(2)), y: Number(e.y.toFixed(2)) };
            })(),
            anim: {
              player: tt,
              boss: Qn,
              bossFrozen: $n,
              bossPaused: e.ok ? e.value.paused : null,
            },
            errors: pr,
          };
        },
        warp: (e, t = 0) => (
          (G.pos.x = Math.max(0, Math.min(68, e))),
          (G.pos.z = t),
          (yn.focus.x = G.pos.x),
          N(Lt, G.pos.x, 0, G.pos.z),
          Dt(G.pos),
          { x: G.pos.x, z: G.pos.z }
        ),
        project: (e, t) => Sn({ x: e, z: t }),
        setBossHp: (e) => (
          (Y.hp = Math.max(0, Math.min(h.boss_hp, e))),
          Y.hp <= 0 && Y.active && ((Y.state = `kneel`), (Y.kneelT = 0), er(0)),
          Y.hp
        ),
        forceFoxWindup: (e) => {
          let t =
            e === void 0
              ? Xt().find((e) => e.active && e.state !== `dead`)
              : Xt().find((t) => t.id === e && t.active && t.state !== `dead`);
          return (
            t !== void 0 &&
            ((t.state = `windup`),
            (t.stateT = 0),
            (t.windupLength = h.fox_windup),
            (t.judgeTime = g + h.fox_windup),
            (t.lockFace = t.face),
            !0)
          );
        },
        forceSkill: (e) =>
          !Y.active || (e !== `slash` && e !== `orb`) ? !1 : (tr(e), !0),
        killBoss: () => (
          (Y.hp = 0),
          (Y.state = `kneel`),
          (Y.kneelT = 0),
          N(Ht, 0, -50, 0),
          er(0),
          !0
        ),
        killFoxes: () => {
          for (let e of Xt()) (e.active = !1), (e.state = `dead`), Qt(e);
          return !0;
        },
        killArenaFoxes: () => !0,
        killPlayer: () => (
          (G.hp = 0),
          Vn(G.pos, 0, !1),
          { hp: G.hp, maxHp: G.maxHp, deaths: G.deaths }
        ),
        setTimeScale: (e) => ((_ = Math.max(0.02, Math.min(4, e))), _),
        tune: (e) => {
          for (let [t, n] of Object.entries(e))
            typeof n == `number` && t in h && (h[t] = n);
          return { ...h };
        },
        config: () => ({ ...h }),
      }),
        (globalThis.__chapter = () => `level2`),
        fe.effect(function* () {
          let e = (e) => {
            let t = e.data;
            if (t?.channel === Ge) {
              if (
                (t.kind === `viewport` &&
                  typeof t.width == `number` &&
                  typeof t.height == `number` &&
                  ((hn = Math.max(1, t.width)),
                  (gn = Math.max(1, t.height)),
                  vn()),
                t.kind === `pointer`)
              ) {
                let e = t;
                typeof e.x == `number` &&
                  typeof e.y == `number` &&
                  ((pn = { x: e.x, y: e.y }), (X = !0));
              }
              if (t.kind === `tune` && t.tunables !== void 0) {
                for (let [e, n] of Object.entries(t.tunables))
                  typeof n == `number` && e in h && (h[e] = n);
                let e = t.tunables.boss_hp;
                typeof e == `number` &&
                  ((Y.hp = Math.max(0, Math.min(h.boss_hp, e))),
                  Y.hp <= 0 &&
                    Y.active &&
                    ((Y.state = `kneel`), (Y.kneelT = 0)));
              }
              t.kind === `aim` &&
                (t.aimMode === `free` || t.aimMode === `follow`) &&
                (et = t.aimMode);
            }
          };
          be?.addEventListener(`message`, e),
            be?.start(),
            f
              .addSystem(me, {
                name: `parryloop/level2-simulation`,
                before: [oe],
                queries: [],
                fn: () => {
                  let e =
                      Math.min(0.05, Math.max(0, f.getResource(pe).delta)) * _,
                    t = f.getResource(he);
                  Se > 0
                    ? ((Se -= e), sr(e), xn())
                    : ((g += e),
                      sr(e),
                      xn(),
                      An(e),
                      Mn(e),
                      Jn(e, t),
                      Nn(e),
                      Xn(e),
                      rr(e),
                      ar(e),
                      we && Bn(e),
                      $(),
                      an(e),
                      cn(e),
                      cr(),
                      dr(),
                      (pr.length = 0));
                },
              })
              .unwrap(),
            yield () => {
              be?.removeEventListener(`message`, e),
                f.removeSystem(me, `parryloop/level2-simulation`).unwrap();
              for (let e of Ot) ce(f, e);
              for (let e of j) f.despawn(e);
              for (let e of z) p.release(e);
            };
        }, `parryloop/level2`),
        N(Lt, G.pos.x, 0, G.pos.z),
        yt(Lt, _t(G.face));
      for (let e of Xt()) Qt(e);
      er(0);
    },
  },
  Ze = Object.freeze({
    huabiao: d(`61d4b2a8-9c3f-4e7a-8b52-1d9f3c6e0b24`),
    incenseBurner: d(`8a2e5f70-4b1d-4c96-93e7-2f6a8d0c4b13`),
    jadeRailing: d(`b7c93d46-8e2a-4f5b-a1c8-3e7d9f2b6a05`),
    peachTree: d(`d4e60b82-3a7c-4d8e-b6f9-4c0a1e5d7b36`),
    cloudBanner: d(`e9f17c35-5d8b-4a2c-9e0d-6b3f2a8c4d17`),
  }),
  S = (e, t = `scene`) => be(h(e, t)),
  Qe = Object.freeze({
    huabiao: S(Ze.huabiao),
    incenseBurner: S(Ze.incenseBurner),
    jadeRailing: S(Ze.jadeRailing),
    peachTree: S(Ze.peachTree),
    cloudBanner: S(Ze.cloudBanner),
  }),
  $e = {
    ...b,
    camera_height: 16.5,
    camera_angle: 43,
    gate_break_hits: 1,
    gate_hint_range: 6,
    gate_open_time: 0.8,
    deer_hp: 45,
    deer_speed: 3.2,
    deer_warn: 1,
    deer_damage: 14,
    deer_interval: 2,
    deer_parry: !0,
    boss_hp: 325,
    boss_move_speed: 2.6,
    boss_turn_speed: 150,
    boss_phase2_hp_ratio: 0.6,
    boss_switch_time: 0.8,
    boss_stagger: 0.15,
    boss_armor: 1.2,
    boss_parry: !0,
    tether_resist: !0,
    tether_pull: 2,
    tether_stun: 1.2,
    tether_collide_stun: 2.5,
    charge_start: 0.6,
    charge_arc_start: 60,
    charge_arc_grow: 18,
    charge_arc_max: 150,
    charge_max_time: 5,
    charge_radius: 7,
    charge_damage: 31,
    charge_recovery: 1.2,
    spin_warn: 1.1,
    spin_radius: 5,
    spin_damage: 19,
    spin_recovery: 0.8,
    slash_warn: 0.5,
    slash_damage: 26,
    slash_range: 2.8,
    slash_arc: 110,
    slash_recovery: 0.55,
    slash_interval: 2.6,
    cleave_warn: 2.2,
    cleave_arc_start: 30,
    cleave_arc_max: 180,
    cleave_radius: 6.5,
    cleave_damage: 31,
    cleave_recovery: 1,
    blink_warn: 0.8,
    blink_offset: 2,
    blink_radius_warn: 1.6,
    blink_radius_hit: 2.2,
    blink_damage: 31,
    blink_cd: 6,
    blink_recovery: 0.9,
    charge_start_delay: 0.37,
    charge_full_time: 0.67,
    sweep_arc: 160,
    sweep_range: 5.5,
    sweep_damage: 30,
    sweep_move_speed: 2.5,
    sweep_cooldown: 0,
    dialogue_type_speed: 18,
    dialogue_gap: 1.6,
    book_closeup_time: 1.5,
    kneel_wait: 2,
    after_still_time: 2,
    guard_spam_window: 1.2,
    guard_spam_max: 3,
    guard_warmup_step: 0.09,
    guard_lock_time: 1.5,
    guard_lock_recover: 0.6,
    fireball_damage: 18,
    fireball_cooldown: 3,
    fireball_charge: 0.4,
    fireball_speed: 14,
    fireball_radius: 0.6,
    idle_gap_p1: 0.9,
    idle_gap_p2: 0.7,
    dialog_range: 6,
    arena_radius: 11,
  },
  et = [
    { id: `S0`, name: `南天门`, start: 0, end: 12, teach: `F 灵火破封印` },
    { id: `S1`, name: `灵笼廊`, start: 12, end: 52, teach: `纯景 · 无交互` },
    {
      id: `S2`,
      name: `廊末平台`,
      start: 52,
      end: 68,
      teach: `两只灵鹿 · 化解甩撞`,
    },
    { id: `S3`, name: `阶前广场`, start: 68, end: 92, teach: `八句对话 → 神` },
    {
      id: `S4`,
      name: `内殿石阶`,
      start: 92,
      end: 104,
      teach: `静场 · 取兵器 · 走向丹房`,
    },
  ],
  tt = [
    {
      id: `gate`,
      x: 6,
      z: 0,
      text: `此门不纳兵刃。以灵火焚之。`,
      hint: `F　灵火 · 一发击碎封印`,
      stage: `S0`,
    },
  ],
  nt = [
    {
      speaker: `boss`,
      emotion: `calm`,
      vdur: 0.89,
      text: `（低头在册子上划了一道，没抬眼）又上来一缕。`,
    },
    { speaker: `player`, emotion: `shock`, vdur: 0.49, text: `……什么？` },
    {
      speaker: `boss`,
      emotion: `calm`,
      vdur: 8.23,
      text: `都是你杀的。狐灵死了，它们的灵往上走，走到我这儿。（他把册子转过来：一页密密麻麻的横线。）每上来一缕，我便划去一格。`,
    },
    { speaker: `player`, emotion: `calm`, vdur: 0.98, text: `这一页是多少？` },
    {
      speaker: `boss`,
      emotion: `pity`,
      vdur: 7.45,
      text: `四十七格。四十七条命。（他顿了顿）还差十一格。你代我划完这些后，我就能换班了。`,
    },
    {
      speaker: `player`,
      emotion: `annoyed`,
      vdur: 1.21,
      text: `我从未替你做事。`,
    },
    {
      speaker: `boss`,
      emotion: `cunning`,
      vdur: 5.82,
      text: `可从山门到这里，你一格没落。（他合上册子，抬了抬下巴指向殿下那块灰石）那采灵石装的，就是这些格。`,
    },
    {
      speaker: `player`,
      emotion: `angry`,
      vdur: 7.12,
      text: `这些狐狸皆有灵性，你却视其性命如草芥，冷漠至此，何其可怖。拿命来！`,
    },
  ],
  rt = [
    { speaker: `boss`, emotion: `sad`, vdur: 3.53, text: `这一页……划满了。` },
    {
      speaker: `player`,
      emotion: `angry`,
      vdur: 2.23,
      text: `你们还要杀多少？`,
    },
    {
      speaker: `boss`,
      emotion: `sigh`,
      vdur: 11.34,
      text: `我怎么知道，我不过是个当差的。我死了，自有人继续接下这份差事。仙对灵的要求，大概是没尽头的吧。`,
    },
  ],
  it = [
    `门前 6m 内地面刻字亮起；普攻 / 垫步 / E 对门均无效；一发 F 灵火命中即封印烧尽，门打开`,
    `灵笼廊内 6 只灵狐不还手、不可击杀、不可解救；笼边黄色灵光常驻呼吸`,
    `灵笼段没有任何交互与提示文字`,
    `两只灵鹿预警 0.5s、伤害 14、两只出手错开 0.7s；背对时按 E 同样能格挡（全向）`,
    `灵鹿顶撞可化解：化解后进时停、可光标选向，甩出撞到另一只时双方眩晕 2.5s`,
    `神四招全部可化解；化解后进时停、可选向、拽偏 2m、硬直 1.2s`,
    `时停按第一关实现：全场冻结、玩家不可动、上限 3s 强制解除`,
    `蓄力扇：扇区每秒 +18° 外扩，最大 150°；锁形 0.2s 后释放，判定 0.25s、半径 7m`,
    `旋身斩：预警圆 0.7s、判定 0.35s 转满一圈、半径 5m；背后同样被打到`,
    `落点突进：预警圈在玩家前方 2m，闪两次后渐亮 0.8s；落地后 0.1s 起判，半径 2.2m`,
    `P1 只出现前三招；血量 60% 以下才出现落点突进，且蓄力扇起始角变 80°`,
    `战前八句采用修订版台词（狐灵 / 四十七格 / 了去这则事务 / 不写饶命），逐字照录`,
    `八句战前对话必须按 R 触发，不自动开始；句间各 1s 空白，不加速、不跳过；全程神只低头看册子`,
    `第四句起把册子转过来，镜头给 1.5s 特写：一页密密的横线、划痕有深有浅`,
    `神死亡不自动进对话；跪坐满 2s 后 6m 内才可按 R`,
    `战后三句采用修订版台词；播完静场 2s，阶上兵器亮一次，才出现「R　取兵器」`,
    `三关主角攻击完全一致：三段普攻 8 / 8 / 14、起手对齐光标、同一套判定框与连招窗口`,
    `取兵器只作剧情交互，不再改普攻数值、不再有长按左键蓄力横扫`,
    `前两关格挡同步改为 360° 全向，护罩为一整圈；三关判定与视觉一致`,
    `本关按 F 有伤害判定（18 点），冷却 3s，起手 0.4s`,
    `王书音的天庭道具包 5 件（华表、香炉、玉栏、桃树、云幡）在场景中出现，不挡路`,
    `神死亡单膝跪地、册子滑落、兵器留阶上，不播死亡动画`,
    `第三关暂不添加 BGM（用户明确要求）`,
  ],
  C = Math.PI / 180,
  at = `parryloop/hud`,
  ot = 26,
  st = 10,
  ct = { x: 80, z: 0 },
  lt = 0.99,
  w = 3,
  ut = 12,
  dt = 88,
  T = 95.5,
  ft = 1,
  E = 0.14,
  D = 6,
  O = E * D,
  pt = 3.2,
  k = (e) => {
    if (e < T) return 0;
    let t = Math.floor((e - T) / ft);
    return t >= D ? O : E * (t + 1);
  },
  A = {
    name: `parryloop/level3`,
    inject: [`world`, `assets`, `gameHost`],
    async apply(d, f) {
      let p = d.world,
        m = d.assets,
        be = d.gameHost;
      if (m === void 0) throw Error(`level3 requires the asset registry`);
      be?.setPointerLockAllowed?.(!1);
      let h = be?.port,
        g = { ...$e },
        _ = 0,
        Se = 0,
        we = !1,
        Te = 0,
        Ee,
        Oe = 0,
        b = `往上走 · 南天门在前面`,
        Ae = 0,
        je = !1,
        Me = 0,
        Ne = 0,
        Pe = 0,
        Fe = 0,
        Ie = 0,
        Le = 0,
        Re = 0,
        ze = 0,
        Be = 0,
        Ve = 0,
        He = 0,
        Ue = 0,
        We = `free`,
        Ge = `idle`,
        Ke = 0,
        qe = [],
        x = 0,
        Je = 0,
        Ye = !1,
        Xe = 0,
        Ze = !1,
        S = 0,
        E = 0,
        A = !1,
        j = `pre`,
        M = !1,
        N = !1,
        P = 0,
        __l3LT = 0,
        __l3GT = 0,
        __vState3 = { key: ``, busy: !1 },
        mt = 0,
        ht = !1,
        gt = 0,
        _t = !1,
        vt = 0,
        yt = !1,
        F = {
          road: m.create(t(70, 0.3, 7).unwrap()).unwrap(),
          groundBig: m.create(t(120, 0.2, 60).unwrap()).unwrap(),
          slab: m.create(t(1.86, 0.05, 5.2).unwrap()).unwrap(),
          edge: m.create(t(70, 0.55, 0.42).unwrap()).unwrap(),
          disk: m.create(n(1, 1, 1, 40, 1).unwrap()).unwrap(),
          box: m.create(t(1, 1, 1).unwrap()).unwrap(),
          sphere: m.create(r(0.5, 14, 10).unwrap()).unwrap(),
          ring: m.create(i(1, 0.1, 8, 36).unwrap()).unwrap(),
          cylinder: m.create(n(0.5, 0.5, 1, 12, 1).unwrap()).unwrap(),
          sector: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 110 * C,
                  resolution: 34,
                },
                0.2,
              ).unwrap(),
            )
            .unwrap(),
          fans: [30, 60, 90, 120, 150, 180].map((t) =>
            m
              .create(
                e(
                  {
                    kind: `circular-sector`,
                    radius: 1,
                    angle: t * C,
                    resolution: 30,
                  },
                  0.22,
                ).unwrap(),
              )
              .unwrap(),
          ),
          sectorThin: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 180 * C,
                  resolution: 34,
                },
                0.16,
              ).unwrap(),
            )
            .unwrap(),
          guardSector: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 360 * C,
                  resolution: 48,
                },
                0.58,
              ).unwrap(),
            )
            .unwrap(),
          slash: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 1.45,
                  resolution: 32,
                },
                0.5,
              ).unwrap(),
            )
            .unwrap(),
          spark: m.create(t(0.1, 0.1, 0.6).unwrap()).unwrap(),
          marker: m.create(t(0.16, 0.025, 0.16).unwrap()).unwrap(),
          lane: m.create(t(1, 0.02, 0.14).unwrap()).unwrap(),
          cage: m.create(t(2.6, 0.9, 2.6).unwrap()).unwrap(),
          cageLog: m.create(n(0.5, 0.5, 1, 10, 1).unwrap()).unwrap(),
        },
        bt = (e) => Math.max(30, Math.min(180, Math.round(e / 30) * 30)),
        xt = (e) => F.fans[bt(e) / 30 - 1],
        St = (e, t, n = 0.6) =>
          m
            .create(
              l.standard({
                baseColor: [...e],
                metallic: 0.05,
                roughness: 0.68,
                ...(t ? { emissive: [...t], emissiveIntensity: n } : {}),
              }),
            )
            .unwrap(),
        Ct = (e, t, n) =>
          m
            .create(
              l.standard({
                baseColor: [e[0], e[1], e[2], 1],
                metallic: 0,
                roughness: 1,
                emissive: [t[0], t[1], t[2]],
                emissiveIntensity: n,
                renderState: { cullMode: `none` },
              }),
            )
            .unwrap(),
        I = {
          road: St([0.1, 0.12, 0.14, 1]),
          groundBig: St([0.92, 0.93, 0.94, 1]),
          slabA: St([0.128, 0.145, 0.162, 1]),
          slabB: St([0.108, 0.124, 0.14, 1]),
          edge: St([0.15, 0.17, 0.18, 1]),
          arena: St([0.105, 0.12, 0.14, 1]),
          arenaLine: St([0.17, 0.19, 0.205, 1]),
          bone: St([0.78, 0.8, 0.82, 1]),
          robe: St([0.2, 0.2, 0.24, 1]),
          gateStone: St([0.4, 0.42, 0.44, 1]),
          gateSeal: Ct([0.45, 0.08, 0.06], [0.7, 0.12, 0.06], 1.5),
          cageStone: St([0.62, 0.66, 0.68, 1]),
          cageWood: St([0.52, 0.35, 0.2, 1]),
          cagePost: St([0.36, 0.24, 0.14, 1]),
          spiritGlow: Ct([0.95, 0.8, 0.3], [1, 0.82, 0.28], 1.4),
          stele: St([0.3, 0.32, 0.34, 1]),
          crack: Ct([0.06, 0.13, 0.14], [0.05, 0.18, 0.19], 0.12),
          voidGround: St([0.88, 0.9, 0.92, 1]),
          voidFar: St([0.97, 0.97, 0.98, 1]),
          warnRed: Ct([0.7, 0.1, 0.06], [1, 0.12, 0.06], 1.25),
          warnWhite: Ct([0.82, 0.93, 1], [0.8, 0.94, 1], 1.45),
          warnBlink: Ct([1, 1, 1], [1, 1, 1], 2.2),
          warnDim: Ct([0.3, 0.36, 0.4], [0.34, 0.4, 0.44], 0.55),
          gold: Ct([0.92, 0.76, 0.32], [1, 0.72, 0.22], 1.2),
          guard: Ct([0.2, 0.55, 0.95], [0.18, 0.58, 1], 1.15),
          guardRing: Ct([0.18, 0.48, 0.85], [0.16, 0.52, 0.95], 0.9),
          ghost: Ct([0.55, 0.7, 0.95], [0.35, 0.55, 0.95], 0.5),
          preview: Ct([0.1, 0.6, 0.52], [0.1, 0.85, 0.7], 1),
          stun: Ct([0.62, 0.66, 1], [0.4, 0.46, 1], 1.1),
          spark: Ct([1, 0.78, 0.32], [1, 0.66, 0.16], 1.5),
          hit: Ct([1, 0.97, 0.9], [1, 0.95, 0.85], 1.3),
          slashHot: Ct([0.06, 0.52, 1], [0.08, 0.58, 1], 1.7),
          slashCore: Ct([0.62, 0.94, 1], [0.58, 0.92, 1], 1.9),
          eye: Ct([0.3, 1, 0.82], [0.2, 1, 0.78], 1.6),
          inscriptionStone: St([0.112, 0.128, 0.142, 1]),
        },
        wt = 0.55,
        Tt = !1,
        Et = (e, t) => {
          if (e > 0 && e <= wt) {
            let t = 6 + (1 - e / wt) * 9;
            return (
              (Tt = Math.sin(_ * Math.PI * 2 * t) > 0),
              Tt ? I.warnBlink : I.warnDim
            );
          }
          return (Tt = !1), t ? I.warnWhite : I.warnRed;
        },
        Dt = [],
        L = (e, t, n, r = [0, -50, 0]) => {
          let i = p.spawn(
            { component: ae, data: { value: n } },
            { component: se, data: { pos: [...r], scale: [1, 1, 1] } },
            { component: u, data: { assetHandle: e } },
            { component: ee, data: { materials: [t] } },
          );
          if (!i.ok) throw i.error;
          return Dt.push(i.value), i.value;
        },
        R = (e, t, n, r) => {
          p.set(e, se, { pos: [t, n, r] }).unwrap();
        },
        z = (e, t, n, r) => {
          p.set(e, se, { scale: [t, n, r] }).unwrap();
        },
        Ot = (e, t) => z(e, t, t, t),
        kt = (e, t) => {
          p.set(e, ee, { materials: [t] });
        },
        At = (e, t) => {
          p.set(e, u, { assetHandle: t }).unwrap();
        },
        jt = (e) => Math.atan2(-Math.cos(e), -Math.sin(e)),
        B = new Set(),
        V = (e, t) => {
          let n = a.eulerY(B.has(e) ? t + Math.PI : t);
          p.set(e, se, {
            quat: [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1],
          }).unwrap();
        },
        Mt = a.fromAxisAngle(a.create(), [1, 0, 0], Math.PI / 2),
        H = (e) => {
          let t = a.multiply(a.create(), a.eulerY(e), Mt);
          return [t[0] ?? 0, t[1] ?? 0, t[2] ?? 0, t[3] ?? 1];
        },
        Nt = (e, t) => {
          p.set(e, se, { quat: [t[0], t[1], t[2], t[3]] }).unwrap();
        },
        Pt = (e, t) => Math.hypot(e.x - t.x, e.z - t.z),
        U = (e, t) => Math.atan2(t.z - e.z, t.x - e.x),
        Ft = (e) => {
          let t = e;
          for (; t > Math.PI; ) t -= Math.PI * 2;
          for (; t <= -Math.PI; ) t += Math.PI * 2;
          return t;
        },
        W = (e, t, n) => e + Math.max(-n, Math.min(n, Ft(t - e))),
        It = (e) => {
          e.x = Math.max(-1, Math.min(104, e.x));
          let t = e.x;
          if (t < ut) e.z = Math.max(-3, Math.min(w, e.z));
          else if (t >= 92) e.z = Math.max(-2.4, Math.min(2.4, e.z));
          else if (t >= 68) {
            if (
              !(
                N &&
                e.x >= ct.x + g.arena_radius - 2 &&
                Math.abs(e.z - ct.z) <= 2.4
              )
            ) {
              let t = e.x - ct.x,
                n = e.z - ct.z,
                r = Math.hypot(t, n),
                i = g.arena_radius;
              r > i && ((e.x = ct.x + (t / r) * i), (e.z = ct.z + (n / r) * i));
            }
          } else e.z = Math.max(-3, Math.min(w, e.z));
        },
        G = (e) => {
          It(e), Ye || (e.x = Math.max(-1, Math.min(11.5, e.x)));
        },
        Lt = [],
        Rt = [],
        K = async (e) => {
          let t = await m.load(m.parseGuid(e), `scene`);
          if (t.ok) return Lt.push(t.value), t.value;
        },
        q = (e, t, n, r, i, a, o, s = !1) => {
          if (e === void 0) return;
          let c = m.instantiate(e, p);
          if (!c.ok) return;
          let l = c.value;
          return Rt.push(l), s && B.add(l), R(l, n, r, i), V(l, o), Ot(l, a), l;
        },
        [J, zt, Bt, Vt, Ht, Ut, Wt, Gt, Kt, qt] = await Promise.all([
          K(Ce.cultivator),
          K(Ce.fox),
          K(Ce.guard),
          K(Ce.deer),
          K(Ce.mountainGate),
          K(Qe.huabiao),
          K(Qe.incenseBurner),
          K(Qe.jadeRailing),
          K(Qe.peachTree),
          K(Qe.cloudBanner),
        ]),
        Y = async (e, t, n) => {
          if (e === void 0) return;
          let r = p.get(e, te);
          if (!r.ok) return;
          let i = [...r.value.mapping]
            .map((e) => e)
            .filter((e) => p.get(e, ue).ok);
          if (i.length === 0) return;
          let a = [];
          for (let e of n) {
            let n = await m.load(m.parseGuid(ke(t, e)), `animation-clip`);
            if (!n.ok) {
              for (let e of a) m.release(e);
              return;
            }
            a.push(n.value);
          }
          let o = a.map((e, t) => +(t === 0)),
            s = a.map(() => 0),
            c = a.map(() => 1);
          if (
            !p.addComponent(e, {
              component: le,
              data: {
                clips: a,
                times: [...s],
                weights: [...o],
                speeds: [...c],
                looping: !0,
              },
            }).ok
          ) {
            for (let e of a) m.release(e);
            return;
          }
          if (!de(p, e, i).ok) {
            p.removeComponent(e, le);
            for (let e of a) m.release(e);
            return;
          }
          await d.effect(async function* () {
            yield () => {
              p.removeComponent(e, le);
              for (let e of a) m.release(e);
            };
          });
          let l = ``,
            u = !1;
          return (t, r = !1) => {
            let i = n.indexOf(t);
            if (!(i < 0) && (t !== l || r !== u)) {
              for (let e = 0; e < o.length; e += 1) o[e] = +(e === i);
              if (r)
                (s[i] = lt),
                  (c[i] = 0),
                  p.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !0,
                  });
              else {
                if (u) {
                  let e = n.indexOf(l);
                  e >= 0 && ((s[e] = 0), (c[e] = 1));
                }
                (s[i] = 0),
                  (c[i] = 1),
                  p.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !1,
                  });
              }
              (l = t), (u = r);
            }
          };
        },
        Jt = Array.from({ length: 64 }, () => ({
          root: L(F.sphere, I.spiritGlow, `特效`),
          active: !1,
          t: 0,
          duration: 1,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 0.2,
        }));
      for (let e of Jt) R(e.root, 0, -50, 0);
      let Yt = (e, t, n, r, i, a, o, s) => {
          let c = 0;
          for (let s of Jt) {
            if (s.active) continue;
            (s.active = !0),
              (s.t = 0),
              (s.duration = a),
              (s.x = e.x + (Math.random() - 0.5) * 0.6),
              (s.y = k(e.x) + 0.5 + Math.random() * 0.8),
              (s.z = e.z + (Math.random() - 0.5) * 0.6);
            let l = Math.random() * Math.PI * 2;
            if (
              ((s.vx = Math.cos(l) * o),
              (s.vz = Math.sin(l) * o),
              (s.vy = o * 0.8),
              (s.size = i * (0.7 + Math.random() * 0.6)),
              At(s.root, r),
              kt(s.root, n),
              R(s.root, s.x, s.y, s.z),
              Ot(s.root, s.size),
              (c += 1),
              c >= t)
            )
              break;
          }
        },
        Xt = (e) => {
          for (let t of Jt)
            t.active &&
              ((t.t += e),
              t.t >= t.duration
                ? ((t.active = !1), R(t.root, 0, -50, 0))
                : ((t.x += t.vx * e),
                  (t.y += t.vy * e),
                  (t.z += t.vz * e),
                  (t.vy -= 5.5 * e),
                  R(t.root, t.x, Math.max(0.05, t.y), t.z),
                  Ot(t.root, t.size * (1 - t.t / t.duration) + 0.03)));
        };
      const __pxEnv3 = __buildPixelEnv(3, m, p, L, F, I);
      L(F.groundBig, I.groundBig, `天庭坡地`, [36, -0.5, 0]),
        L(F.road, I.road, `南天门神道`, [35, -0.2, 0]);
      for (let e of [3.2, -3.2]) L(F.edge, I.edge, `路沿`, [35, 0.22, e]);
      for (let e = 0; e < 35; e += 1)
        L(F.slab, e % 2 == 0 ? I.slabA : I.slabB, `玉石板 ${e}`, [
          e * 2 + 1,
          -0.035,
          0,
        ]);
      for (let e of tt)
        z(
          L(F.box, I.inscriptionStone, `刻字石 ${e.id}`, [e.x, -0.028, e.z]),
          g.inscription_world_w,
          0.02,
          g.inscription_world_h,
        );
      let Zt = 1.3;
      q(Ht, `南天门`, 15.4125, 0, -3.75 * Zt, Zt, -Math.PI / 2, !1) ??
        L(F.box, I.gateStone, `南天门（占位）`);
      let Qt = L(F.box, I.gateSeal, `南天门封印`, [ut, 2, 0]);
      z(Qt, 0.45, 4, 5.4);
      let $t = L(F.box, I.gateSeal, `封印辉光`, [ut, 2, 0]);
      z($t, 0.55, 4.1, 5.6);
      let en = 3.3,
        tn = 3.2,
        nn = 2.2,
        rn = 2.2,
        an = (e, t) =>
          e >= T
            ? k(e)
            : Math.hypot(e - ct.x, t) <= g.arena_radius
              ? 0.02
              : -0.4,
        on = [],
        sn = !1,
        cn = (e, t, n, r, i, a = 0, o = 1) => {
          on.push(() => {
            let s = q(e, t, n, an(n, r), r, i, a);
            s !== void 0 && o !== 1 && z(s, i * o, i, i);
          });
        };
      for (let e = 0; e < 9; e += 1) {
        let t = 4 + e * 7.6;
        cn(Gt, `神道玉栏 北 ${e}`, t, -5.2, en, 0, 2),
          cn(Gt, `神道玉栏 南 ${e}`, t, 5.2, en, Math.PI, 2);
      }
      for (let [e, t, n] of [
        [14, -6.6, 3],
        [42, -6.6, 3],
        [70, -6.6, 3],
        [22, 6.2, 2],
        [50, 6.2, 2],
        [82, 6.2, 2],
      ])
        cn(qt, `神道云幡`, e, t, n, t < 0 ? 0 : Math.PI);
      for (let [e, t, n] of [
        [24, -6.8, tn],
        [52, -6.8, tn],
        [80, -6.8, tn],
        [32, 6.3, nn],
        [60, 6.3, nn],
        [88, 6.3, nn],
      ])
        cn(Kt, `神道桃树`, e, t, n, t < 0 ? 0 : Math.PI);
      cn(Wt, `廊侧香炉 北`, 32, -6.2, 2, 0),
        cn(Wt, `廊侧香炉 南`, 56, 6, 2, Math.PI),
        cn(Ut, `门前华表 北`, 4, -6.2, rn, 0),
        cn(Ut, `门前华表 南`, 4, 6.2, rn, 0);
      let ln = (e, t) => {
          let n = a.fromAxisAngle(a.create(), t, Math.PI / 2);
          Nt(e, [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1]);
        },
        un = [
          { dx: 0.12, dz: -0.1, yaw: -0.52 },
          { dx: -0.1, dz: 0.14, yaw: 0.68 },
          { dx: 0.16, dz: 0.08, yaw: -0.28 },
          { dx: -0.14, dz: -0.12, yaw: 0.44 },
          { dx: 0.06, dz: 0.16, yaw: -0.72 },
          { dx: -0.08, dz: -0.15, yaw: 0.33 },
        ],
        dn = [];
      for (let e = 0; e < 6; e += 1) {
        let t = e % 2 == 0 ? -1 : 1,
          n = 18 + Math.floor(e / 2) * 11,
          r = t * 4.8;
        on.push(() => {
          let i = an(n, r),
            a = L(F.cage, I.cageStone, `灵笼 ${e} 底座`, [n, i + 0.1, r]);
          z(a, 0.85, 0.22, 0.85);
          for (let [t, a] of [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ]) {
            let o = L(F.cageLog, I.cagePost, `笼角柱 ${e}`, [
              n + t * 1,
              i + 0.43,
              r + a * 1,
            ]);
            z(o, 0.26, 0.86, 0.26);
          }
          for (let t of [0.3, 0.7])
            for (let a of [-1, 1]) {
              let o = L(F.cageLog, I.cageWood, `笼横木 X ${e}`, [
                n,
                i + t,
                r + a * 1,
              ]);
              z(o, 0.15, 2.02, 0.15), ln(o, [0, 0, 1]);
              let s = L(F.cageLog, I.cageWood, `笼横木 Z ${e}`, [
                n + a * 1,
                i + t,
                r,
              ]);
              z(s, 0.15, 2.02, 0.15), ln(s, [1, 0, 0]);
            }
          let o = un[e],
            s = q(
              zt,
              `笼中狐 ${e}`,
              n + o.dx,
              i + 0.22,
              r + o.dz,
              0.9,
              (t > 0 ? 0 : Math.PI) + o.yaw,
            ),
            c = L(F.sphere, I.spiritGlow, `笼中灵光 ${e}`, [
              n + 0.6,
              i + 0.95,
              r + t * 0.6,
            ]);
          z(c, 0.22, 0.22, 0.22), dn.push({ root: a, fox: s, glow: c });
        });
      }
      z(
        L(F.disk, I.arena, `阶前广场`, [ct.x, -0.14, ct.z]),
        g.arena_radius,
        0.32,
        g.arena_radius,
      ),
        z(L(F.box, I.road, `阶前引道`, [92.9, -0.06, 0]), 5.6, 0.16, pt * 2);
      for (let e of [pt, -pt])
        z(L(F.box, I.edge, `阶前引道沿`, [92.9, 0.08, e]), 5.6, 0.18, 0.32);
      for (let e = 0; e < 3; e += 1)
        z(
          L(F.slab, e % 2 == 0 ? I.slabA : I.slabB, `阶前玉石 ${e}`, [
            91.1 + e * 1.6,
            0.018,
            0,
          ]),
          0.95,
          1,
          1.1,
        );
      z(
        L(F.disk, I.voidGround, `台外暗地`, [ct.x, -0.34, ct.z]),
        g.arena_radius + 12,
        0.2,
        g.arena_radius + 12,
      ),
        z(
          L(F.disk, I.voidFar, `台外远雾`, [ct.x, -0.4, ct.z]),
          g.arena_radius + 60,
          0.2,
          g.arena_radius + 60,
        );
      for (let e = 0; e < D; e += 1) {
        let t = T + e * ft + ft / 2,
          n = k(t);
        z(L(F.box, I.arenaLine, `天阶 ${e}`, [t, n / 2, 0]), ft, n, pt * 2);
      }
      z(L(F.box, I.arenaLine, `阶顶平台`, [103.4, O / 2, 0]), 3.8, O, pt * 2);
      let fn = L(F.box, I.gold, `神之兵`, [97.5, k(97.5) + 0.9, 0]);
      z(fn, 0.14, 1.8, 0.14);
      let X = {
          pos: { x: f?.startX ?? 1, z: 0 },
          face: 0,
          attackFace: 0,
          hp: g.player_hp,
          maxHp: g.player_hp,
          state: `idle`,
          stateT: 0,
          attackIndex: 0,
          comboQueued: !1,
          hitDone: !1,
          attackLunge: 0,
          dodgeFrom: { x: 1, z: 0 },
          dodgeTo: { x: 1, z: 0 },
          dodgeCd: 0,
          defending: !1,
          guardT: 0,
          guardFade: 0,
          guardEnter: g.guard_enter,
          pressTime: -99,
          deaths: 0,
          kills: 0,
          charging: !1,
          chargeT: 0,
          chargeLmbHeld: 0,
          weapon: !1,
          sweepCd: 0,
        },
        pn =
          q(J, `主角 · 修士`, X.pos.x, 0, X.pos.z, 0.95, 0, !0) ??
          L(F.box, I.bone, `主角（占位）`),
        mn = L(F.guardSector, I.guard, `全向护罩`),
        hn = L(F.ring, I.guardRing, `脚下光环`);
      z(hn, 0.62, 0.12, 0.62);
      let gn = [0, 1, 2, 3, 4].map((e) => L(F.marker, I.preview, `准星 ${e}`)),
        _n = Array.from({ length: ot }, (e, t) =>
          L(F.marker, I.preview, `牵引弧 ${t}`),
        ),
        vn = Array.from({ length: st }, (e, t) =>
          L(F.marker, I.preview, `指示线 ${t}`),
        );
      for (let e of [..._n, ...vn]) z(e, 2.2, 1, 2.2);
      let yn = L(F.box, I.ghost, `落点虚影`);
      z(yn, 0.6, 1.8, 0.6);
      let bn = await Y(pn, xe.cultivator, [
          v.idle,
          v.walk,
          v.attack,
          v.block,
          v.hit,
          v.fall,
        ]),
        Z = {
          pos: { x: dt, z: 0 },
          face: Math.PI,
          hp: g.boss_hp,
          active: !1,
          state: `dormant`,
          stateT: 0,
          phase: 1,
          skill: `slash`,
          lastSkill: `slash`,
          judgeTime: 0,
          lockFace: Math.PI,
          cooldown: 1,
          stunLeft: 0,
          kneelT: 0,
          deadT: 0,
          switchT: 0,
          hitDone: !1,
          chargeT: 0,
          chargeArc: 60,
          chargeLocked: !1,
          cleaveT: 0,
          cleaveArc: 30,
          spinT: 0,
          blinkTarget: { x: 0, z: 0 },
          blinkFrom: { x: 0, z: 0 },
          blinkCd: 0,
          pose: { crouch: 0, armRaise: 0 },
        },
        xn =
          q(Bt, `神`, Z.pos.x, 0, Z.pos.z, 2.2, Math.PI, !0) ??
          L(F.box, I.robe, `神（占位）`),
        Sn = L(F.sector, I.warnRed, `神近身斩预警`),
        Q = L(F.ring, I.warnWhite, `化解窗口环`),
        Cn = L(F.fans[1], I.warnRed, `蓄力扇预警`),
        wn = L(F.fans[0], I.warnRed, `渐扩斩预警`),
        Tn = L(F.ring, I.warnRed, `旋身斩预警`),
        En = L(F.ring, I.warnRed, `落点突进预警`),
        Dn = L(F.ring, I.gold, `阶段切换环`),
        __cleaveRangeRing = L(F.ring, I.warnRed, `渐扩斩距离预警环`),
        __spinRangeRing = L(F.ring, I.warnRed, `旋身斩范围预警环`);
      z(L(F.box, I.stele, `采灵册`, [Z.pos.x, 0.7, Z.pos.z]), 0.4, 0.05, 0.55);
      for (let e of [
        Sn,
        Q,
        Cn,
        wn,
        Tn,
        En,
        Dn,
        __cleaveRangeRing,
        __spinRangeRing,
      ])
        R(e, 0, -50, 0);
      let On = await Y(xn, xe.guard, [
          y.idle,
          y.walk,
          y.attack,
          y.block,
          y.hit,
          y.fall,
        ]),
        kn = new Set([
          `body`,
          `neck`,
          `head`,
          `tail.0`,
          `tail.1`,
          `upper.fl`,
          `upper.fr`,
          `upper.hl`,
          `upper.hr`,
          `lower.fl`,
          `lower.fr`,
          `lower.hl`,
          `lower.hr`,
          `foot.fl`,
          `foot.fr`,
          `foot.hl`,
          `foot.hr`,
          `socket/saddle`,
          `socket/head`,
          `socket/back`,
        ]),
        An = (e) => {
          let t = p.get(e, te);
          if (!t.ok) return 0;
          let n = 0;
          for (let e of t.value.mapping) {
            let t = e;
            if (p.get(t, ue).ok || p.get(t, u).ok) continue;
            let r = p.get(t, ae);
            r.ok &&
              kn.has(r.value.value) &&
              (p.addComponent(t, {
                component: ue,
                data: { value: fe([`ef08-02-deer`, r.value.value]) },
              }),
              (n += 1));
          }
          return n;
        },
        jn = 0.6,
        Mn = new Map(),
        Nn = [],
        Pn = (e, t, n) => {
          let r =
            q(Vt, `灵鹿 ${e}`, t, 0, n, jn, 0, !0) ??
            L(F.box, I.bone, `灵鹿 ${e} 占位`);
          An(r);
          let i = L(F.sectorThin, I.warnRed, `预警扇区 ${e}`);
          return (
            Nn.push(
              Y(r, xe.deer, [De.idle, De.walk, De.trot]).then((t) => {
                Mn.set(e, t);
              }),
            ),
            {
              id: e,
              root: r,
              sector: i,
              active: !0,
              pos: { x: t, z: n },
              face: Math.PI,
              hp: g.deer_hp,
              state: `idle`,
              stateT: 0,
              judgeTime: 0,
              lockFace: Math.PI,
              cooldown: 1,
              stunLeft: 0,
              stagger: 0,
              dead: !1,
              deadT: 0,
            }
          );
        },
        Fn = [Pn(`D1`, 60, -3), Pn(`D2`, 60, 3)];
      await Promise.all(Nn);
      let In = () => Fn,
        Ln = () => Fn.filter((e) => e.active && !e.dead),
        Rn = (e) => {
          if (e.dead) {
            let t = Math.min(1, e.deadT / 0.45),
              n = 1 - (1 - t) * (1 - t),
              r = 1 - 0.72 * n,
              i = 1 + 0.22 * n;
            z(e.root, jn * i, jn * r, jn * i),
              R(e.root, e.pos.x, k(e.pos.x) - 0.06 * n, e.pos.z),
              V(e.root, jt(e.face));
            return;
          }
          z(e.root, jn, jn, jn);
          let t = e.state === `stunned` ? 0.08 : 0;
          R(e.root, e.pos.x, k(e.pos.x) - t, e.pos.z), V(e.root, jt(e.face));
        },
        zn = (e, t) => {
          let n = Mn.get(e.id);
          n !== void 0 && n(t);
        },
        Bn = () => g.camera_angle * C,
        Vn = () => g.camera_height / Math.sin(Bn()),
        Hn = {
          focus: { x: X.pos.x, z: X.pos.z },
          pos: [X.pos.x, g.camera_height, X.pos.z + Vn() * Math.cos(Bn())],
        },
        Un = () => {
          let e = a.fromLookAt(
            a.create(),
            Hn.pos,
            [Hn.focus.x, 0, Hn.focus.z],
            [0, 1, 0],
          );
          return [e[0] ?? 0, e[1] ?? 0, e[2] ?? 0, e[3] ?? 1];
        },
        Wn = p
          .spawn(
            { component: ae, data: { value: `主相机` } },
            {
              component: s,
              data: {
                ...ie({ fov: g.camera_fov * C, aspect: 16 / 9 }),
                tonemap: re,
                antialias: o,
                clearColor: [0.12, 0.2, 0.34, 1],
              },
            },
            { component: se, data: { pos: [...Hn.pos], quat: Un() } },
          )
          .unwrap();
      Dt.push(Wn),
        Dt.push(
          p
            .spawn(
              { component: ae, data: { value: `主光` } },
              {
                component: c,
                data: {
                  color: [1, 0.95, 0.85],
                  intensity: 2.4,
                  direction: [-0.32, -0.91, -0.24],
                  castShadow: !0,
                  shadowDistance: 70,
                  lightingChannels: 3,
                  shadowCasterChannels: 1,
                },
              },
            )
            .unwrap(),
        ),
        Dt.push(
          p
            .spawn(
              { component: ae, data: { value: `天光` } },
              {
                component: ne,
                data: {
                  color: [0.3, 0.4, 0.58],
                  groundColor: [0.06, 0.07, 0.09],
                  intensity: 0.5,
                },
              },
            )
            .unwrap(),
        );
      let Gn = { x: 4, z: 0 },
        Kn = !1,
        qn = !1,
        Jn = { x: 900, y: 360 },
        Yn = { x: 1, z: 0 },
        Xn = 1280,
        Zn = 720,
        Qn = 16 / 9,
        $n = () => {
          let e = Xn / Math.max(1, Zn);
          Math.abs(e - Qn) <= 1e-4 ||
            ((Qn = e),
            p
              .set(Wn, s, {
                ...ie({ fov: g.camera_fov * C, aspect: Qn }),
                tonemap: re,
                antialias: o,
                clearColor: [0.12, 0.2, 0.34, 1],
              })
              .unwrap());
        },
        er = () => {
          let e = Gn.x - X.pos.x,
            t = Gn.z - X.pos.z,
            n = Math.hypot(e, t),
            r = (g.cursor_deadzone / Math.max(1, Xn)) * 24;
          return (
            !qn || n < Math.max(0.25, r) || (Yn = { x: e / n, z: t / n }), Yn
          );
        },
        tr = (e, t) => {
          let n = Bn(),
            r = Math.tan((g.camera_fov * C) / 2),
            i = (e / Math.max(1, Xn)) * 2 - 1,
            a = 1 - (t / Math.max(1, Zn)) * 2,
            o = Hn.pos,
            s = 0.06 - o[1],
            c = Math.sin(n),
            l = Math.cos(n),
            u = c - a * r * l;
          if (Math.abs(u) < 1e-4) return { x: Hn.focus.x, z: Hn.focus.z };
          let ee = (s * (l + a * r * c)) / u,
            te = -s * c - ee * l;
          if (te <= 0.01 || te > 400) return { x: Hn.focus.x, z: Hn.focus.z };
          let ne = i * r * Qn * te;
          return { x: o[0] + ne, z: o[2] + ee };
        },
        nr = (e) => {
          let t = Bn(),
            n = Math.tan((g.camera_fov * C) / 2),
            r = Hn.pos,
            i = e.x - r[0],
            a = 0.06 - r[1],
            o = e.z - r[2],
            s = i,
            c = a * Math.cos(t) - o * Math.sin(t),
            l = -a * Math.sin(t) - o * Math.cos(t);
          if (l <= 0.01) return { x: -999, y: -999, depth: 999 };
          let u = s / (l * n * Qn),
            ee = c / (l * n);
          return { x: (u + 1) * 0.5 * Xn, y: (1 - ee) * 0.5 * Zn, depth: l };
        },
        rr = () => {
          (we = !1), (Te = 0), (Ee = void 0);
          for (let e of [..._n, ...vn]) R(e, 0, -50, 0);
          R(yn, 0, -50, 0),
            Z.state === `pull` && ((Z.state = `idle`), (Z.cooldown = 0.8));
          for (let e of In()) e.state === `pull` && (e.state = `idle`);
        },
        ir = (e) =>
          e.kind === `boss`
            ? Z.active && Z.state !== `dead` && Z.state !== `kneel`
              ? Z.pos
              : void 0
            : In().find((t) => t.id === e.id && t.active && !t.dead)?.pos,
        ar = (e = { kind: `boss` }) => {
          let t = ir(e);
          if (t === void 0) return !1;
          let n = Pt(X.pos, t);
          if (n < g.pull_min_radius) return !1;
          (we = !0),
            (Te = g.time_stop_max),
            (Ne += 1),
            (Ue = 1),
            R(Sn, 0, -50, 0),
            R(Q, 0, -50, 0),
            R(Cn, 0, -50, 0),
            R(wn, 0, -50, 0),
            R(Tn, 0, -50, 0),
            R(En, 0, -50, 0),
            R(__cleaveRangeRing, 0, -50, 0),
            R(__spinRangeRing, 0, -50, 0);
          for (let e of In()) R(e.sector, 0, -50, 0);
          if ((R(mn, 0, -50, 0), R(hn, 0, -50, 0), e.kind === `boss`))
            (Z.state = `pull`), (Z.stateT = 0), (Z.hitDone = !0);
          else {
            let t = In().find((t) => t.id === e.id);
            if (t === void 0) return !1;
            (t.state = `pull`), (t.stateT = 0);
          }
          let r = U(X.pos, t);
          return (
            (Ee = {
              radius: n,
              angle: r,
              targetAngle: r,
              rotating: !1,
              armLeft: g.pull_arm_delay,
              target: e,
            }),
            (b = `化解成功 · 时停 · 选好落点，再按 E 确认牵引`),
            Yt(X.pos, 12, I.hit, F.sphere, 3.2, 0.45, 0.34, 1.4),
            (Se = 0.06),
            !0
          );
        },
        or = (e) => {
          for (let t of In()) {
            if (!t.active || t.state !== `windup`) continue;
            let n = t.judgeTime - e;
            if (!(n < 0 || n > g.parry_window))
              return ar({ kind: `deer`, id: t.id });
          }
          if (!Z.active || Z.hitDone) return !1;
          if (Z.state === `charge_windup`) {
            let t = Z.judgeTime - e;
            if (t >= 0 && t <= g.parry_window) return ar({ kind: `boss` });
          } else if (Z.state === `spin_windup`) {
            let t = Z.judgeTime - e;
            if (t >= 0 && t <= g.parry_window) return ar({ kind: `boss` });
          } else if (Z.state === `slash_windup`) {
            let t = Z.judgeTime - e;
            if (t >= 0 && t <= g.parry_window) return ar({ kind: `boss` });
          } else if (Z.state === `cleave_windup`) {
            let t = Z.judgeTime - e;
            if (t >= 0 && t <= g.parry_window) return ar({ kind: `boss` });
          } else if (Z.state === `blink_leap`) {
            let t = Z.judgeTime - e;
            if (t >= 0 && t <= g.parry_window) return ar({ kind: `boss` });
          }
          return !1;
        },
        sr = () => {
          Ee === void 0 ||
            Ee.rotating ||
            Ee.armLeft > 0 ||
            ((Ee.targetAngle = U({ x: 0, z: 0 }, er())),
            (Ee.rotating = !0),
            (Pe += 1),
            (Te = g.time_stop_max),
            (b = `牵引中 · 松手就摔在落点`));
        },
        $ = (e) => {
          let t = { x: Math.cos(e), z: Math.sin(e) },
            n = { ...Z.pos };
          (Z.pos.x += t.x * g.tether_pull),
            (Z.pos.z += t.z * g.tether_pull),
            It(Z.pos);
          let r =
            Math.hypot(Z.pos.x - n.x, Z.pos.z - n.z) < g.tether_pull - 0.15;
          (Z.state = `stunned`),
            (Z.stunLeft = r ? g.tether_collide_stun : g.tether_stun),
            (Fe += 1),
            rr(),
            (Se = r ? g.hitstop_heavy : g.hitstop_light),
            (b = r
              ? `神撞上圆场边界 · 长硬直 ${g.tether_collide_stun}s`
              : `神被拽偏 ${g.tether_pull}m · 硬直 ${g.tether_stun}s`);
        },
        cr = (e) => {
          if (!we || Ee === void 0) return;
          let t = Ee,
            n = t.target.kind === `deer` ? t.target.id : void 0,
            r =
              n === void 0
                ? void 0
                : In().find((e) => e.id === n && e.active && !e.dead),
            i = ir(t.target);
          if (i === void 0 || (r === void 0 && t.target.kind === `deer`)) {
            rr();
            return;
          }
          if (!t.rotating)
            (t.armLeft = Math.max(0, t.armLeft - e)),
              (t.targetAngle = U({ x: 0, z: 0 }, er()));
          else {
            if (((Te -= e), Te <= 0)) {
              rr(), (b = `时停超时 · 它恢复行动`);
              return;
            }
            if (t.target.kind === `boss` && g.tether_resist) {
              if (
                ((t.angle = ve(
                  t.angle,
                  t.targetAngle,
                  g.pull_angular_speed * C * e,
                )),
                Math.abs(Ft(t.targetAngle - t.angle)) < 0.001)
              )
                $(t.targetAngle);
              else {
                let e = _e(X.pos, t.radius, t.targetAngle);
                R(yn, e.x, k(e.x) + 1, e.z);
              }
            } else if (r !== void 0) {
              let n = g.pull_angular_speed * C * e,
                i = t.angle,
                a = ve(i, t.targetAngle, n),
                o;
              for (let e of ye(i, a, 0.06)) {
                let n = _e(X.pos, t.radius, e);
                for (let t of In())
                  if (
                    t.active &&
                    !t.dead &&
                    t.id !== r.id &&
                    Math.hypot(n.x - t.pos.x, n.z - t.pos.z) < 1.8
                  ) {
                    o = { angle: e, wall: !1 };
                    break;
                  }
                if (o !== void 0) break;
                let i = { x: n.x, z: n.z };
                if ((It(i), Math.hypot(i.x - n.x, i.z - n.z) > 0.08)) {
                  o = { angle: e, wall: !0 };
                  break;
                }
              }
              if (o !== void 0) {
                (t.angle = o.angle),
                  (r.pos = _e(X.pos, t.radius, t.angle)),
                  It(r.pos);
                let e = o.wall;
                (Fe += 1),
                  (Se = g.hitstop_heavy),
                  Yt(r.pos, 16, I.hit, F.sphere, 3, 0.5, 0.6, 3),
                  (r.state = `stunned`),
                  (r.stunLeft = g.tether_collide_stun);
                for (let e of In())
                  e.active &&
                    !e.dead &&
                    e.id !== r.id &&
                    Pt(e.pos, r.pos) < 2.2 &&
                    ((e.state = `stunned`),
                    (e.stunLeft = g.tether_collide_stun));
                Rn(r),
                  rr(),
                  (b = e
                    ? `灵鹿撞上圆场边界 · 眩晕`
                    : `灵鹿撞上同伴 · 双方眩晕`);
                return;
              }
              if (
                ((t.angle = a),
                (r.pos = _e(X.pos, t.radius, t.angle)),
                It(r.pos),
                Rn(r),
                Math.abs(Ft(t.targetAngle - t.angle)) < 0.001)
              ) {
                (r.state = `stunned`),
                  (r.stunLeft = g.tether_collide_stun),
                  Rn(r),
                  rr(),
                  (Se = g.hitstop_light),
                  (b = `牵引落地 · 趁硬直打它`);
                return;
              }
            }
          }
          let a = U(X.pos, i),
            o = t.rotating ? t.targetAngle : a + ge(a, U({ x: 0, z: 0 }, er()));
          for (let e = 0; e < _n.length; e += 1) {
            let n = e / (_n.length - 1),
              r = t.rotating ? t.angle + (o - t.angle) * n : a + (o - a) * n,
              i = _e(X.pos, t.radius, r);
            R(_n[e], i.x, k(i.x) + 0.045, i.z);
          }
          for (let e = 0; e < vn.length; e += 1) {
            let t = (e + 1) / (vn.length + 1);
            R(
              vn[e],
              X.pos.x + (Gn.x - X.pos.x) * t,
              k(X.pos.x) + 0.045,
              X.pos.z + (Gn.z - X.pos.z) * t,
            );
          }
        },
        lr = (e) =>
          !Z.active || Z.state === `dead` || Z.state === `kneel`
            ? !1
            : ((Z.hp = Math.max(0, Z.hp - e)),
              Yt(Z.pos, 4, I.hit, F.sphere, 2.2, 0.24, 0.32, 1.4),
              Z.hp <= 0
                ? ((Z.state = `kneel`),
                  (Z.kneelT = 0),
                  (X.kills += 1),
                  (j = `after`),
                  (N = !0),
                  (b = `神单膝跪地 · 册子滑落 · 兵器留在阶上`),
                  R(Sn, 0, -50, 0),
                  R(Q, 0, -50, 0),
                  R(Cn, 0, -50, 0),
                  R(wn, 0, -50, 0),
                  R(Tn, 0, -50, 0),
                  R(En, 0, -50, 0),
                  R(__cleaveRangeRing, 0, -50, 0),
                  R(__spinRangeRing, 0, -50, 0))
                : Z.phase === 1 &&
                  Z.hp <= g.boss_hp * g.boss_phase2_hp_ratio &&
                  ((Z.phase = 2),
                  (Z.state = `switch`),
                  (Z.switchT = g.boss_switch_time),
                  (b = `他合上册子 · 落点突进要来了`)),
              !0),
        ur = Array.from({ length: 4 }, () => ({
          active: !1,
          x: 0,
          z: 0,
          dir: 0,
          speed: 0,
          life: 0,
          charge: 0,
          root: L(F.sphere, I.spiritGlow, `灵火弹`),
        }));
      for (let e of ur) R(e.root, 0, -50, 0);
      let dr = (e, t) => {
          let n = ur.find((e) => !e.active) ?? ur[0];
          (n.active = !0),
            (n.x = e.x + Math.cos(t) * 0.5),
            (n.z = e.z + Math.sin(t) * 0.5),
            (n.dir = t),
            (n.speed = g.fireball_speed),
            (n.life = 1.8),
            (n.charge = g.fireball_charge),
            kt(n.root, I.spiritGlow),
            At(n.root, F.sphere),
            Ot(n.root, 0.34),
            R(n.root, n.x, k(n.x) + 0.9, n.z),
            Yt(e, 4, I.spiritGlow, F.sphere, 0.9, 0.18, 2.2, 0.8),
            (Ve += 1);
        },
        fr = (e) => {
          if (!we)
            for (let t of ur) {
              if (!t.active) continue;
              if (((t.life -= e), t.charge > 0)) {
                (t.charge -= e),
                  (t.x = X.pos.x + Math.cos(t.dir) * 0.5),
                  (t.z = X.pos.z + Math.sin(t.dir) * 0.5),
                  Ot(
                    t.root,
                    0.34 +
                      0.5 * (1 - t.charge / Math.max(0.01, g.fireball_charge)),
                  ),
                  R(t.root, t.x, k(t.x) + 0.9, t.z),
                  t.charge <= 0 &&
                    Yt(
                      { x: t.x, z: t.z },
                      6,
                      I.spiritGlow,
                      F.sphere,
                      1.6,
                      0.2,
                      3,
                      0.6,
                    );
                continue;
              }
              (t.x += Math.cos(t.dir) * t.speed * e),
                (t.z += Math.sin(t.dir) * t.speed * e),
                R(t.root, t.x, k(t.x) + 0.9, t.z);
              let n = !1,
                r = { x: t.x, z: t.z };
              if (
                (Z.active &&
                  Z.state !== `dead` &&
                  Z.state !== `kneel` &&
                  Pt(r, Z.pos) <= g.fireball_radius + 1 &&
                  (lr(g.fireball_damage), (n = !0)),
                !n)
              ) {
                for (let e of In())
                  if (
                    e.active &&
                    !e.dead &&
                    Pt(r, e.pos) <= g.fireball_radius + 0.9
                  ) {
                    pr(e, g.fireball_damage) && (Le += 1),
                      (b = `灵火命中灵鹿 · ${g.fireball_damage} 伤害`),
                      (n = !0);
                    break;
                  }
              }
              (n ||
                t.life <= 0 ||
                t.x > 104 ||
                t.x < -1 ||
                Math.abs(t.z) > 14) &&
                ((t.active = !1),
                R(t.root, 0, -50, 0),
                n &&
                  Yt(
                    { x: t.x, z: t.z },
                    8,
                    I.spiritGlow,
                    F.sphere,
                    2,
                    0.4,
                    0.5,
                    2,
                  ));
            }
        },
        pr = (e, t) =>
          !e.active || e.dead
            ? !1
            : ((e.hp = Math.max(0, e.hp - t)),
              e.hp <= 0 &&
                ((e.dead = !0),
                (e.state = `dead`),
                (e.deadT = 0),
                zn(e, De.idle),
                Rn(e),
                (X.kills += 1),
                R(e.sector, 0, -50, 0),
                Ln().length === 0 && (b = `两只灵鹿倒下 · 门开了`)),
              !0),
        mr = (e, t) => {
          if (X.state === `dead` || X.state === `dodge`) return !1;
          if (X.defending && X.guardT >= X.guardEnter) {
            let t = e * g.guard_reduce;
            return (
              (X.hp = Math.max(0, X.hp - t)),
              (X.guardT = 0),
              (ze += 1),
              (Ue = Math.max(Ue, 0.4)),
              (b = `格挡 · 减伤，掉 ${Math.round(t)} 点`),
              X.hp <= 0 ? hr() : !0
            );
          }
          return (
            (X.hp = Math.max(0, X.hp - e)),
            (Re += 1),
            X.hp <= 0 ? hr() : ((X.state = `hit`), (X.stateT = 0), !0)
          );
        },
        hr = () => {
          (X.hp = 0),
            (X.state = `dead`),
            (X.stateT = 0),
            (X.deaths += 1),
            (X.maxHp += 10),
            (X.hp = X.maxHp),
            (b = `你死了 · 灵脉把你拉回来 · 上限 +10`),
            (X.pos.x = Ae < 2 ? Math.max(1, X.pos.x - 10) : X.pos.x),
            G(X.pos),
            R(pn, X.pos.x, k(X.pos.x), X.pos.z);
          for (let e of In())
            e.dead ||
              ((e.state = `idle`),
              (e.hp = g.deer_hp),
              (e.stunLeft = 0),
              (e.cooldown = 1),
              (e.pos = e.id === `D1` ? { x: 60, z: -3 } : { x: 60, z: 3 }),
              Rn(e));
          return (
            Z.active &&
              Z.state !== `dead` &&
              Z.state !== `kneel` &&
              ((Z.state = `idle`),
              (Z.hp = g.boss_hp),
              (Z.cooldown = 1),
              (Z.phase = 1),
              (Z.pos = { x: dt, z: 0 }),
              (N = !1),
              R(xn, Z.pos.x, k(Z.pos.x), Z.pos.z)),
            (X.state = `idle`),
            (X.stateT = 0),
            (X.charging = !1),
            (X.chargeT = 0),
            (X.chargeLmbHeld = 0),
            !0
          );
        },
        gr = (e) => {
          (Z.skill = e),
            (Z.stateT = 0),
            (Z.hitDone = !1),
            (Z.lastSkill = e),
            (Be += 1),
            e === `charge`
              ? ((Z.state = `charge_windup`),
                (Z.chargeT = 0),
                (Z.chargeArc = Z.phase === 2 ? 80 : g.charge_arc_start),
                (Z.chargeLocked = !1),
                (Z.lockFace = Z.face),
                (Z.judgeTime = _ + g.charge_max_time),
                (b = `他抬刃了 · 扇区在变宽 · 盯住边界`))
              : e === `spin`
                ? ((Z.state = `spin_windup`),
                  (Z.judgeTime = _ + g.spin_warn),
                  (Z.spinT = 0),
                  (b = `整圆亮起 · 一圈都打 · 出圈或化解`))
                : e === `slash`
                  ? ((Z.state = `slash_windup`),
                    (Z.judgeTime = _ + g.slash_warn),
                    (Z.lockFace = Z.face),
                    (b = `前扇斩 · 这一下能化解`))
                  : e === `cleave`
                    ? ((Z.state = `cleave_windup`),
                      (Z.cleaveT = 0),
                      (Z.cleaveArc = g.cleave_arc_start),
                      (Z.judgeTime = _ + g.cleave_warn),
                      (Z.lockFace = Z.face),
                      (b = `神举刀蓄力 · 扇形预警越来越大 · 看准边界化解`))
                    : e === `blink` &&
                      ((Z.state = `blink_warn`),
                      (Z.blinkTarget = {
                        x: X.pos.x + Math.cos(X.face) * g.blink_offset,
                        z: X.pos.z + Math.sin(X.face) * g.blink_offset,
                      }),
                      It(Z.blinkTarget),
                      (Z.blinkFrom = { ...Z.pos }),
                      (Z.judgeTime = _ + g.blink_warn),
                      (b = `脚下闪了 · 落点在你前方`));
        },
        _r = () => {
          if (Z.phase === 1)
            return (
              [`charge`, `spin`, `cleave`, `slash`].find(
                (e) => e !== Z.lastSkill,
              ) ?? `slash`
            );
          if (Z.lastSkill === `charge` && Math.random() < 0.5) return `spin`;
          let e = [`charge`, `spin`, `slash`, `cleave`, `blink`];
          return e[Math.floor(Math.random() * e.length)];
        },
        vr = (e) => {
          if (!Z.active || we) {
            yr(e);
            return;
          }
          if (Z.state === `dead`) {
            (Z.deadT += e),
              R(Sn, 0, -50, 0),
              R(Q, 0, -50, 0),
              R(Cn, 0, -50, 0),
              R(wn, 0, -50, 0),
              R(Tn, 0, -50, 0),
              R(En, 0, -50, 0),
              R(__cleaveRangeRing, 0, -50, 0),
              R(__spinRangeRing, 0, -50, 0),
              yr(e);
            return;
          }
          let t = Pt(Z.pos, X.pos),
            n = U(Z.pos, X.pos);
          if (
            ((Z.stateT += e),
            (Z.cooldown = Math.max(0, Z.cooldown - e)),
            (Z.blinkCd = Math.max(0, Z.blinkCd - e)),
            Z.state === `kneel`)
          )
            (Z.kneelT += e), (Z.pose.crouch = 1), (Z.pose.armRaise = 0), yr(e);
          else if (Z.state === `switch`) {
            (Z.switchT -= e), (Z.pose.crouch = 1);
            let t = 1 - Math.max(0, Z.switchT) / g.boss_switch_time;
            R(Dn, ct.x, 0.05, ct.z),
              z(Dn, 2 + t * 7, 0.2, 2 + t * 7),
              Z.switchT <= 0 &&
                ((Z.state = `idle`),
                (Z.cooldown = 0.5),
                (Z.pose.crouch = 0),
                R(Dn, 0, -50, 0)),
              yr(e);
          } else if (Z.state === `stunned`)
            (Z.stunLeft -= e),
              (Z.pose.crouch = 0.25),
              (Z.pose.armRaise = 0),
              Z.stunLeft <= 0 &&
                ((Z.state = `idle`), (Z.cooldown = 0.6), (Z.pose.crouch = 0)),
              yr(e);
          else if (Z.state === `pull`) yr(e);
          else if (Z.state === `charge_windup`)
            (Z.chargeT += e),
              (Z.face = Z.lockFace),
              Z.chargeT <= g.charge_start
                ? (Z.chargeArc = Z.phase === 2 ? 80 : g.charge_arc_start)
                : (Z.chargeArc = Math.min(
                    g.charge_arc_max,
                    (Z.phase === 2 ? 80 : g.charge_arc_start) +
                      (Z.chargeT - g.charge_start) * g.charge_arc_grow,
                  )),
              Z.chargeArc >= g.charge_arc_max &&
                !Z.chargeLocked &&
                ((Z.chargeLocked = !0),
                (Z.chargeT = g.charge_max_time - 0.2),
                (Z.judgeTime = _ + 0.2)),
              Z.chargeT >= g.charge_max_time && (Z.judgeTime = _),
              At(Cn, xt(Z.chargeArc)),
              R(Cn, Z.pos.x, 0.06, Z.pos.z),
              Nt(Cn, H(jt(Z.lockFace))),
              z(Cn, g.charge_radius, g.charge_radius, g.charge_radius),
              kt(Cn, Et(Z.judgeTime - _, Z.chargeLocked)),
              (Z.pose.armRaise =
                0.75 + 0.25 * Math.min(1, Z.chargeT / g.charge_max_time)),
              _ >= Z.judgeTime &&
                ((Z.state = `charge_active`),
                (Z.stateT = 0),
                (Z.hitDone = !1),
                R(Cn, 0, -50, 0),
                (Z.pose.armRaise = 0)),
              yr(e);
          else if (Z.state === `charge_active`) {
            if (Z.stateT < 0.25 && !Z.hitDone && t <= g.charge_radius) {
              let e = Ft(U(Z.pos, X.pos) - Z.lockFace);
              Math.abs(e) <= (bt(Z.chargeArc) * C) / 2 &&
                (mr(g.charge_damage, Z.pos), (Z.hitDone = !0));
            }
            Z.stateT >= 0.25 && ((Z.state = `charge_recover`), (Z.stateT = 0)),
              yr(e);
          } else if (Z.state === `charge_recover`)
            Z.stateT >= g.charge_recovery &&
              ((Z.state = `idle`),
              (Z.cooldown = Z.phase === 1 ? g.idle_gap_p1 : g.idle_gap_p2)),
              yr(e);
          else if (Z.state === `spin_windup`) {
            let t = Z.judgeTime - _,
              n = Math.max(0, Math.min(1, 1 - t / g.spin_warn)),
              r = t <= g.parry_window,
              __sMat = Et(t, r);
            R(Tn, Z.pos.x, 0.06, Z.pos.z),
              Nt(Tn, [0.70710678, 0, 0, 0.70710678]),
              z(Tn, g.spin_radius * n, g.spin_radius * n, 0.24),
              kt(Tn, __sMat),
              R(__spinRangeRing, Z.pos.x, 0.05, Z.pos.z),
              Nt(__spinRangeRing, [0.70710678, 0, 0, 0.70710678]),
              z(__spinRangeRing, g.spin_radius, g.spin_radius, 0.16),
              kt(__spinRangeRing, __sMat),
              r
                ? (R(Q, Z.pos.x, 0.09, Z.pos.z),
                  Nt(Q, [0.70710678, 0, 0, 0.70710678]),
                  z(
                    Q,
                    0.9 + 1.4 * Math.max(0, t / g.parry_window),
                    0.9 + 1.4 * Math.max(0, t / g.parry_window),
                    0.16,
                  ))
                : R(Q, 0, -50, 0),
              _ >= Z.judgeTime &&
                ((Z.state = `spin_active`),
                (Z.stateT = 0),
                (Z.hitDone = !1),
                R(Tn, 0, -50, 0),
                R(__spinRangeRing, 0, -50, 0),
                R(Q, 0, -50, 0)),
              yr(e);
          } else if (Z.state === `spin_active`)
            !Z.hitDone &&
              t <= g.spin_radius &&
              (mr(g.spin_damage, Z.pos), (Z.hitDone = !0)),
              Z.stateT >= 0.35 && ((Z.state = `spin_recover`), (Z.stateT = 0)),
              yr(e);
          else if (Z.state === `spin_recover`)
            Z.stateT >= g.spin_recovery &&
              ((Z.state = `idle`),
              (Z.cooldown = Z.phase === 1 ? g.idle_gap_p1 : g.idle_gap_p2)),
              yr(e);
          else if (Z.state === `slash_windup`) {
            let t = Z.judgeTime - _;
            (Z.lockFace = W(
              Z.lockFace,
              n,
              (15 * C * e) / Math.max(0.001, g.slash_warn),
            )),
              (Z.face = Z.lockFace);
            let r = t <= g.parry_window;
            R(Sn, Z.pos.x, 0.06, Z.pos.z),
              Nt(Sn, H(jt(Z.lockFace))),
              z(Sn, g.slash_range, g.slash_range, g.slash_range),
              kt(Sn, Et(t, r)),
              r
                ? (R(Q, Z.pos.x, 0.09, Z.pos.z),
                  z(
                    Q,
                    0.9 + 1.4 * Math.max(0, t / g.parry_window),
                    0.1,
                    0.9 + 1.4 * Math.max(0, t / g.parry_window),
                  ))
                : R(Q, 0, -50, 0),
              _ >= Z.judgeTime &&
                ((Z.state = `slash_active`),
                (Z.stateT = 0),
                (Z.hitDone = !1),
                R(Sn, 0, -50, 0)),
              yr(e);
          } else if (Z.state === `slash_active`) {
            if (Z.stateT < 0.12 && !Z.hitDone && t <= g.slash_range) {
              let e = Ft(U(Z.pos, X.pos) - Z.lockFace);
              Math.abs(e) <= (g.slash_arc * C) / 2 &&
                (mr(g.slash_damage, Z.pos), (Z.hitDone = !0));
            }
            Z.stateT >= 0.12 && ((Z.state = `slash_recover`), (Z.stateT = 0)),
              yr(e);
          } else if (Z.state === `slash_recover`)
            Z.stateT >= g.slash_recovery &&
              ((Z.state = `idle`),
              (Z.cooldown = Z.phase === 1 ? g.idle_gap_p1 : g.idle_gap_p2)),
              yr(e);
          else if (Z.state === `cleave_windup`) {
            let t = Math.max(0, Z.judgeTime - _),
              n = Math.max(0, Math.min(1, 1 - t / g.cleave_warn));
            (Z.cleaveArc = bt(
              g.cleave_arc_start + (g.cleave_arc_max - g.cleave_arc_start) * n,
            )),
              (Z.face = Z.lockFace);
            let r = t <= g.parry_window,
              __cMat = Et(t, r);
            if (
              (At(wn, xt(Z.cleaveArc)),
              R(wn, Z.pos.x, 0.06, Z.pos.z),
              Nt(wn, H(jt(Z.lockFace))),
              z(wn, g.cleave_radius, g.cleave_radius, g.cleave_radius),
              kt(wn, __cMat),
              R(__cleaveRangeRing, Z.pos.x, 0.05, Z.pos.z),
              Nt(__cleaveRangeRing, [0.70710678, 0, 0, 0.70710678]),
              z(__cleaveRangeRing, g.cleave_radius, g.cleave_radius, 0.15),
              kt(__cleaveRangeRing, __cMat),
              r)
            ) {
              let e = 0.9 + 1.4 * Math.max(0, t / g.parry_window);
              R(Q, Z.pos.x, 0.09, Z.pos.z), z(Q, e, 0.1, e);
            } else R(Q, 0, -50, 0);
            (Z.pose.armRaise = 0.85 + 0.15 * n),
              t <= 0 &&
                ((Z.state = `cleave_active`),
                (Z.stateT = 0),
                (Z.hitDone = !1),
                R(wn, 0, -50, 0),
                R(__cleaveRangeRing, 0, -50, 0),
                R(__spinRangeRing, 0, -50, 0),
                R(Q, 0, -50, 0),
                Pr(Z.pos, Z.lockFace, g.cleave_radius, !0),
                Yt(Z.pos, 10, I.hit, F.sphere, 3, 0.35, 0.5, 2),
                (b = `渐扩斩 · 一刀`)),
              yr(e);
          } else if (Z.state === `cleave_active`) {
            if (Z.stateT < 0.16 && !Z.hitDone && t <= g.cleave_radius) {
              let e = Ft(U(Z.pos, X.pos) - Z.lockFace);
              Math.abs(e) <= (Z.cleaveArc * C) / 2 &&
                (mr(g.cleave_damage, Z.pos), (Z.hitDone = !0));
            }
            Z.stateT >= 0.16 && ((Z.state = `cleave_recover`), (Z.stateT = 0)),
              yr(e);
          } else if (Z.state === `cleave_recover`)
            Z.stateT >= g.cleave_recovery &&
              ((Z.state = `idle`),
              (Z.cooldown = Z.phase === 1 ? g.idle_gap_p1 : g.idle_gap_p2)),
              yr(e);
          else if (Z.state === `blink_warn`) {
            let t = Z.judgeTime - _;
            R(En, Z.blinkTarget.x, 0.06, Z.blinkTarget.z),
              Nt(En, [0.70710678, 0, 0, 0.70710678]),
              z(En, g.blink_radius_hit, g.blink_radius_hit, 0.2),
              kt(En, Et(t, !1)),
              _ >= Z.judgeTime &&
                ((Z.state = `blink_leap`),
                (Z.stateT = 0),
                (Z.judgeTime = _ + 0.15 + 0.1),
                R(En, 0, -50, 0)),
              yr(e);
          } else if (Z.state === `blink_leap`) {
            let t = Math.min(1, Z.stateT / 0.15);
            (Z.pos.x = Z.blinkFrom.x + (Z.blinkTarget.x - Z.blinkFrom.x) * t),
              (Z.pos.z = Z.blinkFrom.z + (Z.blinkTarget.z - Z.blinkFrom.z) * t),
              Z.stateT >= 0.15 &&
                ((Z.state = `blink_active`), (Z.stateT = 0), (Z.hitDone = !1)),
              yr(e);
          } else if (Z.state === `blink_active`)
            Z.stateT < 0.12 &&
              !Z.hitDone &&
              t <= g.blink_radius_hit &&
              (mr(g.blink_damage, Z.pos), (Z.hitDone = !0)),
              Z.stateT >= 0.12 && ((Z.state = `blink_recover`), (Z.stateT = 0)),
              yr(e);
          else if (Z.state === `blink_recover`)
            Z.stateT >= g.blink_recovery &&
              ((Z.state = `idle`),
              (Z.cooldown = Z.phase === 1 ? g.idle_gap_p1 : g.idle_gap_p2)),
              yr(e);
          else {
            if (((Z.face = W(Z.face, n, g.boss_turn_speed * C * e)), t > 3)) {
              let t = g.boss_move_speed * e;
              (Z.pos.x += Math.cos(n) * t),
                (Z.pos.z += Math.sin(n) * t),
                It(Z.pos),
                On?.(y.walk);
            } else On?.(y.idle);
            Z.cooldown <= 0 && gr(_r()), yr(e);
          }
        },
        yr = (e) => {
          if (Z.state === `kneel` || Z.state === `dead`) {
            R(xn, Z.pos.x, k(Z.pos.x) - 0.45, Z.pos.z), V(xn, jt(Z.face));
            let e = 2.2 * 0.8;
            z(xn, e, e, e), y.fall, On?.(y.fall, !0);
            return;
          }
          let t = Z.pose.crouch * 0.3;
          R(xn, Z.pos.x, k(Z.pos.x) - t, Z.pos.z), V(xn, jt(Z.face));
          let n = 2.2 * (1 - t * 0.25);
          z(xn, n, n, n);
          let r = y.idle;
          Z.state === `charge_windup` ||
          Z.state === `spin_windup` ||
          Z.state === `slash_windup` ||
          Z.state === `cleave_windup` ||
          Z.state === `blink_warn`
            ? (r = y.block)
            : Z.state === `charge_active` ||
                Z.state === `spin_active` ||
                Z.state === `slash_active` ||
                Z.state === `cleave_active` ||
                Z.state === `blink_active`
              ? (r = y.attack)
              : Z.state === `stunned`
                ? (r = y.hit)
                : Z.state === `pull` && (r = y.fall),
            On?.(r, !1);
        },
        br = (e, t) => {
          if (e.dead) {
            e.deadT < 0.6 && ((e.deadT += t), Rn(e));
            return;
          }
          if (!e.active || we) return;
          let n = U(e.pos, X.pos),
            r = Pt(e.pos, X.pos);
          if (
            ((e.stateT += t),
            (e.cooldown = Math.max(0, e.cooldown - t)),
            e.state === `stunned`)
          )
            (e.stunLeft -= t),
              e.stunLeft <= 0 && ((e.state = `idle`), (e.cooldown = 1)),
              zn(e, De.idle),
              Rn(e);
          else if (e.state === `pull`) Rn(e);
          else if (e.state === `windup`) {
            (e.face = e.lockFace), zn(e, De.idle);
            let t = e.judgeTime - _,
              n = t <= g.parry_window;
            if (
              (R(e.sector, e.pos.x, 0.06, e.pos.z),
              Nt(e.sector, H(jt(e.lockFace))),
              z(e.sector, 2.2, 2.2, 2.2),
              kt(e.sector, Et(t, n)),
              _ >= e.judgeTime &&
                ((e.state = `active`),
                (e.stateT = 0),
                R(e.sector, 0, -50, 0),
                r <= 2.2))
            ) {
              let t = Ft(U(e.pos, X.pos) - e.lockFace);
              Math.abs(t) <= (180 * C) / 2 && mr(g.deer_damage, e.pos);
            }
            Rn(e);
          } else if (e.state === `active` || e.state === `recover`)
            e.stateT >= 0.5 &&
              ((e.state = `idle`), (e.cooldown = g.deer_interval)),
              zn(e, De.idle),
              Rn(e);
          else {
            if (((e.face = W(e.face, n, 200 * C * t)), r > 2.2)) {
              let i = r > 6,
                a = (i ? g.deer_speed : g.deer_speed * 0.55) * t;
              (e.pos.x += Math.cos(n) * a),
                (e.pos.z += Math.sin(n) * a),
                It(e.pos),
                zn(e, i ? De.trot : De.walk);
            } else zn(e, De.idle);
            e.cooldown <= 0 &&
              r <= 2.8 &&
              ((e.state = `windup`),
              (e.judgeTime = _ + g.deer_warn),
              (e.lockFace = e.face),
              (e.stateT = 0)),
              Rn(e);
          }
        },
        xr = () => (j === `pre` ? nt : rt),
        Sr = () => {
          (Ze = !1),
            (P = 0),
            (__l3LT = 0),
            (__l3GT = 0),
            j === `pre`
              ? ((A = !0),
                (Z.active = !0),
                (Z.state = `idle`),
                (Z.cooldown = 1),
                (b = `话不投机 · 拔刀相向`))
              : ((M = !0),
                (gt = g.after_still_time),
                (b = `静场 · 谁也没说话`));
        },
        Cr = (e, adv) => {
          let t = xr();
          if (gt > 0) {
            (gt = Math.max(0, gt - e)),
              gt <= 0 &&
                !_t &&
                ((_t = !0), (b = `阶上的兵器亮了一次 · 按 R 取兵器`));
            return;
          }
          if (mt > 0) {
            if (adv) {
              mt = 0;
              return;
            }
            mt = Math.max(0, mt - e);
            return;
          }
          let n = t[S];
          if (n === void 0) {
            Sr();
            return;
          }
          let r = n.text.length;
          if (adv) {
            if (E < r) {
              E = r;
              return;
            }
            (P = 0), (__l3LT = 0), (__l3GT = 0);
            if (S >= t.length - 1) {
              Sr();
              return;
            }
            (S += 1),
              (E = 0),
              j === `pre` &&
                S === 3 &&
                ((ht = !0),
                (mt = g.book_closeup_time),
                (b = `他把册子转过来 · 一页密密的横线`));
            return;
          }
          __l3LT += e;
          if (E < r) {
            E = Math.min(r, E + e * g.dialogue_type_speed);
            return;
          }
          __l3GT += e;
          let __vBusy =
            __vState3.key === `l3_` + j + `_` + S &&
            __vState3.busy &&
            __l3LT < (n.vdur ?? 0) + 3.0;
          let waitNeed = Math.max(
            g.dialogue_gap - __l3GT,
            (n.vdur ?? 0) + 0.4 - __l3LT,
          );
          P = Math.max(__vBusy ? 0.15 : 0, waitNeed);
          if (P > 0) return;
          (__l3LT = 0), (__l3GT = 0);
          if (S >= t.length - 1) {
            Sr();
            return;
          }
          (S += 1),
            (E = 0),
            j === `pre` &&
              S === 3 &&
              ((ht = !0),
              (mt = g.book_closeup_time),
              (b = `他把册子转过来 · 一页密密的横线`));
        },
        wr = (e) => {
          !Ze &&
            e &&
            (j === `pre` &&
            Z.state === `dormant` &&
            Pt(X.pos, Z.pos) <= g.dialog_range
              ? ((Ze = !0),
                (S = 0),
                (E = 0),
                (P = 0),
                (__l3LT = 0),
                (__l3GT = 0),
                (mt = 0),
                (ht = !1),
                (b = `神低头划了一道 · 没抬眼`))
              : j === `after` &&
                Z.state === `kneel` &&
                !M &&
                Z.kneelT >= g.kneel_wait &&
                Pt(X.pos, Z.pos) <= g.dialog_range &&
                ((Ze = !0),
                (S = 0),
                (E = 0),
                (P = 0),
                (__l3LT = 0),
                (__l3GT = 0),
                (b = `神跪坐`)));
        },
        Tr = () => {
          Ye ||
            ((Xe = g.gate_open_time),
            (Ye = !0),
            (Ve += 1),
            (b = `封印烧尽 · 门从中缝分开`),
            Yt({ x: ut, z: 0 }, 20, I.spiritGlow, F.sphere, 3, 0.6, 0.7, 3));
        },
        Er = (e) => {
          if (!Ye) {
            let e = 1 + Math.sin(_ * 2.5) * 0.06;
            z($t, 0.55 * e, 4.1, 5.6 * e);
          } else if (Xe > 0) {
            Xe -= e;
            let t = 1 - Xe / g.gate_open_time;
            z(Qt, 0.45 * (1 - t), 4 * (1 - t), 5.4 * (1 - t)),
              z($t, 0.55 * (1 - t), 4.1 * (1 - t), 5.6 * (1 - t)),
              Xe <= 0 && (R(Qt, 0, -50, 0), R($t, 0, -50, 0));
          }
        },
        Dr = (e) => {
          !yt &&
            e &&
            _t &&
            Pt(X.pos, { x: 97.5, z: 0 }) <= g.dialog_range &&
            ((yt = !0),
            (X.weapon = !0),
            R(fn, 0, -50, 0),
            (b = `取到神之兵 · 长按左键蓄力 · 松手横扫`));
        },
        Or = (e) => {
          (X.state = `attack`),
            (X.stateT = 0),
            (X.attackIndex = e),
            (X.comboQueued = !1),
            (X.hitDone = !1),
            (X.attackLunge = 0);
          let t = er();
          (X.face = Math.atan2(t.z, t.x)),
            V(pn, jt(X.face)),
            (X.attackFace = X.face);
        },
        kr = () => {
          let e = v.idle;
          X.state === `attack`
            ? (e = v.attack)
            : X.defending
              ? (e = v.block)
              : X.state === `hit`
                ? (e = v.hit)
                : X.state === `dead`
                  ? (e = v.fall)
                  : Math.hypot(
                      X.pos.x - X.dodgeFrom.x,
                      X.pos.z - X.dodgeFrom.z,
                    ) > 0.01 &&
                    X.state === `idle` &&
                    (e = v.idle),
            e !== Ge && ((Ge = e), bn?.(e));
        },
        Ar = !1,
        jr = () => {
          let e = _;
          for (qe.push(e); qe.length > 0 && e - qe[0] > g.guard_spam_window; )
            qe.shift();
          return (
            qe.length >= g.guard_spam_max
              ? ((qe.length = 0),
                (Je = 0),
                (x = g.guard_lock_time),
                (b = `连按 E · 防御锁死`))
              : (Je = Math.min(g.guard_spam_max - 1, Je + 1)),
            g.guard_enter + Je * g.guard_warmup_step
          );
        },
        Mr = (e, t) => {
          let n =
              Number(
                t.keyboard.downCode(`KeyD`) ||
                  t.keyboard.downCode(`ArrowRight`),
              ) -
              Number(
                t.keyboard.downCode(`KeyA`) || t.keyboard.downCode(`ArrowLeft`),
              ),
            r =
              Number(
                t.keyboard.downCode(`KeyS`) || t.keyboard.downCode(`ArrowDown`),
              ) -
              Number(
                t.keyboard.downCode(`KeyW`) || t.keyboard.downCode(`ArrowUp`),
              ),
            i = t.mouse?.justPressed(0) ?? !1,
            a = t.mouse?.button(0) ?? !1,
            o = t.keyboard.justPressedCode(`Space`),
            s = t.keyboard.justPressedCode(`KeyE`),
            c = t.keyboard.justPressedCode(`KeyR`),
            l = t.keyboard.justPressedCode(`KeyF`);
          if (
            ((Ar = t.keyboard.downCode(`KeyE`)),
            (vt = Math.max(0, vt - e)),
            (Ze || gt > 0) &&
              (Cr(e, Ze && (i || o)),
              (X.defending = !1),
              R(mn, 0, -50, 0),
              R(hn, 0, -50, 0),
              kr(),
              Ze || gt > 0))
          )
            return;
          if (
            ((Ae = et.findIndex((e) => X.pos.x >= e.start && X.pos.x < e.end)),
            Ae < 0 && (Ae = et.length - 1),
            !Ye &&
              l &&
              vt <= 0 &&
              Pt(X.pos, { x: ut, z: 0 }) <= 8 &&
              (Tr(), (vt = g.fireball_cooldown)),
            l && Ye && vt <= 0)
          ) {
            let e = er();
            dr(X.pos, Math.atan2(e.z, e.x)), (vt = g.fireball_cooldown);
          }
          if (
            (!Z.active &&
              X.pos.x >= 68 &&
              j === `pre` &&
              !A &&
              ((Z.active = !1), (b = `神站在广场另一侧 · 走近按 R 交谈`)),
            wr(c),
            j === `after` && wr(c),
            Dr(c),
            we)
          ) {
            s && sr(), cr(e), kr();
            return;
          }
          if (x > 0) {
            (x -= e),
              (X.defending = !1),
              (X.guardFade = 0),
              R(mn, 0, -50, 0),
              R(hn, 0, -50, 0);
            return;
          }
          if (s && X.state !== `attack` && X.state !== `dodge` && or(_)) {
            (qe.length = 0), (Je = 0);
            return;
          }
          let u = X.state === `idle` || X.state === `hit`;
          if (
            (s && u && (X.guardEnter = jr()),
            (X.defending = Ar && u && x <= 0),
            X.defending ? ((X.guardT += e), (Ge = `block`)) : (X.guardT = 0),
            (X.guardFade = X.defending ? 0.2 : Math.max(0, X.guardFade - e)),
            We === `follow` && X.state === `idle` && !X.defending)
          ) {
            let t = er();
            X.face = W(
              X.face,
              Math.atan2(t.z, t.x),
              g.player_turn_speed * C * e,
            );
          } else if (X.defending) {
            let t = er();
            X.face = W(
              X.face,
              Math.atan2(t.z, t.x),
              g.guard_turn_speed * C * e,
            );
          }
          if (
            (V(pn, jt(X.face)),
            o && X.state === `idle` && X.dodgeCd <= 0 && !X.defending)
          ) {
            let e = Math.hypot(n, r),
              t = e > 0 ? n / e : Math.cos(X.face),
              i = e > 0 ? r / e : Math.sin(X.face);
            (X.dodgeFrom = { ...X.pos }),
              (X.dodgeTo = {
                x: X.pos.x + t * g.dodge_distance,
                z: X.pos.z + i * g.dodge_distance,
              }),
              G(X.dodgeTo),
              (X.state = `dodge`),
              (X.stateT = 0),
              (X.dodgeCd = g.dodge_cd),
              Yt(X.pos, 6, I.arenaLine, F.sphere, 0.45, 0.24, 0.16, 0.6);
          }
          let ee = () => {
            if (X.state === `idle`) Or(0);
            else if (X.state === `attack`) {
              let e =
                g.attack_windup[X.attackIndex] +
                g.attack_judge[X.attackIndex] +
                g.attack_recover[X.attackIndex];
              X.stateT >= e - g.combo_window &&
                X.attackIndex < 2 &&
                (X.comboQueued = !0);
            }
          };
          if (X.weapon) {
            if (((X.sweepCd = 0), a && !X.defending)) {
              if (
                ((X.chargeLmbHeld += e),
                X.chargeLmbHeld >= g.charge_start_delay)
              ) {
                X.charging || ((X.charging = !0), (X.chargeT = 0)),
                  (X.chargeT += e);
                let __aim = er();
                (X.face = W(
                  X.face,
                  Math.atan2(__aim.z, __aim.x),
                  g.guard_turn_speed * C * e,
                )),
                  V(pn, jt(X.face));
                let t = g.sweep_move_speed * e;
                (X.pos.x += n * t),
                  (X.pos.z += r * t),
                  G(X.pos),
                  R(pn, X.pos.x, k(X.pos.x), X.pos.z);
              }
            } else if (X.charging) {
              let e = Math.min(1, X.chargeT / g.charge_full_time),
                t = 120 + (g.sweep_arc - 120) * e,
                n = 4 + (g.sweep_range - 4) * e,
                r = g.sweep_damage * (0.5 + 0.5 * e),
                __aim = er(),
                i = Math.atan2(__aim.z, __aim.x);
              (X.face = i), (X.attackFace = i), V(pn, jt(X.face));
              (Ie += 1), (He += 1), Pr(X.pos, i, n, !0);
              for (let e of In())
                e.active &&
                  !e.dead &&
                  (Pt(X.pos, e.pos) > n ||
                    Math.abs(Ft(U(X.pos, e.pos) - i)) > (t * C) / 2 ||
                    (pr(e, r) && (Le += 1)));
              Z.active &&
                Z.state !== `dead` &&
                Z.state !== `kneel` &&
                Pt(X.pos, Z.pos) <= n + 1 &&
                Math.abs(Ft(U(X.pos, Z.pos) - i)) <= (t * C) / 2 &&
                lr(r) &&
                (Le += 1),
                (X.charging = !1),
                (X.chargeT = 0),
                (X.chargeLmbHeld = 0),
                (X.sweepCd = g.sweep_cooldown),
                (b = `神之兵 · 横扫 ${Math.round(t)}° / ${n.toFixed(1)}m`);
            } else
              X.chargeLmbHeld > 0 && !a && !X.defending
                ? (ee(), (X.chargeLmbHeld = 0))
                : a || (X.chargeLmbHeld = 0);
          }
          if (
            (i && !X.defending && !X.charging && !X.weapon && ee(),
            X.state === `attack`)
          ) {
            let t = X.attackIndex,
              n = g.attack_windup[t],
              r = n + g.attack_judge[t] + g.attack_recover[t];
            X.stateT += e;
            let i = Math.min(1, X.stateT / Math.max(0.001, n)),
              a = g.attack_lunge[t] * i - X.attackLunge;
            if (
              ((X.attackLunge = g.attack_lunge[t] * i),
              (X.pos.x += Math.cos(X.attackFace) * a),
              (X.pos.z += Math.sin(X.attackFace) * a),
              G(X.pos),
              X.stateT >= n && !X.hitDone)
            ) {
              X.hitDone = !0;
              let e = X.attackFace;
              (Ie += 1), (He += 1), Pr(X.pos, e, g.attack_range[t], t === 2);
              for (let n of In())
                n.active &&
                  !n.dead &&
                  (Pt(X.pos, n.pos) > g.attack_range[t] + 0.45 ||
                    Math.abs(Ft(U(X.pos, n.pos) - e)) >
                      (g.attack_arc[t] * C) / 2 ||
                    (pr(n, g.attack_damage[t]) &&
                      ((Le += 1),
                      (Se = t === 2 ? g.hitstop_heavy : g.hitstop_light))));
              Z.active &&
                Z.state !== `dead` &&
                Z.state !== `kneel` &&
                Pt(X.pos, Z.pos) <= g.attack_range[t] + 1.4 &&
                Math.abs(Ft(U(X.pos, Z.pos) - e)) <=
                  (g.attack_arc[t] * C) / 2 &&
                lr(g.attack_damage[t]) &&
                ((Le += 1), (Se = t === 2 ? g.hitstop_heavy : g.hitstop_light));
            }
            X.stateT >= r &&
              (X.comboQueued && X.attackIndex < 2
                ? Or(X.attackIndex + 1)
                : ((X.state = `idle`), (X.stateT = 0), (X.attackIndex = 0)));
          } else if (X.state === `dodge`) {
            X.stateT += e;
            let t = Math.min(1, X.stateT / g.dodge_duration),
              n = 1 - (1 - t) * (1 - t);
            (X.pos.x = X.dodgeFrom.x + (X.dodgeTo.x - X.dodgeFrom.x) * n),
              (X.pos.z = X.dodgeFrom.z + (X.dodgeTo.z - X.dodgeFrom.z) * n),
              t >= 1 && ((X.state = `idle`), (X.stateT = 0));
          } else if (X.state === `hit`)
            (X.stateT += e),
              X.stateT >= 0.3 && ((X.state = `idle`), (X.stateT = 0));
          else if (X.state !== `dead`) {
            if (n !== 0 || r !== 0) {
              let t = Math.hypot(n, r),
                i =
                  g.player_move_speed * (X.defending ? g.guard_move_ratio : 1);
              (X.pos.x += (n / t) * i * e),
                (X.pos.z += (r / t) * i * e),
                G(X.pos),
                We === `free` &&
                  !X.defending &&
                  ((X.face = W(X.face, Math.atan2(r, n), 220 * C * e)),
                  V(pn, jt(X.face))),
                bn?.(v.walk);
            } else bn?.(v.idle);
          }
          X.dodgeCd = Math.max(0, X.dodgeCd - e);
          let te = X.defending && X.guardT >= X.guardEnter,
            ne = X.defending && !te,
            re = X.defending || X.guardFade > 0;
          if (X.charging) {
            let e = 0.7 + Math.min(1, X.chargeT / g.charge_full_time) * 2.1;
            R(mn, 0, -50, 0),
              R(hn, X.pos.x, k(X.pos.x) + 0.14, X.pos.z),
              z(hn, e, 0.1, e),
              kt(hn, I.gold);
          } else if (re) {
            let e = X.defending ? 1 : X.guardFade / 0.2,
              t = 1.4 * e + 0.1;
            kt(mn, ne ? I.ghost : I.guard),
              R(mn, X.pos.x, k(X.pos.x) + 0.35, X.pos.z),
              Nt(mn, H(jt(X.face))),
              z(mn, t, t, t),
              R(hn, X.pos.x, k(X.pos.x) + 0.12, X.pos.z),
              z(hn, 0.62 * e, 0.12, 0.62 * e);
          } else R(mn, 0, -50, 0), R(hn, 0, -50, 0);
          let ie = 0.26,
            ae = k(Gn.x) + 0.05;
          R(gn[0], Gn.x, ae, Gn.z),
            R(gn[1], Gn.x, ae, Gn.z - ie),
            R(gn[2], Gn.x, ae, Gn.z + ie),
            R(gn[3], Gn.x + ie, ae, Gn.z),
            R(gn[4], Gn.x - ie, ae, Gn.z),
            X.pos.x >= 102 &&
              !je &&
              ((je = !0), (Me = 1), (b = `走向内殿 · 前往第四关`)),
            je &&
              ((Me = Math.max(0, Me - e * 0.5)), Me <= 0 && f?.onCleared?.()),
            R(pn, X.pos.x, k(X.pos.x), X.pos.z),
            kr();
        },
        Nr = Array.from({ length: 6 }, () => ({
          root: L(F.slash, I.slashHot, `刀光`),
          active: !1,
          t: 0,
          duration: 0.24,
          base: 1.8,
        })),
        Pr = (e, t, n, r) => {
          let i = Nr.find((e) => !e.active) ?? Nr[0];
          (i.active = !0),
            (i.t = 0),
            (i.duration = r ? 0.32 : 0.22),
            (i.base = n * (r ? 1.15 : 0.95)),
            kt(i.root, r ? I.slashCore : I.slashHot),
            R(i.root, e.x, r ? 0.66 : 0.8, e.z),
            Nt(i.root, H(jt(t))),
            Ot(i.root, i.base);
        },
        Fr = (e) => {
          for (let t of Nr) {
            if (!t.active) continue;
            if (((t.t += e), t.t >= t.duration)) {
              (t.active = !1), R(t.root, 0, -50, 0);
              continue;
            }
            let n = 1 - t.t / t.duration;
            Ot(t.root, t.base * (0.35 + 0.65 * n));
          }
        },
        Ir = (e) => {
          let t = X.pos.x,
            n = X.pos.z,
            r = 1 - Math.exp(-e / Math.max(0.001, g.camera_damping));
          (Hn.focus.x += (t - Hn.focus.x) * r),
            (Hn.focus.z += (n - Hn.focus.z) * r);
          let i = Vn();
          (Hn.pos = [
            Hn.focus.x,
            Math.sin(Bn()) * i,
            Hn.focus.z + Math.cos(Bn()) * i,
          ]),
            p.set(Wn, se, { pos: [...Hn.pos], quat: Un() }).unwrap(),
            __pxEnv3.updateSky(
              Hn.focus.x,
              Hn.focus.z,
              k(Hn.focus.x),
              Hn.pos,
              Bn(),
            );
        },
        Lr = () =>
          tt.map((e) => ({
            id: e.id,
            near: Pt(X.pos, { x: e.x, z: e.z }) <= g.gate_hint_range,
            text: e.text,
          })),
        Rr = () => {
          (Oe += 1),
            Oe % 3 == 0 &&
              (h?.postMessage({
                channel: at,
                kind: `state`,
                state: {
                  chapter: `level3`,
                  title: `第三关 · 南天门·神`,
                  hp: Math.max(0, Math.round(X.hp)),
                  maxHp: X.maxHp,
                  x: Number(X.pos.x.toFixed(1)),
                  length: 104,
                  stage: et[Ae]?.id ?? `S0`,
                  stageName: et[Ae]?.name ?? ``,
                  teach: et[Ae]?.teach ?? ``,
                  dodgeCd: Number(X.dodgeCd.toFixed(2)),
                  dodgeMax: g.dodge_cd,
                  combo: X.state === `attack` ? X.attackIndex + 1 : 0,
                  frozen: we,
                  freezeLeft: Math.max(0, Te),
                  freezeMax: g.time_stop_max,
                  pulling: Ee?.rotating ?? !1,
                  defending: X.defending,
                  guardStacks: Je,
                  guardLocked: x > 0,
                  guardLockLeft: Math.max(0, x),
                  guardWarmup: X.defending && X.guardT < X.guardEnter,
                  gateOpen: Ye,
                  deer: Ln().map((e) => ({
                    id: e.id,
                    hp: Math.max(0, Math.round(e.hp)),
                    state: e.state,
                  })),
                  boss: {
                    name: `神`,
                    hp: Math.max(0, Math.round(Z.hp)),
                    maxHp: g.boss_hp,
                    state: Z.state,
                    phase: Z.phase,
                    active: Z.active,
                    stagger: Z.state === `stunned`,
                  },
                  bossVisible: Z.active,
                  dialogueActive: Ze,
                  dialogueIndex: S,
                  dialoguePhase: j,
                  dialogueLine: Ze
                    ? j === `pre`
                      ? (nt[S]?.text ?? ``)
                      : (rt[S]?.text ?? ``)
                    : ``,
                  dialogueSpeaker: Ze
                    ? j === `pre`
                      ? (nt[S]?.speaker ?? `boss`)
                      : (rt[S]?.speaker ?? `boss`)
                    : `boss`,
                  dialogueEmotion: Ze
                    ? j === `pre`
                      ? (nt[S]?.emotion ?? `calm`)
                      : (rt[S]?.emotion ?? `calm`)
                    : `calm`,
                  dialogueChars: Math.floor(E),
                  dialogueTotal: Ze
                    ? j === `pre`
                      ? (nt[S]?.text.length ?? 0)
                      : (rt[S]?.text.length ?? 0)
                    : 0,
                  dialogueDone: A,
                  dialogueTotalLines: j === `pre` ? nt.length : rt.length,
                  dialogueAuto: !0,
                  dialogueGapLeft: Number(P.toFixed(2)),
                  bookCloseup: mt > 0,
                  bookTurned: ht,
                  dialogueLookingDown: j === `pre` && (Ze || mt > 0 || P > 0),
                  afterStillLeft: Number(gt.toFixed(2)),
                  kneelReady: Z.state === `kneel` && Z.kneelT >= g.kneel_wait,
                  afterTalkReady:
                    j === `after` &&
                    Z.state === `kneel` &&
                    Z.kneelT >= g.kneel_wait &&
                    !M &&
                    !Ze &&
                    Pt(X.pos, Z.pos) <= g.dialog_range + 6,
                  weaponReady: _t,
                  charging: X.charging,
                  sweepCd: Number(X.sweepCd.toFixed(2)),
                  cinematic: !1,
                  canTalk:
                    (j === `pre` &&
                      Z.state === `dormant` &&
                      Pt(X.pos, Z.pos) <= g.dialog_range) ||
                    (j === `after` &&
                      Z.state === `kneel` &&
                      !M &&
                      Z.kneelT >= g.kneel_wait &&
                      Pt(X.pos, Z.pos) <= g.dialog_range),
                  canPickWeapon:
                    !yt && _t && Pt(X.pos, { x: 97.5, z: 0 }) <= g.dialog_range,
                  fireUnlocked: !0,
                  fireSlotSeen: !1,
                  weaponPicked: yt,
                  inscriptions: Lr(),
                  status: b,
                  parryCount: Ne,
                  pullCount: Pe,
                  collisionCount: Fe,
                  swingCount: Ie,
                  attackHitCount: Le,
                  playerHurtCount: Re,
                  guardHitCount: ze,
                  bossSkillCount: Be,
                  fireballCount: Ve,
                  meleeSwingCount: He,
                  deaths: X.deaths,
                  kills: X.kills,
                  cleared: je,
                  fadeOut: Math.max(0, Me),
                  config: {
                    parry_window: g.parry_window,
                    guard_arc: g.guard_arc,
                    boss_hp: g.boss_hp,
                    charge_arc_max: g.charge_arc_max,
                    spin_radius: g.spin_radius,
                    blink_radius_hit: g.blink_radius_hit,
                    deer_damage: g.deer_damage,
                    guard_reduce: g.guard_reduce,
                    attack_damage_3: g.attack_damage[2],
                    player_move_speed: g.player_move_speed,
                  },
                  aimMode: We,
                  flash: Ue,
                  flashTint: Ke,
                  checklist: it,
                },
              }),
              (Ue = Math.max(0, Ue - 0.12)),
              (Ke = Math.max(0, Ke - 0.02)));
        },
        zr = (e) => {
          let t = e.data;
          if (t?.channel === at) {
            if (
              (t.kind === `viewport` &&
                typeof t.width == `number` &&
                typeof t.height == `number` &&
                ((Xn = Math.max(1, t.width)),
                (Zn = Math.max(1, t.height)),
                $n()),
              t.kind === `pointer` &&
                typeof t.x == `number` &&
                typeof t.y == `number` &&
                ((Jn = { x: t.x, y: t.y }), (qn = !0)),
              t.kind === `tune` && t.tunables !== void 0)
            ) {
              for (let [e, n] of Object.entries(t.tunables))
                typeof n == `number` && e in g && (g[e] = n);
              let e = t.tunables.boss_hp;
              typeof e == `number` &&
                ((Z.hp = Math.max(0, Math.min(g.boss_hp, e))),
                Z.hp <= 0 &&
                  Z.active &&
                  Z.state !== `dead` &&
                  Z.state !== `kneel` &&
                  ((Z.state = `kneel`),
                  (Z.kneelT = 0),
                  (j = `after`),
                  (gt = 0),
                  (_t = !1)));
            }
            t.kind === `aim` &&
              (t.aimMode === `free` || t.aimMode === `follow`) &&
              (We = t.aimMode),
              t.kind === `voice-state` &&
                (__vState3 = { key: t.key || ``, busy: !!t.busy });
          }
        };
      h?.addEventListener(`message`, zr), h?.start();
      let Br = [];
      (globalThis.__chapter = () => `level3`),
        (globalThis.__parry = {
          snapshot: () => ({
            level: `level3`,
            stage: et[Ae]?.id,
            x: Number(X.pos.x.toFixed(2)),
            z: Number(X.pos.z.toFixed(2)),
            hp: Math.round(X.hp),
            maxHp: X.maxHp,
            state: X.state,
            defending: X.defending,
            gateOpen: Ye,
            weaponPicked: yt,
            attackDamage: [...g.attack_damage],
            attackRange: [...g.attack_range],
            guardArc: g.guard_arc,
            guardStacks: Je,
            guardLocked: x > 0,
            boss: {
              hp: Math.round(Z.hp),
              state: Z.state,
              phase: Z.phase,
              x: Number(Z.pos.x.toFixed(1)),
              z: Number(Z.pos.z.toFixed(1)),
              remain:
                Z.state.includes(`windup`) || Z.state === `blink_leap`
                  ? Number((Z.judgeTime - _).toFixed(3))
                  : -1,
              skill: Z.skill,
              chargeArc: Number(Z.chargeArc.toFixed(1)),
              cleaveArc: Number(Z.cleaveArc.toFixed(1)),
              arenaExitOpen: N,
              warnFlash: Tt,
            },
            deer: Ln().map((e) => ({
              id: e.id,
              hp: Math.round(e.hp),
              state: e.state,
              x: Number(e.pos.x.toFixed(1)),
              z: Number(e.pos.z.toFixed(1)),
              remain:
                e.state === `windup`
                  ? Number((e.judgeTime - _).toFixed(3))
                  : -1,
            })),
            frozen: we,
            pulling: Ee?.rotating ?? !1,
            pullTarget: Ee?.target ?? null,
            dialogueActive: Ze,
            dialogueIndex: S,
            dialogueDone: A,
            dialoguePhase: j,
            afterDialogueDone: M,
            dialogueChars: Number(E.toFixed(1)),
            dialogueLine: Ze
              ? j === `pre`
                ? (nt[S]?.text ?? ``)
                : (rt[S]?.text ?? ``)
              : ``,
            dialogueGapLeft: Number(P.toFixed(2)),
            bookCloseup: mt > 0,
            bookTurned: ht,
            afterStillLeft: Number(gt.toFixed(2)),
            weaponReady: _t,
            weaponEquipped: X.weapon,
            charging: X.charging,
            sweepCd: Number(X.sweepCd.toFixed(2)),
            kneelReady: Z.state === `kneel` && Z.kneelT >= g.kneel_wait,
            afterTalkReady:
              j === `after` &&
              Z.state === `kneel` &&
              Z.kneelT >= g.kneel_wait &&
              !M &&
              !Ze &&
              Pt(X.pos, Z.pos) <= g.dialog_range + 6,
            canTalk:
              (j === `pre` &&
                Z.state === `dormant` &&
                Pt(X.pos, Z.pos) <= g.dialog_range) ||
              (j === `after` &&
                Z.state === `kneel` &&
                !M &&
                Z.kneelT >= g.kneel_wait &&
                Pt(X.pos, Z.pos) <= g.dialog_range),
            canPickWeapon:
              !yt && _t && Pt(X.pos, { x: 97.5, z: 0 }) <= g.dialog_range,
            parryCount: Ne,
            pullCount: Pe,
            collisionCount: Fe,
            swingCount: Ie,
            attackHitCount: Le,
            playerHurtCount: Re,
            guardHitCount: ze,
            bossSkillCount: Be,
            fireballCount: Ve,
            meleeSwingCount: He,
            fireballsActive: ur.filter((e) => e.active).length,
            fireCooldown: Number(vt.toFixed(2)),
            cameraAspect: Number(Qn.toFixed(4)),
            viewW: Xn,
            viewH: Zn,
            cursorPx: { ...Jn },
            cursorScreen: (() => {
              let e = nr(Gn);
              return { x: Number(e.x.toFixed(2)), y: Number(e.y.toFixed(2)) };
            })(),
            cleared: je,
            errors: Br,
          }),
          sceneDiag: () => ({
            loadedScenes: Lt.length,
            instanceRoots: Rt.length,
            playerRoot: pn !== void 0,
            bossRoot: xn !== void 0,
            deerRoots: In().filter((e) => e.root !== void 0).length,
            deerAnimators: [...Mn.values()].filter((e) => e !== void 0).length,
            groundY: Number(k(X.pos.x).toFixed(2)),
          }),
          cam: (e, t) => (
            p.set(Wn, se, { pos: [X.pos.x, e, X.pos.z + t] }),
            [X.pos.x, e, X.pos.z + t]
          ),
          dump: () =>
            Dt.map((e) => {
              let t = p.get(e, ae),
                n = p.get(e, se),
                r = t.ok ? t.value.value : `?`,
                i = n.ok ? n.value.pos : [0, 0, 0],
                a = n.ok ? n.value.scale : [1, 1, 1];
              return `${r}|${Array.from(i)
                .map((e) => e.toFixed(2))
                .join(`,`)}|${Array.from(a)
                .map((e) => e.toFixed(2))
                .join(`,`)}`;
            }),
          warp: (e, t = 0) => {
            (X.pos.x = Math.max(0, Math.min(104, e))),
              (X.pos.z = t),
              (Hn.focus.x = X.pos.x),
              (Hn.focus.z = X.pos.z);
            let n = Vn();
            return (
              (Hn.pos = [
                X.pos.x,
                Math.sin(Bn()) * n,
                X.pos.z + Math.cos(Bn()) * n,
              ]),
              p.set(Wn, se, { pos: [...Hn.pos], quat: Un() }).unwrap(),
              R(pn, X.pos.x, k(X.pos.x), X.pos.z),
              It(X.pos),
              X.pos.x
            );
          },
          setBossHp: (e) => (
            (Z.hp = Math.max(0, Math.min(g.boss_hp, e))),
            (N = Z.hp <= 0),
            Z.hp <= 0 &&
              Z.active &&
              ((Z.state = `kneel`),
              (Z.kneelT = 0),
              (j = `after`),
              (gt = 0),
              (_t = !1)),
            Z.hp
          ),
          killBoss: () => (
            (Z.hp = 0),
            (Z.state = `kneel`),
            (Z.kneelT = 0),
            (j = `after`),
            (N = !0),
            (gt = 0),
            (_t = !1),
            !0
          ),
          killDeer: () => {
            for (let e of In())
              (e.hp = 0),
                (e.dead = !0),
                (e.state = `dead`),
                (e.deadT = 0),
                R(e.sector, 0, -50, 0),
                Rn(e);
            return Ln().length === 0;
          },
          forceSkill: (e) =>
            e === `fan` || (e === `blink` && Z.phase === 1)
              ? !1
              : ((Z.active = !0), gr(e), !0),
          forceDeerWindup: () => {
            for (let e of In())
              e.active &&
                !e.dead &&
                ((e.state = `windup`),
                (e.judgeTime = _ + g.deer_warn),
                (e.lockFace = e.face),
                (e.stateT = 0));
            return !0;
          },
          tune: (e) => {
            for (let [t, n] of Object.entries(e)) g[t] = n;
            let t = e.boss_hp;
            return (
              typeof t == `number` &&
                ((Z.hp = Math.max(0, Math.min(g.boss_hp, t))),
                Z.hp <= 0 &&
                  Z.active &&
                  Z.state !== `dead` &&
                  Z.state !== `kneel` &&
                  ((Z.state = `kneel`),
                  (Z.kneelT = 0),
                  (j = `after`),
                  (gt = 0),
                  (_t = !1),
                  (N = !0))),
              !0
            );
          },
          openGate: () => (Tr(), !0),
          startDialogue: () =>
            j === `pre` && !A
              ? ((Ze = !0), (S = 0), (E = 0), (P = 0), (mt = 0), (ht = !1), !0)
              : j === `after` &&
                Z.state === `kneel` &&
                !M &&
                ((Ze = !0), (S = 0), (E = 0), (P = 0), (mt = 0), !0),
          advanceDialogue: () => {
            if (!Ze) return !1;
            let e = xr();
            return (
              (P = 0),
              (mt = 0),
              S >= e.length - 1
                ? (Sr(), !0)
                : ((S += 1), (E = 0), j === `pre` && S === 3 && (ht = !0), !0)
            );
          },
          pickWeapon: () => (
            (yt = !0), (_t = !0), (X.weapon = !0), R(fn, 0, -50, 0), !0
          ),
          aimAt: (e, t) => ((Gn = { x: e, z: t }), (Kn = !0), (qn = !0), !0),
          clearAim: () => ((Kn = !1), !0),
        }),
        p
          .addSystem(me, {
            name: `parryloop/level3-simulation`,
            before: [oe],
            queries: [],
            fn: () => {
              let e = p.getResource(he),
                t = Math.min(0.05, Math.max(0, p.getResource(pe).delta));
              if ((Se > 0 && ((Se -= t), (t = 0)), (_ += t), t > 0)) {
                Er(t), Xt(t), Fr(t);
                for (let e of In()) X.pos.x >= ut && br(e, t);
                vr(t),
                  fr(t),
                  Ir(t),
                  !Kn && qn && (Gn = tr(Jn.x, Jn.y)),
                  e !== void 0 && Mr(t, e);
              }
              Rr();
            },
          })
          .unwrap();
      let Vr = 0,
        Hr = () => {
          if (sn) return;
          let e = Math.min(Vr + 4, on.length);
          for (; Vr < e; Vr += 1) on[Vr]();
          Vr < on.length && setTimeout(Hr, 24);
        };
      setTimeout(Hr, 0),
        d.effect(function* () {
          yield () => {
            (sn = !0),
              (on.length = 0),
              h?.removeEventListener(`message`, zr),
              p.removeSystem(me, `parryloop/level3-simulation`).unwrap();
            for (let e of Dt) ce(p, e);
            for (let e of Rt) ce(p, e);
            for (let e of Lt) m.release(e);
          };
        }, `parryloop/level3`);
    },
  },
  j = Object.freeze({
    alchemyFurnace: d(`a1019c8e-7b4d-4e3a-9f12-5c8b3d7e2a01`),
    dragonThrone: d(`b2028d7f-6c5e-4f2b-8a23-6d9c4e8f3b02`),
    screenWall: d(`c3037e6a-5d6f-4a1c-9b34-7e0d5f9a4c03`),
    elixirCabinet: d(`d4046f5b-4e7a-4b0d-8c45-8f1e6a0b5d04`),
    craneCandelabrum: d(`e5055a4c-3f8b-4c9e-9d56-9a2f7b1c6e05`),
    altarTable: d(`f6064b3d-2a9c-4d8f-8e67-0b3a8c2d7f06`),
  }),
  M = (e, t = `scene`) => be(h(e, t)),
  N = Object.freeze({
    alchemyFurnace: M(j.alchemyFurnace),
    dragonThrone: M(j.dragonThrone),
    screenWall: M(j.screenWall),
    elixirCabinet: M(j.elixirCabinet),
    craneCandelabrum: M(j.craneCandelabrum),
    altarTable: M(j.altarTable),
  }),
  P = {
    ...$e,
    level_length: 119,
    arena_radius: 13,
    boss_hp: 253,
    boss_move_speed: 2.4,
    boss_turn_speed: 120,
    boss_stagger: 0.12,
    slash_warn: 0.6,
    slash_damage: 30,
    slash_arc: 180,
    slash_range: 4.5,
    slash_recovery: 0.9,
    dialogue_gap: 1,
    kneel_wait: 2,
    after_still_time: 2,
    idle_gap_p1: 1,
    idle_gap_p2: 0.7,
    dialog_range: 6,
    crane_fly_x: 6,
    crane_fly_time: 4,
    crane_fly_height: 9,
    crane_fly_speed: 12,
    stair_count: 30,
    stair_height: 0.3,
    stair_depth: 1,
    stair_width: 8,
    stair_top_platform: 8,
    arena_diameter: 26,
    arena_center_x: 88,
    arena_barrier: 1,
    barrier_on_start: 1,
    transform_time: 0.9,
    transform_seg: 0.3,
    transform_input_lock: 1,
    qilin_hp: 10,
    qilin_warn: 0.45,
    qilin_charge_speed: 9,
    qilin_charge_max: 14,
    qilin_damage: 18,
    qilin_s1_count: 2,
    qilin_charge_stagger: 0.6,
    qilin_charge_interval: 1.4,
    qilin_warn_arc: 40,
    qilin_warn_range: 1.2,
    qilin_warn_flash: 0.15,
    qilin_collide_stun: 2.5,
    boss_scale: 1.8,
    slash_radius: 4.5,
    slash_p2_radius: 5,
    slash_judge: 0.15,
    summon_count: 12,
    summon_max_alive: 12,
    summon_cd: 14,
    summon_cd_p2: 12,
    summon_cast_time: 1,
    summon_spawn_delay: 0.3,
    fan_groups: 3,
    fan_per_group: 3,
    fan_waves: 1,
    fan_warn: 0.5,
    fan_speed: 9,
    fan_damage: 10,
    fan_group_interval: 0.18,
    fan_angle: 60,
    fan_perfect_guard: 0.2,
    fan_p2_follow_chance: 0.4,
    furnace_hit: 1,
    furnace_approach: 18,
    furnace_prompt_range: 6,
    furnace_tilt_time: 1.5,
    furnace_fall_time: 4,
    fade_out_time: 1.5,
    title_fade_in: 1.2,
    title_hold: 2,
    credit_line_interval: 0.4,
    credit_hold: 3,
    credit_lines: 3,
    thanks_hold: 2,
    audio_fade: 2,
    dialogue_silence_before_7: 1.5,
    dialogue_silence_line_index: 10,
    idle_gap_p1_summon: 1,
    idle_gap_p1_slash: 0.9,
    idle_gap_p1_fan: 1.2,
    fps_drop_threshold: 45,
    frame_long_ms: 50,
  },
  mt = [
    {
      id: `S0`,
      name: `云道入口`,
      start: 0,
      end: 15,
      teach: `抬头看 · 仙鹤掠过`,
    },
    {
      id: `S1`,
      name: `麒麟段`,
      start: 15,
      end: 45,
      teach: `迎刀拦截 · 化解甩撞`,
    },
    { id: `S2`, name: `高台阶`, start: 45, end: 75, teach: `纯赶路 · 无战斗` },
    { id: `S3`, name: `云台`, start: 75, end: 101, teach: `化形 · 八句 · 仙` },
    { id: `S4`, name: `丹炉`, start: 101, end: 119, teach: `F 灵火 · 结局` },
  ],
  ht = [],
  gt = [
    {
      speaker: `boss`,
      emotion: `calm`,
      vdur: 1.74,
      text: `（收翅、散羽、聚成人形，先拱手）小友，一路辛苦。`,
    },
    { speaker: `player`, emotion: `calm`, vdur: 0.6, text: `丹在哪。` },
    {
      speaker: `boss`,
      emotion: `pity`,
      vdur: 4.2,
      text: `（侧身半步，让出炉的方向）在。九缕狐灵成一枚，这一炉二十八枚。`,
    },
    {
      speaker: `boss`,
      emotion: `pity`,
      vdur: 3.8,
      text: `（他顿了顿）你杀的那些，也在里头。省了我不少事。`,
    },
    {
      speaker: `player`,
      emotion: `annoyed`,
      vdur: 0.95,
      text: `把狐灵放回去。`,
    },
    {
      speaker: `boss`,
      emotion: `cunning`,
      vdur: 2.3,
      text: `放回去，谁给它们换骨？（他从炉边拈起一枚丹，托在掌心，递到你面前）`,
    },
    {
      speaker: `boss`,
      emotion: `cunning`,
      vdur: 4.14,
      text: `我不杀人。我只是把低处的灵，挪进高处的身——`,
    },
    {
      speaker: `boss`,
      emotion: `cunning`,
      vdur: 6.76,
      text: `老虎吃羊，天经地义。羊在虎口里，从来不算一条命，只算一顿饭。`,
    },
    {
      speaker: `player`,
      emotion: `angry`,
      vdur: 3.91,
      text: `（往前半步，声音压低）那是它们的命。你‘往上挪’之前，问过它们一句吗？`,
    },
    {
      speaker: `boss`,
      emotion: `sigh`,
      vdur: 6.61,
      text: `（手没收回去，丹还举在你眼前）狐的灵炼成人的骨，人的骨再炼成仙的身，一层垫一层，这就是天道。（他停住）`,
    },
    {
      speaker: `boss`,
      emotion: `sigh`,
      vdur: 9.18,
      text: `你尝一枚就知道：旧伤会一道一道合上，眼睛会亮，你能听见十里外的风，多活三百年也不算多。`,
    },
    {
      speaker: `boss`,
      emotion: `cunning`,
      vdur: 2.28,
      text: `（他把丹递近半寸）这么甜的东西，不来尝尝？`,
    },
    { speaker: `player`, emotion: `angry`, vdur: 0.41, text: `滚！` },
  ],
  _t = [
    {
      speaker: `boss`,
      emotion: `sad`,
      vdur: 2.71,
      text: `你尝一口，就知道我为什么不怕死。`,
    },
    {
      speaker: `player`,
      emotion: `angry`,
      vdur: 5.81,
      text: `（半蹲下去，一把揪住他的衣领，声音压得很低）你到死都在劝我吃。它们在你眼里，连‘死’都不算，只算‘料’。`,
    },
    {
      speaker: `boss`,
      emotion: `regret`,
      vdur: 7.49,
      text: `（被揪着也不恼，认真想了想）算料。我一直这么算，算得很准。（他停了很久）只是我算漏了一样——我算漏了你。`,
    },
    {
      speaker: `player`,
      emotion: `calm`,
      vdur: 6.21,
      text: `（松开手，站起身，抬头看那座还在烧的炉）你算漏的不是我。是你没想过，有人不吃你的丹，也不接你的炉。`,
    },
  ],
  vt = [
    `玩家 X 到 6m 时仙鹤掠过，飞 4s、不回头、不可交互、不可锁定`,
    `两只麒麟血 10，任意一段普攻命中即死，冲势立即中断；同时只允许一只起冲`,
    `麒麟冲撞预警 0.45s、速度 9 m/s、直线不转向、撞人 18 伤害`,
    `麒麟冲撞可化解：化解后进时停、可光标选向，甩向另一只则双方眩晕 2.5s`,
    `30 级台阶逐级抬升、速度不衰减，全程无战斗、无陷阱`,
    `化形 0.9s：鹤形定格 → 白羽炸散 → 人形聚拢，不黑屏不切镜`,
    `第八句之后直接封锁入口与出口（同前三关，无演出）；撞墙不弹开、不扣血`,
    `八句战前对话必须按 R 触发；第七句「我与你何异」前留 1.5s 静场`,
    `召唤一次 6 只、上限 6、冷却 14s（P2 12s），施法 1.0s 期间霸体不被打断`,
    `横劈 180°、半径 4.5m（P2 5.0m）、预警 0.6s、判定 0.15s；可化解`,
    `三向火球为正前/左 60°/右 60° 各 3 发，只发一波、共 9 发`,
    `蓄力横扫可把范围内火球整组清掉，清弹后火球一次性消失、不逐发播特效`,
    `仙倒下后封锁解除、出口打开；2s 后可 R 触发战后四句`,
    `丹炉一发 F 即碎，随后完成倒塌坠云 4s、收黑 1.5s、标题渐显、致谢语、名单逐行淡入`,
    `标题可跳过（连致谢一起跳到名单末尾）、名单不可跳过；BGM 全程不停；结束后可返回`,
  ],
  yt = `借灵`,
  F = `谢谢你玩我们的游戏`,
  bt = [`策划：李梓郡`, `程序：王语睿`, `美术：王书音`],
  xt = Math.PI / 180,
  St = `parryloop/hud`,
  Ct = 26,
  I = 10,
  wt = 3,
  Tt = { x: 88, z: 0 },
  Et = 88,
  Dt = 45,
  L = 1,
  R = 0.3,
  z = 30,
  Ot = R * z,
  kt = 4,
  At = 113,
  jt = 119,
  B = (e) => {
    if (e < Dt) return 0;
    let t = Math.floor((e - Dt) / L);
    return t >= z ? Ot : R * (t + 1);
  },
  V = {
    name: `parryloop/level4`,
    inject: [`world`, `assets`, `gameHost`],
    async apply(d, f) {
      let p = d.world,
        m = d.assets,
        ye = d.gameHost;
      if (m === void 0) throw Error(`level4 requires the asset registry`);
      ye?.setPointerLockAllowed?.(!1);
      let be = ye?.port,
        h = { ...P },
        g = 0,
        _ = 0,
        Se = !1,
        Te = 0,
        y,
        De = 0,
        b = `往上走 · 丹房在云台深处`,
        Ae = 0,
        je = !1,
        Me = 0,
        Ne = 0,
        Pe = 0,
        Fe = 0,
        Ie = 0,
        Le = 0,
        Re = 0,
        ze = 0,
        Be = 0,
        Ve = 0,
        He = 0,
        __immSummonSfx = 0,
        __immSlashSfx = 0,
        Ue = 0,
        We = 0,
        Ge = `free`,
        Ke = `idle`,
        qe = [],
        x = 0,
        Je = 0,
        Ye = !1,
        Xe = 0,
        Ze = !1,
        S = `none`,
        Qe = 0,
        $e = !1,
        et = !1,
        tt = 0,
        nt = 0,
        rt = !1,
        it = `pre`,
        C = !1,
        at = 0,
        __l4LT = 0,
        __l4GT = 0,
        __vState4 = { key: ``, busy: !1 },
        ot = 0,
        st = 0,
        ct = !1,
        lt = !1,
        w = !1,
        ut = 0,
        dt = 0,
        T = 0,
        ft = !1,
        E = 0,
        D = `none`,
        O = 0,
        pt = !1,
        k = 0,
        A = !1,
        j = 0,
        M = 0,
        R = 60,
        V = 0,
        Mt = 0,
        H = {
          road: m.create(t(119, 0.3, 7).unwrap()).unwrap(),
          groundBig: m.create(t(150, 0.2, 80).unwrap()).unwrap(),
          slab: m.create(t(1.86, 0.05, 5.2).unwrap()).unwrap(),
          edge: m.create(t(119, 0.55, 0.42).unwrap()).unwrap(),
          disk: m.create(n(1, 1, 1, 48, 1).unwrap()).unwrap(),
          box: m.create(t(1, 1, 1).unwrap()).unwrap(),
          sphere: m.create(r(0.5, 14, 10).unwrap()).unwrap(),
          ring: m.create(i(1, 0.1, 8, 36).unwrap()).unwrap(),
          cylinder: m.create(n(0.5, 0.5, 1, 12, 1).unwrap()).unwrap(),
          sector: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 180 * xt,
                  resolution: 34,
                },
                0.2,
              ).unwrap(),
            )
            .unwrap(),
          fans: [30, 60, 90, 120, 150, 180].map((t) =>
            m
              .create(
                e(
                  {
                    kind: `circular-sector`,
                    radius: 1,
                    angle: t * xt,
                    resolution: 30,
                  },
                  0.22,
                ).unwrap(),
              )
              .unwrap(),
          ),
          sectorThin: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 40 * xt,
                  resolution: 26,
                },
                0.16,
              ).unwrap(),
            )
            .unwrap(),
          guardSector: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 360 * xt,
                  resolution: 48,
                },
                0.58,
              ).unwrap(),
            )
            .unwrap(),
          slash: m
            .create(
              e(
                {
                  kind: `circular-sector`,
                  radius: 1,
                  angle: 1.45,
                  resolution: 32,
                },
                0.5,
              ).unwrap(),
            )
            .unwrap(),
          spark: m.create(t(0.1, 0.1, 0.6).unwrap()).unwrap(),
          marker: m.create(t(0.16, 0.025, 0.16).unwrap()).unwrap(),
          lane: m.create(t(1, 0.02, 0.14).unwrap()).unwrap(),
          feather: m.create(t(0.12, 0.02, 0.5).unwrap()).unwrap(),
          railPost: m.create(n(0.5, 0.5, 1, 10, 1).unwrap()).unwrap(),
        },
        Nt = (e) => Math.max(30, Math.min(180, Math.round(e / 30) * 30)),
        Pt = (e) => H.fans[Nt(e) / 30 - 1],
        U = (e, t, n = 0.6) =>
          m
            .create(
              l.standard({
                baseColor: [...e],
                metallic: 0.05,
                roughness: 0.68,
                ...(t ? { emissive: [...t], emissiveIntensity: n } : {}),
              }),
            )
            .unwrap(),
        Ft = (e, t, n) =>
          m
            .create(
              l.standard({
                baseColor: [e[0], e[1], e[2], 1],
                metallic: 0,
                roughness: 1,
                emissive: [t[0], t[1], t[2]],
                emissiveIntensity: n,
                renderState: { cullMode: `none` },
              }),
            )
            .unwrap(),
        W = {
          road: U([0.86, 0.88, 0.91, 1]),
          groundBig: U([0.96, 0.97, 0.98, 1]),
          slabA: U([0.9, 0.92, 0.95, 1]),
          slabB: U([0.84, 0.87, 0.91, 1]),
          edge: U([0.72, 0.76, 0.82, 1]),
          arena: U([0.62, 0.7, 0.8, 1]),
          arenaLine: U([0.68, 0.73, 0.82, 1]),
          stair: U([0.82, 0.85, 0.9, 1]),
          cloud: U([0.94, 0.95, 0.97, 1]),
          bone: U([0.78, 0.8, 0.82, 1]),
          robe: U([0.2, 0.2, 0.24, 1]),
          railStone: U([0.74, 0.78, 0.84, 1]),
          jadeRail: U([0.42, 0.62, 0.58, 1]),
          craneWhite: Ft([0.98, 0.99, 1], [0.96, 0.98, 1], 1.1),
          feather: Ft([1, 1, 1], [1, 1, 1], 1.6),
          furnace: Ft([0.42, 0.2, 0.1], [0.62, 0.26, 0.08], 0.9),
          furnaceGlow: Ft([0.95, 0.32, 0.1], [1, 0.3, 0.06], 1.8),
          redLamp: Ft([0.9, 0.28, 0.12], [1, 0.26, 0.08], 1.5),
          voidGround: U([0.94, 0.95, 0.97, 1]),
          voidFar: U([0.98, 0.98, 0.99, 1]),
          warnRed: Ft([0.7, 0.1, 0.06], [1, 0.12, 0.06], 1.25),
          warnWhite: Ft([0.82, 0.93, 1], [0.8, 0.94, 1], 1.45),
          warnBlink: Ft([1, 1, 1], [1, 1, 1], 2.2),
          warnDim: Ft([0.3, 0.36, 0.4], [0.34, 0.4, 0.44], 0.55),
          fanWarnLine: Ft([0.92, 0.24, 0.1], [1, 0.22, 0.06], 1.5),
          gold: Ft([0.92, 0.76, 0.32], [1, 0.72, 0.22], 1.2),
          guard: Ft([0.2, 0.55, 0.95], [0.18, 0.58, 1], 1.15),
          guardRing: Ft([0.18, 0.48, 0.85], [0.16, 0.52, 0.95], 0.9),
          ghost: Ft([0.55, 0.7, 0.95], [0.35, 0.55, 0.95], 0.5),
          preview: Ft([0.1, 0.6, 0.52], [0.1, 0.85, 0.7], 1),
          stun: Ft([0.62, 0.66, 1], [0.4, 0.46, 1], 1.1),
          spark: Ft([1, 0.78, 0.32], [1, 0.66, 0.16], 1.5),
          hit: Ft([1, 0.97, 0.9], [1, 0.95, 0.85], 1.3),
          slashHot: Ft([0.06, 0.52, 1], [0.08, 0.58, 1], 1.7),
          slashCore: Ft([0.62, 0.94, 1], [0.58, 0.92, 1], 1.9),
          spiritGlow: Ft([0.95, 0.8, 0.3], [1, 0.82, 0.28], 1.4),
          inscriptionStone: U([0.112, 0.128, 0.142, 1]),
        },
        It = 0.55,
        G = !1,
        Lt = (e, t) => {
          if (e > 0 && e <= It) {
            let t = 6 + (1 - e / It) * 9;
            return (
              (G = Math.sin(g * Math.PI * 2 * t) > 0),
              G ? W.warnBlink : W.warnDim
            );
          }
          return (G = !1), t ? W.warnWhite : W.warnRed;
        },
        Rt = [],
        K = (e, t, n, r = [0, -50, 0]) => {
          let i = p.spawn(
            { component: ae, data: { value: n } },
            { component: se, data: { pos: [...r], scale: [1, 1, 1] } },
            { component: u, data: { assetHandle: e } },
            { component: ee, data: { materials: [t] } },
          );
          if (!i.ok) throw i.error;
          return Rt.push(i.value), i.value;
        },
        q = (e, t, n, r) => {
          p.set(e, se, { pos: [t, n, r] }).unwrap();
        },
        J = (e, t, n, r) => {
          p.set(e, se, { scale: [t, n, r] }).unwrap();
        },
        zt = (e, t) => J(e, t, t, t),
        Bt = (e, t) => {
          p.set(e, ee, { materials: [t] });
        },
        Vt = (e, t) => {
          p.set(e, u, { assetHandle: t }).unwrap();
        },
        Ht = (e) => Math.atan2(-Math.cos(e), -Math.sin(e)),
        Ut = new Set(),
        Wt = (e, t) => {
          let n = a.eulerY(Ut.has(e) ? t + Math.PI : t);
          p.set(e, se, {
            quat: [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1],
          }).unwrap();
        },
        Gt = a.fromAxisAngle(a.create(), [1, 0, 0], Math.PI / 2),
        Kt = (e) => {
          let t = a.multiply(a.create(), a.eulerY(e), Gt);
          return [t[0] ?? 0, t[1] ?? 0, t[2] ?? 0, t[3] ?? 1];
        },
        qt = (e, t) => {
          p.set(e, se, { quat: [t[0], t[1], t[2], t[3]] }).unwrap();
        },
        Y = (e, t) => Math.hypot(e.x - t.x, e.z - t.z),
        Jt = (e, t) => Math.atan2(t.z - e.z, t.x - e.x),
        Yt = (e) => {
          let t = e;
          for (; t > Math.PI; ) t -= Math.PI * 2;
          for (; t <= -Math.PI; ) t += Math.PI * 2;
          return t;
        },
        Xt = (e, t, n) => e + Math.max(-n, Math.min(n, Yt(t - e))),
        Zt = (e, t, n) => Math.max(t, Math.min(n, e)),
        Qt = (e) => {
          if (((e.x = Math.max(-1, Math.min(jt, e.x))), e.x < 15))
            e.z = Zt(e.z, -3, wt);
          else if (e.x < 45) e.z = Zt(e.z, -4, 4);
          else if (e.x < 75) e.z = Zt(e.z, -4, kt);
          else if (e.x < 101) {
            let t = e.x - Tt.x,
              n = e.z - Tt.z,
              r = Math.hypot(t, n);
            r > h.arena_radius &&
              ((e.x = Tt.x + (t / r) * h.arena_radius),
              (e.z = Tt.z + (n / r) * h.arena_radius));
          } else e.z = Zt(e.z, -3, 3);
          if (lt && !w && e.x >= 75) {
            let t = e.x - Tt.x,
              n = e.z - Tt.z,
              r = Math.hypot(t, n);
            r > h.arena_radius &&
              ((e.x = Tt.x + (t / r) * h.arena_radius),
              (e.z = Tt.z + (n / r) * h.arena_radius)),
              (e.x = Math.min(e.x, Tt.x + h.arena_radius - 0.5));
          }
        },
        $t = (e) => {
          Qt(e);
        },
        en = [],
        tn = [],
        nn = async (e) => {
          let t = await m.load(m.parseGuid(e), `scene`);
          if (t.ok) return en.push(t.value), t.value;
        },
        rn = (e, t, n, r, i, a, o, s = !1) => {
          if (e === void 0) return;
          let c = m.instantiate(e, p);
          if (!c.ok) return;
          let l = c.value;
          return (
            tn.push(l), s && Ut.add(l), q(l, n, r, i), Wt(l, o), zt(l, a), l
          );
        },
        [an, on, sn, cn, ln, un, dn, fn, X, pn] = await Promise.all([
          nn(Ce.cultivator),
          nn(Ce.immortal),
          nn(Ce.crane),
          nn(Ce.qilin),
          nn(N.alchemyFurnace),
          nn(N.dragonThrone),
          nn(N.screenWall),
          nn(N.elixirCabinet),
          nn(N.craneCandelabrum),
          nn(N.altarTable),
        ]),
        mn = async (e, t, n) => {
          if (e === void 0) return;
          let r = p.get(e, te);
          if (!r.ok) return;
          let i = [...r.value.mapping]
            .map((e) => e)
            .filter((e) => p.get(e, ue).ok);
          if (i.length === 0) return;
          let a = [];
          for (let e of n) {
            let n = await m.load(m.parseGuid(ke(t, e)), `animation-clip`);
            if (!n.ok) {
              for (let e of a) m.release(e);
              return;
            }
            a.push(n.value);
          }
          let o = a.map((e, t) => +(t === 0)),
            s = a.map(() => 0),
            c = a.map(() => 1);
          if (
            !p.addComponent(e, {
              component: le,
              data: {
                clips: a,
                times: [...s],
                weights: [...o],
                speeds: [...c],
                looping: !0,
              },
            }).ok
          ) {
            for (let e of a) m.release(e);
            return;
          }
          if (!de(p, e, i).ok) {
            p.removeComponent(e, le);
            for (let e of a) m.release(e);
            return;
          }
          await d.effect(async function* () {
            yield () => {
              p.removeComponent(e, le);
              for (let e of a) m.release(e);
            };
          });
          let l = ``,
            u = !1;
          return (t, r = !1) => {
            let i = n.indexOf(t);
            if (!(i < 0) && (t !== l || r !== u)) {
              for (let e = 0; e < o.length; e += 1) o[e] = +(e === i);
              if (r)
                (s[i] = 0.99),
                  (c[i] = 0),
                  p.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !0,
                  });
              else {
                if (u) {
                  let e = n.indexOf(l);
                  e >= 0 && ((s[e] = 0), (c[e] = 1));
                }
                (s[i] = 0),
                  (c[i] = 1),
                  p.set(e, le, {
                    weights: [...o],
                    times: [...s],
                    speeds: [...c],
                    paused: !1,
                  });
              }
              (l = t), (u = r);
            }
          };
        },
        hn = Array.from({ length: 96 }, () => ({
          root: K(H.sphere, W.spiritGlow, `特效`),
          active: !1,
          t: 0,
          duration: 1,
          x: 0,
          y: 0,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 0.2,
        }));
      for (let e of hn) q(e.root, 0, -50, 0);
      let gn = (e, t, n, r, i, a, o, s) => {
          let c = 0;
          for (let s of hn) {
            if (s.active) continue;
            (s.active = !0),
              (s.t = 0),
              (s.duration = a),
              (s.x = e.x + (Math.random() - 0.5) * 0.6),
              (s.y = B(e.x) + 0.5 + Math.random() * 0.8),
              (s.z = e.z + (Math.random() - 0.5) * 0.6);
            let l = Math.random() * Math.PI * 2;
            if (
              ((s.vx = Math.cos(l) * o),
              (s.vz = Math.sin(l) * o),
              (s.vy = o * 0.8),
              (s.size = i * (0.7 + Math.random() * 0.6)),
              Vt(s.root, r),
              Bt(s.root, n),
              q(s.root, s.x, s.y, s.z),
              zt(s.root, s.size),
              (c += 1),
              c >= t)
            )
              break;
          }
        },
        _n = (e) => {
          for (let t of hn)
            t.active &&
              ((t.t += e),
              t.t >= t.duration
                ? ((t.active = !1), q(t.root, 0, -50, 0))
                : ((t.x += t.vx * e),
                  (t.y += t.vy * e),
                  (t.z += t.vz * e),
                  (t.vy -= 5.5 * e),
                  q(t.root, t.x, Math.max(0.05, t.y), t.z),
                  zt(t.root, t.size * (1 - t.t / t.duration) + 0.03)));
        };
      const __pxEnv4 = __buildPixelEnv(4, m, p, K, H, W);
      K(H.groundBig, W.groundBig, `云海底`, [37.5, -0.5, 0]),
        K(H.groundBig, W.voidFar, `云海远雾`, [59.5, -0.62, 0]),
        K(H.road, W.road, `登云道`, [37.5, -0.15, 0]);
      for (let e of [3.2, -3.2]) K(H.edge, W.edge, `云道边`, [37.5, 0.22, e]);
      for (let e = 0; e < 37; e += 1)
        K(H.slab, e % 2 == 0 ? W.slabA : W.slabB, `云石 ${e}`, [
          e * 2 + 1,
          -0.035,
          0,
        ]);
      for (let e = 2; e < 45; e += 4)
        for (let t of [-1, 1]) {
          let n = t * 3.45;
          J(
            K(H.railPost, W.jadeRail, `断玉栏柱`, [e, B(e) + 0.45, n]),
            0.16,
            0.9,
            0.16,
          ),
            Math.floor(e / 4) % 2 == 0 &&
              J(
                K(H.box, W.jadeRail, `断玉栏横木`, [e + 1, B(e) + 0.72, n]),
                2,
                0.12,
                0.12,
              );
        }
      for (let e = 0; e < z; e += 1) {
        let t = Dt + e * L + L / 2,
          n = B(t);
        J(K(H.box, W.stair, `天阶 ${e + 1}`, [t, n / 2, 0]), L, n, 8),
          J(
            K(H.box, W.arenaLine, `阶沿 ${e + 1}`, [t, n + 0.01, 0]),
            L,
            0.04,
            8,
          );
      }
      J(
        K(H.disk, W.arena, `圆云台`, [Tt.x, 8.95, Tt.z]),
        h.arena_radius,
        0.1,
        h.arena_radius,
      ),
        J(K(H.box, W.cloud, `丹房走道`, [110, 8.85, 0]), 18, 0.3, 6);
      let vn =
        rn(ln, `盘龙云耳三足紫金炼丹炉`, At, Ot, 0, 3.1, Math.PI) ??
        K(H.cylinder, W.furnace, `丹炉（占位）`, [At, 10.5, 0]);
      let bn = [
        [X, `金鹤衔珠九枝灯树`, 104, -5, 2.6, 0],
        [X, `金鹤衔珠九枝灯树`, 104, 5, 2.6, Math.PI],
        [un, `九龙盘金玉皇宝座`, 108, -5, 2.5, 0],
        [fn, `金镶玉丹药博古架`, 108, 5, 2.4, Math.PI],
        [dn, `盘龙百宝嵌屏风`, 112, -5, 2.4, 0],
        [pn, `金镶玉供案`, 112, 5, 2.4, Math.PI],
      ];
      for (let [e, t, n, r, i, a] of bn)
        rn(e, t, n, Ot, r, i, a) ??
          K(H.box, W.railStone, `${t}（占位）`, [n, 9.6, r]);
      let Z =
        rn(sn, `仙鹤 · 掠过`, 0, h.crane_fly_height, 0, 1.7, 0, !0) ??
        K(H.sphere, W.craneWhite, `仙鹤（占位）`);
      q(Z, 0, -50, 0);
      let xn =
        rn(sn, `仙鹤 · 化形前形`, Et, Ot, 0, 1.7, Math.PI, !0) ??
        K(H.sphere, W.craneWhite, `鹤形（占位）`);
      q(xn, 0, -50, 0);
      let Sn = Array.from({ length: 18 }, (e, t) =>
          K(H.feather, W.feather, `白羽 ${t}`, [0, -50, 0]),
        ),
        Q = {
          pos: { x: f?.startX ?? 1, z: 0 },
          face: 0,
          attackFace: 0,
          hp: h.player_hp,
          maxHp: h.player_hp,
          state: `idle`,
          stateT: 0,
          attackIndex: 0,
          comboQueued: !1,
          hitDone: !1,
          attackLunge: 0,
          dodgeFrom: { x: 1, z: 0 },
          dodgeTo: { x: 1, z: 0 },
          dodgeCd: 0,
          defending: !1,
          guardT: 0,
          guardFade: 0,
          guardEnter: h.guard_enter,
          pressTime: -99,
          deaths: 0,
          kills: 0,
          charging: !1,
          chargeT: 0,
          chargeLmbHeld: 0,
          weapon: !0,
          sweepCd: 0,
        },
        Cn =
          rn(an, `主角 · 修士`, Q.pos.x, 0, Q.pos.z, 0.95, 0, !0) ??
          K(H.box, W.bone, `主角（占位）`),
        wn = K(H.guardSector, W.guard, `全向护罩`),
        Tn = K(H.ring, W.guardRing, `脚下光环`);
      J(Tn, 0.62, 0.12, 0.62);
      let En = [0, 1, 2, 3, 4].map((e) => K(H.marker, W.preview, `准星 ${e}`)),
        Dn = Array.from({ length: Ct }, (e, t) =>
          K(H.marker, W.preview, `牵引弧 ${t}`),
        ),
        On = Array.from({ length: I }, (e, t) =>
          K(H.marker, W.preview, `指示线 ${t}`),
        );
      for (let e of [...Dn, ...On]) J(e, 2.2, 1, 2.2);
      let kn = K(H.box, W.ghost, `落点虚影`);
      J(kn, 0.6, 1.8, 0.6);
      let An = await mn(Cn, xe.cultivator, [
          v.idle,
          v.walk,
          v.attack,
          v.block,
          v.hit,
          v.fall,
        ]),
        __camB = (e) =>
          e <= Dt ? 0 : e >= Dt + z * L ? Ot : ((e - Dt) / (z * L)) * Ot,
        jn = () => h.camera_angle * xt,
        Mn = () => h.camera_height / Math.sin(jn()),
        Nn = {
          focus: { x: Q.pos.x, z: Q.pos.z, y: __camB(Q.pos.x) },
          pos: [
            Q.pos.x,
            h.camera_height + __camB(Q.pos.x),
            Q.pos.z + Mn() * Math.cos(jn()),
          ],
        },
        Pn = () => {
          let e = a.fromLookAt(
            a.create(),
            Nn.pos,
            [Nn.focus.x, Nn.focus.y, Nn.focus.z],
            [0, 1, 0],
          );
          return [e[0] ?? 0, e[1] ?? 0, e[2] ?? 0, e[3] ?? 1];
        },
        Fn = p
          .spawn(
            { component: ae, data: { value: `主相机` } },
            {
              component: s,
              data: {
                ...ie({ fov: h.camera_fov * xt, aspect: 16 / 9 }),
                tonemap: re,
                antialias: o,
                clearColor: [0.08, 0.06, 0.16, 1],
              },
            },
            { component: se, data: { pos: [...Nn.pos], quat: Pn() } },
          )
          .unwrap();
      Rt.push(Fn),
        Rt.push(
          p
            .spawn(
              { component: ae, data: { value: `主光` } },
              {
                component: c,
                data: {
                  color: [1, 0.95, 0.85],
                  intensity: 2.4,
                  direction: [-0.32, -0.91, -0.24],
                  castShadow: !0,
                  shadowDistance: 80,
                  lightingChannels: 3,
                  shadowCasterChannels: 1,
                },
              },
            )
            .unwrap(),
        ),
        Rt.push(
          p
            .spawn(
              { component: ae, data: { value: `天光` } },
              {
                component: ne,
                data: {
                  color: [0.3, 0.4, 0.58],
                  groundColor: [0.06, 0.07, 0.09],
                  intensity: 0.5,
                },
              },
            )
            .unwrap(),
        );
      let In = { x: 4, z: 0 },
        Ln = !1,
        Rn = !1,
        zn = { x: 900, y: 360 },
        Bn = { x: 1, z: 0 },
        Vn = 1280,
        Hn = 720,
        Un = 16 / 9,
        Wn = () => {
          let e = Vn / Math.max(1, Hn);
          Math.abs(e - Un) <= 1e-4 ||
            ((Un = e),
            p
              .set(Fn, s, {
                ...ie({ fov: h.camera_fov * xt, aspect: Un }),
                tonemap: re,
                antialias: o,
                clearColor: [0.08, 0.06, 0.16, 1],
              })
              .unwrap());
        },
        Gn = () => {
          let e = In.x - Q.pos.x,
            t = In.z - Q.pos.z,
            n = Math.hypot(e, t),
            r = (h.cursor_deadzone / Math.max(1, Vn)) * 24;
          return (
            !Rn || n < Math.max(0.25, r) || (Bn = { x: e / n, z: t / n }), Bn
          );
        },
        Kn = (e, t) => {
          let n = jn(),
            r = Math.tan((h.camera_fov * xt) / 2),
            i = (e / Math.max(1, Vn)) * 2 - 1,
            a = 1 - (t / Math.max(1, Hn)) * 2,
            o = Nn.pos,
            s = Nn.focus.y + 0.06 - o[1],
            c = Math.sin(n),
            l = Math.cos(n),
            u = c - a * r * l;
          if (Math.abs(u) < 1e-4) return { x: Nn.focus.x, z: Nn.focus.z };
          let ee = (s * (l + a * r * c)) / u,
            te = -s * c - ee * l;
          if (te <= 0.01 || te > 400) return { x: Nn.focus.x, z: Nn.focus.z };
          let ne = i * r * Un * te;
          return { x: o[0] + ne, z: o[2] + ee };
        },
        qn = (e) => {
          let t = jn(),
            n = Math.tan((h.camera_fov * xt) / 2),
            r = Nn.pos,
            i = e.x - r[0],
            a = __camB(e.x) + 0.06 - r[1],
            o = e.z - r[2],
            s = i,
            c = a * Math.cos(t) - o * Math.sin(t),
            l = -a * Math.sin(t) - o * Math.cos(t);
          if (l <= 0.01) return { x: -999, y: -999, depth: 999 };
          let u = s / (l * n * Un),
            ee = c / (l * n);
          return { x: (u + 1) * 0.5 * Vn, y: (1 - ee) * 0.5 * Hn, depth: l };
        },
        Jn = 0.85,
        Yn = new Set([
          `body`,
          `neck`,
          `head`,
          `tail`,
          `tail.0`,
          `tail.1`,
          `upper.fl`,
          `upper.fr`,
          `upper.hl`,
          `upper.hr`,
          `lower.fl`,
          `lower.fr`,
          `lower.hl`,
          `lower.hr`,
          `foot.fl`,
          `foot.fr`,
          `foot.hl`,
          `foot.hr`,
          `socket/saddle`,
          `socket/head`,
          `socket/back`,
        ]),
        Xn = (e) => {
          let t = p.get(e, te);
          if (!t.ok) return 0;
          let n = 0;
          for (let e of t.value.mapping) {
            let t = e;
            if (p.get(t, ue).ok || p.get(t, u).ok) continue;
            let r = p.get(t, ae);
            r.ok &&
              Yn.has(r.value.value) &&
              (p.addComponent(t, {
                component: ue,
                data: { value: fe([`ef15-02-qilin`, r.value.value]) },
              }),
              (n += 1));
          }
          return n;
        },
        Zn = new Map(),
        Qn = [],
        $n = (e, t, n) => {
          let r =
            rn(cn, `玉角麒麟 ${e}`, t, B(t), n, Jn, 0, !0) ??
            K(H.box, W.bone, `玉角麒麟 ${e} 占位`);
          Xn(r);
          let i = K(H.sectorThin, W.warnRed, `麒麟冲撞预警 ${e}`);
          return (
            q(i, 0, -50, 0),
            Qn.push(
              mn(r, xe.qilin, [Oe.idle, Oe.walk, Oe.run]).then((t) => {
                Zn.set(e, t);
              }),
            ),
            q(r, 0, -50, 0),
            {
              id: e,
              root: r,
              sector: i,
              active: !1,
              pos: { x: t, z: n },
              face: Math.PI,
              hp: h.qilin_hp,
              state: `idle`,
              stateT: 0,
              judgeTime: 0,
              lockFace: Math.PI,
              cooldown: 1,
              stunLeft: 0,
              stagger: 0,
              dead: !1,
              deadT: 0,
              chargeFrom: { x: t, z: n },
              chargeDist: 0,
            }
          );
        },
        er = Array.from({ length: 12 }, (e, t) =>
          $n(`Q${t + 1}`, 22, t % 2 == 0 ? -2.5 : 2.5),
        );
      await Promise.all(Qn);
      let tr = () => er,
        nr = () => er.filter((e) => e.active && !e.dead),
        rr = (e, t) => {
          Zn.get(e.id)?.(t);
        },
        ir = (e) => {
          if (!e.active || e.dead) {
            q(e.root, 0, -50, 0), q(e.sector, 0, -50, 0);
            return;
          }
          if (e.dead) return;
          J(e.root, Jn, Jn, Jn);
          let t = e.state === `stunned` ? 0.08 : 0;
          q(e.root, e.pos.x, B(e.pos.x) - t, e.pos.z), Wt(e.root, Ht(e.face));
        },
        ar = (e, t) => {
          let n = er.find((e) => !e.active);
          if (n !== void 0)
            return (
              (n.active = !0),
              (n.dead = !1),
              (n.deadT = 0),
              (n.pos = { x: e, z: t }),
              (n.face = Math.PI),
              (n.hp = h.qilin_hp),
              (n.state = `idle`),
              (n.stateT = 0),
              (n.judgeTime = 0),
              (n.lockFace = Math.PI),
              (n.cooldown = 0.8 + Math.random() * 0.6),
              (n.stunLeft = 0),
              (n.stagger = 0),
              (n.chargeFrom = { x: e, z: t }),
              (n.chargeDist = 0),
              ir(n),
              n
            );
        },
        or = () => {
          let e = 0;
          for (let t of er)
            t.active &&
              !t.dead &&
              (gn(t.pos, 10, W.spiritGlow, H.sphere, 2.4, 0.45, 0.4, 1.8),
              (t.hp = 0),
              (t.dead = !0),
              (t.state = `dead`),
              (t.deadT = 0),
              (t.active = !1),
              (e += 1),
              q(t.sector, 0, -50, 0),
              ir(t));
          return e;
        },
        sr = (e, t) =>
          !e.active || e.dead
            ? !1
            : ((e.hp = Math.max(0, e.hp - t)),
              gn(e.pos, 4, W.hit, H.sphere, 1.8, 0.22, 0.3, 1.4),
              e.hp <= 0 &&
                ((e.dead = !0),
                (e.state = `dead`),
                (e.deadT = 0),
                rr(e, Oe.idle),
                q(e.sector, 0, -50, 0),
                (e.active = !1),
                ir(e),
                (Q.kills += 1),
                (b = `麒麟倒下 · 冲势中断`)),
              !0),
        $ = {
          pos: { x: Et, z: 0 },
          face: Math.PI,
          hp: h.boss_hp,
          active: !1,
          state: `dormant`,
          stateT: 0,
          phase: 1,
          skill: `slash`,
          lastSkill: `slash`,
          judgeTime: 0,
          lockFace: Math.PI,
          cooldown: 1,
          stunLeft: 0,
          kneelT: 0,
          switchT: 0,
          hitDone: !1,
          pose: { crouch: 0, armRaise: 0 },
        },
        cr =
          rn(on, `仙 · 仙翁`, Et, Ot, 0, h.boss_scale, Math.PI, !0) ??
          K(H.box, W.robe, `仙（占位）`);
      q(cr, 0, -50, 0);
      let lr = K(H.fans[5], W.warnRed, `横劈 180° 预警`),
        ur = K(H.ring, W.warnWhite, `化解窗口环`),
        dr = K(H.ring, W.gold, `召唤施法环`),
        fr = K(H.ring, W.gold, `阶段切换环`),
        pr = [0, 1, 2].map((e) =>
          K(H.lane, W.fanWarnLine, `三向火球预警 ${e}`),
        ),
        __danOrb = K(H.sphere, W.gold, `丹药`);
      for (let e of [lr, ur, dr, fr, __danOrb, ...pr]) q(e, 0, -50, 0);
      let mr = () => {
          for (let e of [lr, ur, dr, fr, ...pr]) q(e, 0, -50, 0);
        },
        hr = `idle`,
        gr = !1,
        _r = await mn(cr, xe.immortal, [
          Ee.idle,
          Ee.walk,
          Ee.attack,
          Ee.block,
          Ee.hit,
          Ee.fall,
        ]),
        vr = await mn(Z, xe.crane, [we.idle, we.wings, we.takeoff]),
        yr = (e) => {
          if (
            (!Ze &&
              !Ye &&
              Q.pos.x >= h.crane_fly_x &&
              ((Ye = !0),
              (Xe = 0),
              vr?.(we.takeoff),
              (b = `仙鹤掠过 · 不回头`)),
            !Ye)
          )
            return;
          Xe += e;
          let t = -8 + h.crane_fly_speed * Xe,
            n = h.crane_fly_height + Math.sin(Xe * 1.2) * 0.35;
          q(Z, t, n, -1.5),
            Wt(Z, Ht(0)),
            Xe >= h.crane_fly_time && ((Ye = !1), (Ze = !0), q(Z, 0, -50, 0));
        },
        br = (e) => {
          if (S === `none`) {
            Q.pos.x >= 75 &&
              !$e &&
              ((S = `hold`),
              (Qe = 0),
              q(xn, Et, Ot, 0),
              Wt(xn, Ht(Math.PI)),
              (b = `仙鹤收翅 · 化形`));
            return;
          }
          if (S === `done`) return;
          Qe += e;
          let t = h.transform_seg;
          if (S === `hold`) Qe >= t && ((S = `burst`), (Qe = 0));
          else if (S === `burst`) {
            let e = Math.min(1, Qe / t);
            for (let t = 0; t < Sn.length; t += 1) {
              let n = (t / Sn.length) * Math.PI * 2,
                r = 0.4 + e * 3.2,
                i = Sn[t];
              q(
                i,
                Et + Math.cos(n) * r,
                10.2 + Math.sin(n * 2) * 0.8 + e * 1.2,
                Math.sin(n) * r,
              ),
                Wt(i, n);
            }
            q(xn, 0, -50, 0), Qe >= t && ((S = `gather`), (Qe = 0));
          } else if (S === `gather`) {
            let e = Math.min(1, Qe / t);
            for (let e of Sn) q(e, 0, -50, 0);
            q(cr, Et, Ot, 0),
              Wt(cr, Ht(Math.PI)),
              J(
                cr,
                h.boss_scale * (0.2 + 0.8 * e),
                h.boss_scale * (0.2 + 0.8 * e),
                h.boss_scale * (0.2 + 0.8 * e),
              ),
              Qe >= t &&
                (J(cr, h.boss_scale, h.boss_scale, h.boss_scale),
                (S = `done`),
                ($e = !0),
                ($.state = `dormant`),
                (b = `仙拱手而立 · 走近按 R 交谈`));
          }
        },
        xr = () => {
          (Se = !1), (Te = 0), (y = void 0);
          for (let e of [...Dn, ...On]) q(e, 0, -50, 0);
          q(kn, 0, -50, 0),
            $.state === `pull` && (($.state = `idle`), ($.cooldown = 0.8));
          for (let e of tr()) e.state === `pull` && (e.state = `idle`);
        },
        Sr = (e) =>
          e.kind === `boss`
            ? $.active && $.state !== `dead` && $.state !== `kneel`
              ? $.pos
              : void 0
            : tr().find((t) => t.id === e.id && t.active && !t.dead)?.pos,
        Cr = (e = { kind: `boss` }) => {
          let t = Sr(e);
          if (t === void 0) return !1;
          let n = Y(Q.pos, t);
          if (n < h.pull_min_radius) return !1;
          (Se = !0), (Te = h.time_stop_max), (Ne += 1), (Ue = 1), mr();
          for (let e of tr()) q(e.sector, 0, -50, 0);
          if ((q(wn, 0, -50, 0), q(Tn, 0, -50, 0), e.kind === `boss`))
            ($.state = `pull`), ($.stateT = 0), ($.hitDone = !0);
          else {
            let t = tr().find((t) => t.id === e.id);
            if (t === void 0) return !1;
            (t.state = `pull`), (t.stateT = 0);
          }
          let r = Jt(Q.pos, t);
          return (
            (y = {
              radius: n,
              angle: r,
              targetAngle: r,
              rotating: !1,
              armLeft: h.pull_arm_delay,
              target: e,
            }),
            (b = `化解成功 · 时停 · 选好落点，再按 E 确认牵引`),
            gn(Q.pos, 12, W.hit, H.sphere, 3.2, 0.45, 0.34, 1.4),
            (_ = 0.06),
            !0
          );
        },
        wr = (e) => {
          for (let t of tr()) {
            if (!t.active || t.state !== `windup`) continue;
            let n = t.judgeTime - e;
            if (n >= 0 && n <= h.parry_window)
              return Cr({ kind: `qilin`, id: t.id });
          }
          if (!$.active || $.hitDone) return !1;
          if ($.state === `slash_windup`) {
            let t = $.judgeTime - e;
            if (t >= 0 && t <= h.parry_window) return Cr({ kind: `boss` });
          }
          return !1;
        },
        Tr = () => {
          y === void 0 ||
            y.rotating ||
            y.armLeft > 0 ||
            ((y.targetAngle = Jt({ x: 0, z: 0 }, Gn())),
            (y.rotating = !0),
            (Pe += 1),
            (Te = h.time_stop_max),
            (b = `牵引中 · 松手就摔在落点`));
        },
        Er = (e) => {
          let t = { x: Math.cos(e), z: Math.sin(e) },
            n = { ...$.pos };
          ($.pos.x += t.x * h.tether_pull),
            ($.pos.z += t.z * h.tether_pull),
            Qt($.pos);
          let r =
            Math.hypot($.pos.x - n.x, $.pos.z - n.z) < h.tether_pull - 0.15;
          ($.state = `stunned`),
            ($.stunLeft = r ? h.tether_collide_stun : h.tether_stun),
            (Fe += 1),
            xr(),
            (_ = r ? h.hitstop_heavy : h.hitstop_light),
            (b = r ? `仙撞上云台边界 · 长硬直` : `仙被拽偏 · 硬直`);
        },
        Dr = (e) => {
          let t = y?.target;
          if (y === void 0 || t?.kind !== `qilin`) return;
          let n = tr().find((e) => e.id === t.id),
            r = _e(Q.pos, y.radius, e);
          Qt(r),
            n !== void 0 &&
              ((n.pos = { x: r.x, z: r.z }),
              (n.state = `stunned`),
              (n.stunLeft = h.qilin_collide_stun),
              ir(n));
          for (let e of nr())
            e.id !== t.id &&
              Y(e.pos, r) <= 1.8 &&
              ((e.state = `stunned`),
              (e.stunLeft = h.qilin_collide_stun),
              (Fe += 1),
              (b = `麒麟互撞 · 双方眩晕 2.5s`));
          xr(), (_ = h.hitstop_heavy);
        },
        Or = (e) => {
          y !== void 0 && (y.target.kind === `boss` ? Er(e) : Dr(e));
        },
        kr = (e) => {
          let t = y;
          if (t === void 0) return;
          if (
            ((Te = Math.max(0, Te - e)),
            t.armLeft > 0 && (t.armLeft = Math.max(0, t.armLeft - e)),
            t.rotating)
          ) {
            let n = h.pull_angular_speed * xt * e;
            t.angle = ve(t.angle, t.targetAngle, n);
            let r = _e(Q.pos, t.radius, t.angle),
              i = { ...r };
            if (
              (Qt(r),
              Math.hypot(r.x - i.x, r.z - i.z) > 0.02 ||
                Math.abs(Yt(t.targetAngle - t.angle)) < 0.001)
            ) {
              Or(t.angle);
              return;
            }
          }
          if (Te <= 0) {
            Or(t.angle);
            return;
          }
          let n = Jt(Q.pos, Sr(t.target) ?? Q.pos),
            r = t.rotating
              ? t.targetAngle
              : n + ge(n, Jt({ x: 0, z: 0 }, Gn()));
          for (let e = 0; e < Dn.length; e += 1) {
            let i = e / (Dn.length - 1),
              a = t.rotating ? t.angle + (r - t.angle) * i : n + (r - n) * i,
              o = _e(Q.pos, t.radius, a);
            q(Dn[e], o.x, B(o.x) + 0.06, o.z);
          }
          let i = Sr(t.target);
          if (i !== void 0) {
            q(kn, i.x, B(i.x) + 0.05, i.z);
            for (let e = 0; e < On.length; e += 1) {
              let t = (e + 1) / (On.length + 1);
              q(
                On[e],
                Q.pos.x + (i.x - Q.pos.x) * t,
                B(i.x) + 0.06,
                Q.pos.z + (i.z - Q.pos.z) * t,
              );
            }
          }
        },
        Ar = (e) =>
          !$.active || $.state === `dead` || $.state === `kneel`
            ? !1
            : (($.hp = Math.max(0, $.hp - e)),
              gn($.pos, 4, W.hit, H.sphere, 2.2, 0.24, 0.32, 1.4),
              $.hp <= 0
                ? (($.state = `kneel`),
                  ($.kneelT = 0),
                  (Q.kills += 1),
                  (it = `after`),
                  (lt = !1),
                  (w = !0),
                  mr(),
                  (() => {
                    let __k = or();
                    b =
                      __k > 0
                        ? `仙跪坐 · ${__k} 只召唤麒麟同时消散 · 出口打开`
                        : `仙跪坐 · 衣袍散开 · 出口打开`;
                  })())
                : $.phase === 1 &&
                  $.hp <= h.boss_hp * h.boss_phase2_hp_ratio &&
                  (($.phase = 2),
                  ($.state = `idle`),
                  ($.switchT = h.boss_switch_time),
                  mr(),
                  (b = `仙不再客气 · 火球后要接横劈了`)),
              !0),
        jr = Array.from({ length: 16 }, () => ({
          active: !1,
          x: 0,
          z: 0,
          dir: 0,
          speed: 0,
          life: 0,
          charge: 0,
          owner: `player`,
          spawnAt: 0,
          root: K(H.sphere, W.spiritGlow, `灵火弹`),
        }));
      for (let e of jr) q(e.root, 0, -50, 0);
      let Mr = (e, t) => {
          let n = jr.slice(0, 4).find((e) => !e.active) ?? jr[0];
          (n.active = !0),
            (n.owner = `player`),
            (n.spawnAt = 0),
            (n.x = e.x + Math.cos(t) * 0.5),
            (n.z = e.z + Math.sin(t) * 0.5),
            (n.dir = t),
            (n.speed = h.fireball_speed),
            (n.life = 2.2),
            (n.charge = h.fireball_charge),
            Bt(n.root, W.spiritGlow),
            Vt(n.root, H.sphere),
            zt(n.root, 0.34),
            q(n.root, n.x, B(n.x) + 0.9, n.z),
            gn(e, 4, W.spiritGlow, H.sphere, 0.9, 0.18, 2.2, 0.8),
            (Ve += 1);
        },
        Nr = () => {
          let e = $.lockFace,
            t = [0, h.fan_angle * xt, -h.fan_angle * xt],
            n = 4;
          for (let r = 0; r < h.fan_groups; r += 1)
            for (let i = 0; i < h.fan_per_group; i += 1) {
              let a = jr[n];
              if (a === void 0) break;
              (a.active = !1),
                (a.owner = `fan`),
                (a.spawnAt = 0),
                (a.dir = e + t[r % 3] + (i - 1) * 0.045),
                (a.speed = h.fan_speed),
                (a.life = 2.6),
                (a.charge = 0),
                q(a.root, 0, -50, 0),
                (n += 1);
            }
          (T = h.fan_warn), (ft = !0);
          let r = g + h.fan_warn;
          for (let e = 0; e < h.fan_groups; e += 1)
            for (let t = 0; t < h.fan_per_group; t += 1) {
              let n = jr[4 + e * h.fan_per_group + t];
              n !== void 0 && (n.spawnAt = r + e * h.fan_group_interval);
            }
          for (let n = 0; n < pr.length; n += 1) {
            let r = e + t[n],
              i = pr[n];
            q(
              i,
              $.pos.x + Math.cos(r) * 6,
              B($.pos.x) + 0.07,
              $.pos.z + Math.sin(r) * 6,
            ),
              Wt(i, r),
              J(i, 12, 1, 1);
          }
          (Be += 1), (b = `三向火球 · 正前 / 左 60° / 右 60° 各三发`);
        },
        Pr = (e, t) => {
          let n = 0;
          for (let r of jr)
            r.active &&
              r.owner === `fan` &&
              (Y(e, { x: r.x, z: r.z }) > t ||
                ((r.active = !1),
                (r.spawnAt = 0),
                q(r.root, 0, -50, 0),
                (n += 1)));
          if (n > 0) {
            (E += n), (ft = !1);
            for (let e of pr) q(e, 0, -50, 0);
            gn(e, 10, W.slashCore, H.sphere, 2.2, 0.3, 2.5, 1),
              (b = `横扫清弹 · ${n} 发一次性消失`);
          }
          return n;
        },
        Fr = (e) => {
          if (!Se) {
            if (T > 0 && ((T = Math.max(0, T - e)), T <= 0))
              for (let e of pr) q(e, 0, -50, 0);
            for (let e = 4; e < 13; e += 1) {
              let t = jr[e];
              t.spawnAt > 0 &&
                !t.active &&
                g >= t.spawnAt &&
                ((t.spawnAt = 0),
                (t.active = !0),
                (t.x = $.pos.x + Math.cos(t.dir) * 1.2),
                (t.z = $.pos.z + Math.sin(t.dir) * 1.2),
                Bt(t.root, W.furnaceGlow),
                Vt(t.root, H.sphere),
                zt(t.root, 0.28),
                q(t.root, t.x, B(t.x) + 0.9, t.z));
            }
            for (let t of jr) {
              if (!t.active) continue;
              if (((t.life -= e), t.charge > 0)) {
                (t.charge -= e),
                  (t.x = Q.pos.x + Math.cos(t.dir) * 0.5),
                  (t.z = Q.pos.z + Math.sin(t.dir) * 0.5),
                  zt(
                    t.root,
                    0.34 +
                      0.5 * (1 - t.charge / Math.max(0.01, h.fireball_charge)),
                  ),
                  q(t.root, t.x, B(t.x) + 0.9, t.z),
                  t.charge <= 0 &&
                    gn(
                      { x: t.x, z: t.z },
                      6,
                      W.spiritGlow,
                      H.sphere,
                      1.6,
                      0.2,
                      3,
                      0.6,
                    );
                continue;
              }
              (t.x += Math.cos(t.dir) * t.speed * e),
                (t.z += Math.sin(t.dir) * t.speed * e),
                q(t.root, t.x, B(t.x) + 0.9, t.z);
              let n = { x: t.x, z: t.z },
                r = !1;
              if (t.owner === `player`) {
                if (
                  ($.active &&
                    $.state !== `dead` &&
                    $.state !== `kneel` &&
                    Y(n, $.pos) <= h.fireball_radius + 1 &&
                    (Ar(h.fireball_damage), (r = !0)),
                  !r)
                ) {
                  for (let e of nr())
                    if (Y(n, e.pos) <= h.fireball_radius + 0.9) {
                      sr(e, h.fireball_damage), (r = !0);
                      break;
                    }
                }
                !r &&
                  !pt &&
                  Q.pos.x >= 101 &&
                  Y(n, { x: At, z: 0 }) <= 2.2 &&
                  (ei(), (r = !0));
              } else {
                let e =
                  Q.defending &&
                  Q.guardT >= Q.guardEnter &&
                  Q.guardT <= Q.guardEnter + h.fan_perfect_guard;
                Y(n, Q.pos) <= 0.85 &&
                  (e ? (ze += 1) : Ir(h.fan_damage, n), (r = !0));
              }
              (r ||
                t.life <= 0 ||
                t.x > 121 ||
                t.x < -2 ||
                Math.abs(t.z) > 16) &&
                ((t.active = !1),
                (t.spawnAt = 0),
                q(t.root, 0, -50, 0),
                r &&
                  gn(
                    { x: t.x, z: t.z },
                    6,
                    t.owner === `fan` ? W.furnaceGlow : W.spiritGlow,
                    H.sphere,
                    1.6,
                    0.3,
                    0.6,
                    2,
                  ));
            }
          }
        },
        Ir = (e, t) => {
          if (Q.state === `dead` || Q.state === `dodge` || D !== `none`)
            return !1;
          if (Q.defending && Q.guardT >= Q.guardEnter) {
            let t = e * h.guard_reduce;
            return (
              (Q.hp = Math.max(0, Q.hp - t)),
              (Q.guardT = 0),
              (ze += 1),
              (Ue = Math.max(Ue, 0.4)),
              (b = `格挡 · 减伤，掉 ${Math.round(t)} 点`),
              Q.hp <= 0 ? Lr() : !0
            );
          }
          return (
            (Q.hp = Math.max(0, Q.hp - e)),
            (Re += 1),
            Q.hp <= 0 ? Lr() : ((Q.state = `hit`), (Q.stateT = 0), !0)
          );
        },
        Lr = () => {
          (Q.hp = 0),
            (Q.state = `dead`),
            (Q.stateT = 0),
            (Q.deaths += 1),
            (Q.maxHp += 10),
            (Q.hp = Q.maxHp),
            (b = `你死了 · 灵脉把你拉回来 · 上限 +10`),
            (Q.pos.x = Math.max(1, Q.pos.x - 10)),
            $t(Q.pos),
            q(Cn, Q.pos.x, B(Q.pos.x), Q.pos.z);
          for (let e of nr())
            (e.state = `idle`),
              (e.hp = h.qilin_hp),
              (e.stunLeft = 0),
              (e.cooldown = 1),
              ir(e);
          return (
            $.active &&
              $.state !== `dead` &&
              $.state !== `kneel` &&
              (($.state = `idle`),
              ($.hp = h.boss_hp),
              ($.cooldown = 1),
              ($.phase = 1),
              ($.pos = { x: Et, z: 0 }),
              (lt = !1),
              (w = !1),
              q(cr, $.pos.x, Ot, $.pos.z)),
            (Q.state = `idle`),
            (Q.stateT = 0),
            (Q.charging = !1),
            (Q.chargeT = 0),
            (Q.chargeLmbHeld = 0),
            !0
          );
        },
        Rr = !1,
        zr = !1,
        Br = () => {
          zr ||
            Q.pos.x < 15 ||
            Q.pos.x >= 45 ||
            ((zr = !0), ar(22, -2.5), ar(26, 2.5));
        },
        Vr = () => {
          if (!(Rr || Q.pos.x < 45)) {
            Rr = !0;
            for (let e of er)
              (e.active = !1), q(e.root, 0, -50, 0), q(e.sector, 0, -50, 0);
          }
        },
        Hr = () => {
          let e = 0;
          gn($.pos, 18, W.gold, H.sphere, 3.8, 0.55, 0.6, 2.4);
          for (
            let t = 0;
            t < h.summon_count && !(nr().length >= h.summon_max_alive);
            t += 1
          ) {
            let n = (t / h.summon_count) * Math.PI * 2 + g * 0.35,
              __rad = t % 2 == 0 ? 4.8 : 7.4,
              r = {
                x: $.pos.x + Math.cos(n) * __rad,
                z: $.pos.z + Math.sin(n) * __rad,
              };
            Qt(r),
              ar(r.x, r.z) !== void 0 &&
                (gn(r, 6, W.gold, H.sphere, 2.2, 0.35, 0.45, 1.6), (e += 1));
          }
          return (
            (ut = $.phase === 2 ? h.summon_cd_p2 : h.summon_cd),
            (b = `仙抬手 · 灵阵震荡 · 召出 ${e} 只玉角麒麟（场上 ${nr().length}/${h.summon_max_alive}）`),
            e
          );
        },
        Ur = () =>
          $.phase === 2
            ? h.idle_gap_p2
            : $.lastSkill === `summon`
              ? h.idle_gap_p1_summon
              : $.lastSkill === `slash`
                ? h.idle_gap_p1_slash
                : h.idle_gap_p1_fan,
        Wr = (e) => {
          ($.skill = e),
            ($.lastSkill = e),
            ($.stateT = 0),
            ($.hitDone = !1),
            mr(),
            ($.lockFace = Jt($.pos, Q.pos)),
            e === `summon`
              ? (($.state = `summon_cast`),
                (dt = h.summon_cast_time),
                ($.hitDone = !0),
                (__immSummonSfx += 1),
                (b = `仙抬手 · 召唤施法（1.0s 霸体）`))
              : e === `slash`
                ? (($.state = `slash_windup`),
                  ($.judgeTime = g + h.slash_warn),
                  (b = `横劈 180° · 预警`))
                : (($.state = `fan_warn`), Nr());
        },
        Gr = () => {
          let e;
          if ($.phase === 1) {
            let t = [`summon`, `slash`, `fan`];
            e = t[(t.indexOf($.lastSkill) + 1) % t.length];
          } else if (
            $.lastSkill === `fan` &&
            Math.random() < h.fan_p2_follow_chance
          )
            e = `slash`;
          else {
            let t = [`summon`, `slash`, `fan`];
            (e = t[Math.floor(Math.random() * t.length)]),
              e === $.lastSkill && (e = `slash`);
          }
          return e === `summon` && ut > 0 && (e = `slash`), e;
        },
        Kr = () => {
          let e = $.phase === 2 ? h.slash_p2_radius : h.slash_radius,
            t = Yt(Jt($.pos, Q.pos) - $.lockFace);
          Y($.pos, Q.pos) <= e &&
            Math.abs(t) <= (h.slash_arc * xt) / 2 &&
            Ir(h.slash_damage, $.pos);
        },
        qr = (e) => {
          if (!$.active || $.state === `dead`) return;
          if ($.state === `kneel`) {
            $.kneelT += e;
            return;
          }
          if ($.state === `dormant` || $.state === `pull`) return;
          $.stateT += e;
          let t = Y($.pos, Q.pos),
            n = Jt($.pos, Q.pos);
          switch (
            ($.switchT > 0 &&
              (($.switchT = Math.max(0, $.switchT - e)),
              q(fr, $.pos.x, B($.pos.x) + 0.08, $.pos.z),
              J(
                fr,
                2.6 + Math.sin(g * 9) * 0.35,
                1,
                2.6 + Math.sin(g * 9) * 0.35,
              ),
              $.switchT <= 0 && q(fr, 0, -50, 0)),
            $.state)
          ) {
            case `stunned`:
              ($.stunLeft -= e),
                $.stunLeft <= 0 && (($.state = `idle`), ($.cooldown = Ur()));
              break;
            case `summon_cast`:
              (dt -= e),
                q(dr, $.pos.x, B($.pos.x) + 0.08, $.pos.z),
                J(
                  dr,
                  3.2 + Math.sin(g * 8) * 0.4,
                  1,
                  3.2 + Math.sin(g * 8) * 0.4,
                ),
                dt <= 0 &&
                  (Hr(),
                  ($.state = `summon_recover`),
                  ($.stateT = 0),
                  q(dr, 0, -50, 0));
              break;
            case `summon_recover`:
              $.stateT >= 0.8 && (($.state = `idle`), ($.cooldown = Ur()));
              break;
            case `slash_windup`: {
              let e = $.judgeTime - g,
                t = $.phase === 2 ? h.slash_p2_radius : h.slash_radius;
              (G = !1),
                q(lr, $.pos.x, B($.pos.x) + 0.07, $.pos.z),
                qt(lr, Kt(Ht($.lockFace))),
                J(lr, t, t, t),
                Vt(lr, Pt(h.slash_arc)),
                Bt(lr, W.warnRed),
                q(ur, 0, -50, 0),
                e <= 0 &&
                  (($.state = `slash_active`),
                  ($.stateT = 0),
                  (__immSlashSfx += 1),
                  Kr());
              break;
            }
            case `slash_active`:
              $.stateT >= h.slash_judge &&
                (($.state = `slash_recover`), ($.stateT = 0), mr());
              break;
            case `slash_recover`:
              $.stateT >= h.slash_recovery &&
                (($.state = `idle`), ($.cooldown = Ur()));
              break;
            case `fan_warn`:
              if ($.stateT >= h.fan_warn) {
                for (let e of pr) q(e, 0, -50, 0);
                ($.state = `fan_recover`), ($.stateT = 0);
              }
              break;
            case `fan_recover`:
              $.stateT >= 1.2 && (($.state = `idle`), ($.cooldown = Ur()));
              break;
            case `idle`:
            case `chase`:
              if ((($.cooldown -= e), $.cooldown <= 0)) {
                Wr(Gr());
                break;
              }
              if (
                (($.face = Xt($.face, n, h.boss_turn_speed * xt * e)), t > 4.5)
              ) {
                let t = h.boss_move_speed * e,
                  r = {
                    x: $.pos.x + Math.cos(n) * t,
                    z: $.pos.z + Math.sin(n) * t,
                  };
                Qt(r), ($.pos = r);
              }
          }
        },
        Jr = (e) => {
          if ($.state === `kneel` || $.state === `dead`) {
            q(__danOrb, 0, -50, 0),
              gr || ((gr = !0), _r?.(Ee.fall, !0)),
              J(
                cr,
                h.boss_scale * 0.8,
                h.boss_scale * 0.55,
                h.boss_scale * 0.8,
              ),
              q(cr, $.pos.x, B($.pos.x) - 0.15, $.pos.z);
            return;
          }
          let t = Ee.idle;
          $.state === `summon_cast` ||
          $.state === `slash_windup` ||
          $.state === `slash_active` ||
          $.state === `fan_warn`
            ? (t = Ee.attack)
            : $.state === `stunned` || $.state === `pull`
              ? (t = Ee.hit)
              : $.active && Y($.pos, Q.pos) > 5 && (t = Ee.walk),
            t !== hr && ((hr = t), _r?.(t)),
            J(cr, h.boss_scale, h.boss_scale, h.boss_scale),
            q(cr, $.pos.x, B($.pos.x), $.pos.z),
            Wt(cr, Ht($.face));
          if (
            et &&
            it === `pre` &&
            tt >= 5 &&
            tt <= 11 &&
            $.state === `dormant`
          ) {
            let d = tt === 11 ? 0.95 : 1.25;
            q(
              __danOrb,
              $.pos.x + Math.cos($.face) * d,
              B($.pos.x) + 1.95,
              $.pos.z + Math.sin($.face) * d,
            ),
              J(__danOrb, 0.22, 0.22, 0.22);
          } else q(__danOrb, 0, -50, 0);
        },
        Yr = (e, t) => {
          if (!e.active || e.dead || Se || e.state === `pull`) return;
          (e.cooldown = Math.max(0, e.cooldown - t)), (e.stateT += t);
          let n = Y(e.pos, Q.pos),
            r = Jt(e.pos, Q.pos);
          if (e.stunLeft > 0)
            (e.stunLeft -= t),
              e.stunLeft <= 0 &&
                ((e.state = `idle`), (e.cooldown = h.qilin_charge_interval)),
              rr(e, Oe.idle),
              ir(e);
          else if (e.state === `windup`) {
            let t = e.judgeTime - g;
            q(e.sector, e.pos.x, B(e.pos.x) + 0.07, e.pos.z),
              Wt(e.sector, Ht(e.lockFace)),
              J(e.sector, h.qilin_warn_range, 1, h.qilin_warn_range),
              Bt(
                e.sector,
                t <= h.qilin_warn_flash
                  ? W.warnBlink
                  : Lt(t, t <= h.parry_window),
              ),
              t <= 0 &&
                ((e.state = `charge`),
                (e.stateT = 0),
                (e.chargeFrom = { ...e.pos }),
                (e.chargeDist = 0),
                q(e.sector, 0, -50, 0),
                rr(e, Oe.run)),
              ir(e);
          } else if (e.state === `charge`) {
            let n = h.qilin_charge_speed * t,
              r = {
                x: e.pos.x + Math.cos(e.lockFace) * n,
                z: e.pos.z + Math.sin(e.lockFace) * n,
              },
              i = { ...r };
            Qt(i),
              (e.pos = i),
              (e.chargeDist += n),
              (e.face = e.lockFace),
              Y(e.pos, Q.pos) <= 1 &&
                (Ir(h.qilin_damage, e.pos),
                (e.state = `recover`),
                (e.stateT = 0));
            let a = Math.hypot(i.x - r.x, i.z - r.z) > 0.02;
            e.state === `charge` &&
              (a || e.chargeDist >= h.qilin_charge_max) &&
              ((e.state = `stunned`),
              (e.stunLeft = h.qilin_charge_stagger),
              gn(e.pos, 6, W.spark, H.sphere, 1.2, 0.3, 1.5, 1),
              (b = `麒麟撞上边界 · 硬直 0.6s`)),
              ir(e);
          } else if (e.state === `recover`)
            e.stateT >= 0.5 &&
              ((e.state = `idle`), (e.cooldown = h.qilin_charge_interval)),
              ir(e);
          else {
            if (n > 2 && n < 16) {
              let n = h.boss_move_speed * 1.6 * t,
                i = {
                  x: e.pos.x + Math.cos(r) * n,
                  z: e.pos.z + Math.sin(r) * n,
                };
              Qt(i),
                (e.pos = i),
                (e.face = Xt(e.face, r, 240 * xt * t)),
                rr(e, Oe.walk);
            } else rr(e, Oe.idle);
            e.cooldown <= 0 &&
              n < 12 &&
              n > 1.5 &&
              (nr().filter(
                (t) =>
                  t.id !== e.id &&
                  (t.state === `windup` || t.state === `charge`),
              ).length >= ($.active ? 2 : 1) ||
                ((e.state = `windup`),
                (e.stateT = 0),
                (e.judgeTime = g + h.qilin_warn),
                (e.lockFace = r),
                (e.face = r),
                q(e.sector, e.pos.x, B(e.pos.x) + 0.07, e.pos.z),
                (b = `麒麟冲撞预警 0.45s`))),
              ir(e);
          }
        },
        Xr = () => (it === `pre` ? gt : _t),
        Zr = () => {
          (et = !1),
            (at = 0),
            (__l4LT = 0),
            (__l4GT = 0),
            it === `pre`
              ? ((rt = !0),
                (lt = !0),
                (w = !1),
                ($.active = !0),
                ($.state = `idle`),
                ($.cooldown = 1),
                (b = `仙退开半步 · 按规矩来`))
              : ((C = !0),
                (ot = h.after_still_time),
                (b = `静场 · 谁也没说话`));
        },
        Qr = (e, adv) => {
          let t = Xr();
          if (ot > 0) {
            ot = Math.max(0, ot - e);
            return;
          }
          if (st > 0) {
            if (adv) {
              (st = 0), (__l4LT = 0), (__l4GT = 0), (tt += 1), (nt = 0);
              return;
            }
            st = Math.max(0, st - e);
            if (st <= 0) {
              (__l4LT = 0), (__l4GT = 0), (tt += 1), (nt = 0);
            }
            return;
          }
          let n = t[tt];
          if (n === void 0) {
            Zr();
            return;
          }
          let r = n.text.length;
          if (adv) {
            if (nt < r) {
              nt = r;
              return;
            }
            at = 0;
            if (
              it === `pre` &&
              tt + 1 === h.dialogue_silence_line_index &&
              !ct
            ) {
              (ct = !0),
                (st = h.dialogue_silence_before_7),
                (b = `静场 · 1.5s`);
              return;
            }
            (__l4LT = 0), (__l4GT = 0);
            if (tt >= t.length - 1) {
              Zr();
              return;
            }
            (tt += 1), (nt = 0);
            return;
          }
          __l4LT += e;
          if (nt < r) {
            nt = Math.min(r, nt + e * h.dialogue_type_speed);
            return;
          }
          __l4GT += e;
          let __vBusy =
            __vState4.key === `l4_` + it + `_` + tt &&
            __vState4.busy &&
            __l4LT < (n.vdur ?? 0) + 3.0;
          let waitNeed = Math.max(
            h.dialogue_gap - __l4GT,
            (n.vdur ?? 0) + 0.4 - __l4LT,
          );
          at = Math.max(__vBusy ? 0.15 : 0, waitNeed);
          if (at > 0) return;
          if (it === `pre` && tt + 1 === h.dialogue_silence_line_index && !ct) {
            (ct = !0), (st = h.dialogue_silence_before_7), (b = `静场 · 1.5s`);
            return;
          }
          (__l4LT = 0), (__l4GT = 0);
          if (tt >= t.length - 1) {
            Zr();
            return;
          }
          (tt += 1), (nt = 0);
        },
        $r = (e) => {
          !et &&
            e &&
            (it === `pre` &&
            $e &&
            $.state === `dormant` &&
            !rt &&
            Y(Q.pos, $.pos) <= h.dialog_range
              ? ((et = !0),
                (tt = 0),
                (nt = 0),
                (at = 0),
                (__l4LT = 0),
                (__l4GT = 0),
                (st = 0),
                (ct = !1),
                (b = `仙（收翅、散羽、聚成人形，先拱手）`))
              : it === `after` &&
                $.state === `kneel` &&
                !C &&
                $.kneelT >= h.kneel_wait &&
                Y(Q.pos, $.pos) <= h.dialog_range &&
                ((et = !0),
                (tt = 0),
                (nt = 0),
                (at = 0),
                (__l4LT = 0),
                (__l4GT = 0),
                (st = 0),
                (ct = !1),
                (b = `仙跪坐 · 衣袍散开`)));
        },
        ei = () => {
          pt ||
            D !== `none` ||
            ((pt = !0),
            (D = `fall`),
            (O = 0),
            (b = `丹炉一发即碎 · 坠云`),
            gn({ x: At, z: 0 }, 24, W.furnaceGlow, H.sphere, 3, 0.8, 2.5, 1.6));
        },
        ti = (e) => {
          if (D !== `none`) {
            if (((O += e), D === `fall`)) {
              let e = Math.min(1, O / h.furnace_fall_time),
                t = e * 1.35,
                n = a.fromAxisAngle(a.create(), [0, 0, 1], t);
              qt(vn, [n[0] ?? 0, n[1] ?? 0, n[2] ?? 0, n[3] ?? 1]),
                q(vn, At + e * 1.5, Ot - e * 7, 0),
                e >= 1 && ((D = `fade`), (O = 0));
            } else if (D === `fade`)
              (k = Math.min(1, O / h.fade_out_time)),
                k >= 1 && ((D = `title`), (O = 0));
            else if (D === `title`)
              O >= h.title_fade_in + h.title_hold && ((D = `thanks`), (O = 0));
            else if (D === `thanks`)
              O >= h.thanks_hold && ((D = `credits`), (O = 0));
            else if (D === `credits`) {
              let e = h.credit_line_interval * h.credit_lines + h.credit_hold;
              O >= e && ((D = `done`), (A = !0), (b = ``));
            }
          }
        },
        ni = (e) => {
          (Q.state = `attack`),
            (Q.stateT = 0),
            (Q.attackIndex = e),
            (Q.comboQueued = !1),
            (Q.hitDone = !1),
            (Q.attackLunge = 0);
          let t = Gn();
          (Q.face = Math.atan2(t.z, t.x)),
            Wt(Cn, Ht(Q.face)),
            (Q.attackFace = Q.face);
        },
        ri = () => {
          let e = v.idle;
          Q.state === `attack`
            ? (e = v.attack)
            : Q.defending
              ? (e = v.block)
              : Q.state === `hit`
                ? (e = v.hit)
                : Q.state === `dead` && (e = v.fall),
            e !== Ke && ((Ke = e), An?.(e));
        },
        ii = Array.from({ length: 6 }, () => ({
          root: K(H.slash, W.slashHot, `刀光`),
          active: !1,
          t: 0,
          duration: 0.24,
          base: 1.8,
        })),
        ai = (e, t, n, r) => {
          let i = ii.find((e) => !e.active) ?? ii[0];
          (i.active = !0),
            (i.t = 0),
            (i.duration = r ? 0.32 : 0.22),
            (i.base = n * (r ? 1.15 : 0.95)),
            Bt(i.root, r ? W.slashCore : W.slashHot),
            q(i.root, e.x, B(e.x) + (r ? 0.66 : 0.8), e.z),
            qt(i.root, Kt(Ht(t))),
            zt(i.root, i.base);
        },
        oi = (e) => {
          for (let t of ii) {
            if (!t.active) continue;
            if (((t.t += e), t.t >= t.duration)) {
              (t.active = !1), q(t.root, 0, -50, 0);
              continue;
            }
            let n = 1 - t.t / t.duration;
            zt(t.root, t.base * (0.35 + 0.65 * n));
          }
        },
        si = !1,
        ci = () => {
          let e = g;
          for (qe.push(e); qe.length > 0 && e - qe[0] > h.guard_spam_window; )
            qe.shift();
          return (
            qe.length >= h.guard_spam_max
              ? ((qe.length = 0),
                (Je = 0),
                (x = h.guard_lock_time),
                (b = `连按 E · 防御锁死`))
              : (Je = Math.min(h.guard_spam_max - 1, Je + 1)),
            h.guard_enter + Je * h.guard_warmup_step
          );
        },
        li = (e, t) => {
          let n =
              Number(
                t.keyboard.downCode(`KeyD`) ||
                  t.keyboard.downCode(`ArrowRight`),
              ) -
              Number(
                t.keyboard.downCode(`KeyA`) || t.keyboard.downCode(`ArrowLeft`),
              ),
            r =
              Number(
                t.keyboard.downCode(`KeyS`) || t.keyboard.downCode(`ArrowDown`),
              ) -
              Number(
                t.keyboard.downCode(`KeyW`) || t.keyboard.downCode(`ArrowUp`),
              ),
            i = t.mouse?.justPressed(0) ?? !1,
            a = t.mouse?.button(0) ?? !1,
            o = t.keyboard.justPressedCode(`Space`),
            s = t.keyboard.justPressedCode(`KeyE`),
            c = t.keyboard.justPressedCode(`KeyR`),
            l = t.keyboard.justPressedCode(`KeyF`);
          if (
            ((si = t.keyboard.downCode(`KeyE`)),
            (Mt = Math.max(0, Mt - e)),
            D !== `none`)
          ) {
            (Q.defending = !1), q(wn, 0, -50, 0), q(Tn, 0, -50, 0), ri();
            return;
          }
          if (
            (et || ot > 0) &&
            (Qr(e, et && (i || o)),
            (Q.defending = !1),
            q(wn, 0, -50, 0),
            q(Tn, 0, -50, 0),
            ri(),
            et || ot > 0)
          )
            return;
          if (S !== `none` && S !== `done`) {
            (Q.defending = !1), ri();
            return;
          }
          if (
            ((Ae = mt.findIndex((e) => Q.pos.x >= e.start && Q.pos.x < e.end)),
            Ae < 0 && (Ae = mt.length - 1),
            l && Mt <= 0)
          ) {
            if (
              !pt &&
              Q.pos.x >= 101 &&
              Y(Q.pos, { x: At, z: 0 }) <= h.furnace_prompt_range
            )
              ei();
            else {
              let e = Gn();
              Mr(Q.pos, Math.atan2(e.z, e.x));
            }
            Mt = h.fireball_cooldown;
          }
          if (($r(c), Se)) {
            s && Tr(), kr(e), ri();
            return;
          }
          if (x > 0) {
            (x -= e),
              (Q.defending = !1),
              (Q.guardFade = 0),
              q(wn, 0, -50, 0),
              q(Tn, 0, -50, 0);
            return;
          }
          if (s && Q.state !== `attack` && Q.state !== `dodge` && wr(g)) {
            (qe.length = 0), (Je = 0);
            return;
          }
          let u = Q.state === `idle` || Q.state === `hit`;
          if (
            (s && u && (Q.guardEnter = ci()),
            (Q.defending = si && u && x <= 0),
            Q.defending ? ((Q.guardT += e), (Ke = `block`)) : (Q.guardT = 0),
            (Q.guardFade = Q.defending ? 0.2 : Math.max(0, Q.guardFade - e)),
            Ge === `follow` && Q.state === `idle` && !Q.defending)
          ) {
            let t = Gn();
            Q.face = Xt(
              Q.face,
              Math.atan2(t.z, t.x),
              h.player_turn_speed * xt * e,
            );
          } else if (Q.defending) {
            let t = Gn();
            Q.face = Xt(
              Q.face,
              Math.atan2(t.z, t.x),
              h.guard_turn_speed * xt * e,
            );
          }
          if (
            (Wt(Cn, Ht(Q.face)),
            o && Q.state === `idle` && Q.dodgeCd <= 0 && !Q.defending)
          ) {
            let e = Math.hypot(n, r),
              t = e > 0 ? n / e : Math.cos(Q.face),
              i = e > 0 ? r / e : Math.sin(Q.face);
            (Q.dodgeFrom = { ...Q.pos }),
              (Q.dodgeTo = {
                x: Q.pos.x + t * h.dodge_distance,
                z: Q.pos.z + i * h.dodge_distance,
              }),
              $t(Q.dodgeTo),
              (Q.state = `dodge`),
              (Q.stateT = 0),
              (Q.dodgeCd = h.dodge_cd),
              gn(Q.pos, 6, W.arenaLine, H.sphere, 0.45, 0.24, 0.16, 0.6);
          }
          let ee = () => {
            if (Q.state === `idle`) ni(0);
            else if (Q.state === `attack`) {
              let e =
                h.attack_windup[Q.attackIndex] +
                h.attack_judge[Q.attackIndex] +
                h.attack_recover[Q.attackIndex];
              Q.stateT >= e - h.combo_window &&
                Q.attackIndex < 2 &&
                (Q.comboQueued = !0);
            }
          };
          if (Q.weapon) {
            if (((Q.sweepCd = 0), a && !Q.defending)) {
              if (
                ((Q.chargeLmbHeld += e),
                Q.chargeLmbHeld >= h.charge_start_delay)
              ) {
                Q.charging || ((Q.charging = !0), (Q.chargeT = 0)),
                  (Q.chargeT += e);
                let __aim = Gn();
                (Q.face = Xt(
                  Q.face,
                  Math.atan2(__aim.z, __aim.x),
                  h.guard_turn_speed * xt * e,
                )),
                  Wt(Cn, Ht(Q.face));
                let t = h.sweep_move_speed * e;
                (Q.pos.x += n * t),
                  (Q.pos.z += r * t),
                  $t(Q.pos),
                  q(Cn, Q.pos.x, B(Q.pos.x), Q.pos.z);
              }
            } else if (Q.charging) {
              let e = Math.min(1, Q.chargeT / h.charge_full_time),
                t = 120 + (h.sweep_arc - 120) * e,
                n = 4 + (h.sweep_range - 4) * e,
                r = h.sweep_damage * (0.5 + 0.5 * e),
                __aim = Gn(),
                i = Math.atan2(__aim.z, __aim.x);
              (Q.face = i), (Q.attackFace = i), Wt(Cn, Ht(Q.face));
              (Ie += 1), (He += 1), ai(Q.pos, i, n, !0), Pr(Q.pos, n);
              for (let e of nr())
                Y(Q.pos, e.pos) > n ||
                  Math.abs(Yt(Jt(Q.pos, e.pos) - i)) > (t * xt) / 2 ||
                  (sr(e, r) && (Le += 1));
              $.active &&
                $.state !== `dead` &&
                $.state !== `kneel` &&
                Y(Q.pos, $.pos) <= n + 1 &&
                Math.abs(Yt(Jt(Q.pos, $.pos) - i)) <= (t * xt) / 2 &&
                Ar(r) &&
                (Le += 1),
                (Q.charging = !1),
                (Q.chargeT = 0),
                (Q.chargeLmbHeld = 0),
                (Q.sweepCd = h.sweep_cooldown),
                (b = `神之兵 · 横扫 ${Math.round(t)}° / ${n.toFixed(1)}m`);
            } else
              Q.chargeLmbHeld > 0 && !a && !Q.defending
                ? (ee(), (Q.chargeLmbHeld = 0))
                : a || (Q.chargeLmbHeld = 0);
          }
          if (
            (!i || Q.defending || Q.charging || (Q.weapon && a) || ee(),
            Q.state === `attack`)
          ) {
            let t = Q.attackIndex,
              n = h.attack_windup[t],
              r = n + h.attack_judge[t] + h.attack_recover[t];
            Q.stateT += e;
            let i = Math.min(1, Q.stateT / Math.max(0.001, n)),
              a = h.attack_lunge[t] * i - Q.attackLunge;
            if (
              ((Q.attackLunge = h.attack_lunge[t] * i),
              (Q.pos.x += Math.cos(Q.attackFace) * a),
              (Q.pos.z += Math.sin(Q.attackFace) * a),
              $t(Q.pos),
              Q.stateT >= n && !Q.hitDone)
            ) {
              Q.hitDone = !0;
              let e = Q.attackFace;
              (Ie += 1), (He += 1), ai(Q.pos, e, h.attack_range[t], t === 2);
              for (let n of nr())
                Y(Q.pos, n.pos) > h.attack_range[t] + 0.45 ||
                  Math.abs(Yt(Jt(Q.pos, n.pos) - e)) >
                    (h.attack_arc[t] * xt) / 2 ||
                  (sr(n, Math.max(h.attack_damage[t], n.hp)) &&
                    ((Le += 1),
                    (_ = t === 2 ? h.hitstop_heavy : h.hitstop_light)));
              $.active &&
                $.state !== `dead` &&
                $.state !== `kneel` &&
                Y(Q.pos, $.pos) <= h.attack_range[t] + 1.4 &&
                Math.abs(Yt(Jt(Q.pos, $.pos) - e)) <=
                  (h.attack_arc[t] * xt) / 2 &&
                Ar(h.attack_damage[t]) &&
                ((Le += 1), (_ = t === 2 ? h.hitstop_heavy : h.hitstop_light));
            }
            Q.stateT >= r &&
              (Q.comboQueued && Q.attackIndex < 2
                ? ni(Q.attackIndex + 1)
                : ((Q.state = `idle`), (Q.stateT = 0), (Q.attackIndex = 0)));
          } else if (Q.state === `dodge`) {
            Q.stateT += e;
            let t = Math.min(1, Q.stateT / h.dodge_duration),
              n = 1 - (1 - t) * (1 - t);
            (Q.pos.x = Q.dodgeFrom.x + (Q.dodgeTo.x - Q.dodgeFrom.x) * n),
              (Q.pos.z = Q.dodgeFrom.z + (Q.dodgeTo.z - Q.dodgeFrom.z) * n),
              t >= 1 && ((Q.state = `idle`), (Q.stateT = 0));
          } else if (Q.state === `hit`)
            (Q.stateT += e),
              Q.stateT >= 0.3 && ((Q.state = `idle`), (Q.stateT = 0));
          else if (Q.state !== `dead`) {
            if (n !== 0 || r !== 0) {
              let t = Math.hypot(n, r),
                i =
                  h.player_move_speed * (Q.defending ? h.guard_move_ratio : 1);
              (Q.pos.x += (n / t) * i * e),
                (Q.pos.z += (r / t) * i * e),
                $t(Q.pos),
                Ge === `free` &&
                  !Q.defending &&
                  ((Q.face = Xt(Q.face, Math.atan2(r, n), 220 * xt * e)),
                  Wt(Cn, Ht(Q.face))),
                An?.(v.walk);
            } else An?.(v.idle);
          }
          Q.dodgeCd = Math.max(0, Q.dodgeCd - e);
          let te = Q.defending && Q.guardT >= Q.guardEnter,
            ne = Q.defending && !te,
            re = Q.defending || Q.guardFade > 0;
          if (Q.charging) {
            let e = 0.7 + Math.min(1, Q.chargeT / h.charge_full_time) * 2.1;
            q(wn, 0, -50, 0),
              q(Tn, Q.pos.x, B(Q.pos.x) + 0.14, Q.pos.z),
              J(Tn, e, 0.1, e),
              Bt(Tn, W.gold);
          } else if (re) {
            let e = Q.defending ? 1 : Q.guardFade / 0.2,
              t = 1.4 * e + 0.1;
            Bt(wn, ne ? W.ghost : W.guard),
              q(wn, Q.pos.x, B(Q.pos.x) + 0.35, Q.pos.z),
              qt(wn, Kt(Ht(Q.face))),
              J(wn, t, t, t),
              q(Tn, Q.pos.x, B(Q.pos.x) + 0.12, Q.pos.z),
              J(Tn, 0.62 * e, 0.12, 0.62 * e);
          } else q(wn, 0, -50, 0), q(Tn, 0, -50, 0);
          let ie = 0.26,
            ae = B(In.x) + 0.05;
          q(En[0], In.x, ae, In.z),
            q(En[1], In.x, ae, In.z - ie),
            q(En[2], In.x, ae, In.z + ie),
            q(En[3], In.x + ie, ae, In.z),
            q(En[4], In.x - ie, ae, In.z),
            q(Cn, Q.pos.x, B(Q.pos.x), Q.pos.z),
            ri();
        },
        ui = (e) => {
          let t = 1 - Math.exp(-e / Math.max(0.001, h.camera_damping));
          (Nn.focus.x += (Q.pos.x - Nn.focus.x) * t),
            (Nn.focus.z += (Q.pos.z - Nn.focus.z) * t),
            (Nn.focus.y += (__camB(Nn.focus.x) - Nn.focus.y) * t);
          let n = Mn();
          (Nn.pos = [
            Nn.focus.x,
            Math.sin(jn()) * n + Nn.focus.y,
            Nn.focus.z + Math.cos(jn()) * n,
          ]),
            p.set(Fn, se, { pos: [...Nn.pos], quat: Pn() }).unwrap(),
            __pxEnv4.updateSky(
              Nn.focus.x,
              Nn.focus.z,
              Nn.focus.y,
              Nn.pos,
              jn(),
            );
        },
        di = () =>
          ht.map((e) => ({
            id: e.id,
            near: Y(Q.pos, { x: e.x, z: e.z }) <= h.gate_hint_range,
            text: e.text,
          })),
        fi = () =>
          !pt &&
          D === `none` &&
          Q.pos.x >= 101 &&
          Y(Q.pos, { x: At, z: 0 }) <= h.furnace_prompt_range,
        pi = () => {
          if (((De += 1), De % 3 != 0)) return;
          let e = Xr(),
            t = e[tt];
          be?.postMessage({
            channel: St,
            kind: `state`,
            state: {
              chapter: `level4`,
              title: `第四关 · 丹房·仙`,
              hp: Math.max(0, Math.round(Q.hp)),
              maxHp: Q.maxHp,
              x: Number(Q.pos.x.toFixed(1)),
              length: 119,
              stage: mt[Ae]?.id ?? `S0`,
              stageName: mt[Ae]?.name ?? ``,
              teach: mt[Ae]?.teach ?? ``,
              dodgeCd: Number(Q.dodgeCd.toFixed(2)),
              dodgeMax: h.dodge_cd,
              combo: Q.state === `attack` ? Q.attackIndex + 1 : 0,
              frozen: Se,
              freezeLeft: Math.max(0, Te),
              freezeMax: h.time_stop_max,
              pulling: y?.rotating ?? !1,
              defending: Q.defending,
              guardStacks: Je,
              guardLocked: x > 0,
              guardLockLeft: Math.max(0, x),
              guardWarmup: Q.defending && Q.guardT < Q.guardEnter,
              qilin: nr().map((e) => ({
                id: e.id,
                hp: Math.max(0, Math.round(e.hp)),
                state: e.state,
              })),
              qilinAliveCount: nr().length,
              qilinPoolSize: er.length,
              summon: {
                count: h.summon_count,
                maxAlive: h.summon_max_alive,
                cd: Number(ut.toFixed(2)),
                castLeft: Number(Math.max(0, dt).toFixed(2)),
                castTime: h.summon_cast_time,
                spawned: nr().length,
              },
              fan: {
                angles: [0, h.fan_angle, -h.fan_angle],
                groups: h.fan_groups,
                perGroup: h.fan_per_group,
                waves: h.fan_waves,
                active: ft,
                warnLeft: Number(Math.max(0, T).toFixed(2)),
                balls: jr.filter((e) => e.active && e.owner === `fan`).length,
                clearedCount: E,
              },
              boss: {
                name: `仙`,
                hp: Math.max(0, Math.round($.hp)),
                maxHp: h.boss_hp,
                state: $.state,
                phase: $.phase,
                active: $.active,
                skill: $.skill,
                stagger: $.state === `stunned`,
                warnFlash: G,
                remain:
                  $.state === `slash_windup`
                    ? Number(($.judgeTime - g).toFixed(3))
                    : -1,
              },
              bossVisible: $.active || $e,
              crane: {
                flying: Ye,
                done: Ze,
                transformPhase: S,
                human: $e,
                interactive: !1,
                lockable: !1,
              },
              transform: { phase: S, t: Number(Qe.toFixed(2)), human: $e },
              barrierOn: lt,
              barrierReleased: w,
              barrierRadius: h.arena_radius,
              furnace: {
                broken: pt,
                hit: h.furnace_hit,
                x: At,
                promptRange: h.furnace_prompt_range,
                canHit: fi(),
              },
              ending: {
                phase: D,
                t: Number(O.toFixed(2)),
                titleText: yt,
                thanksText: F,
                creditText: [...bt],
                bgmFade: Number(k.toFixed(3)),
                anyKey: A,
                bgmEnded: !1,
              },
              bgmFade: Number(k.toFixed(3)),
              dialogueSilenceLeft: Number(Math.max(0, st).toFixed(2)),
              dialogueActive: et,
              dialogueIndex: tt,
              dialoguePhase: it,
              dialogueLine: et ? (t?.text ?? ``) : ``,
              dialogueSpeaker: et ? (t?.speaker ?? `boss`) : `boss`,
              dialogueEmotion: et ? (t?.emotion ?? `calm`) : `calm`,
              dialogueChars: Math.floor(nt),
              dialogueTotal: et ? (t?.text.length ?? 0) : 0,
              dialogueDone: rt,
              dialogueTotalLines: e.length,
              dialogueAuto: !0,
              dialogueGapLeft: Number(at.toFixed(2)),
              afterStillLeft: Number(Math.max(0, ot).toFixed(2)),
              kneelReady: $.state === `kneel` && $.kneelT >= h.kneel_wait,
              afterTalkReady:
                it === `after` &&
                $.state === `kneel` &&
                $.kneelT >= h.kneel_wait &&
                !C &&
                !et &&
                Y(Q.pos, $.pos) <= h.dialog_range + 6,
              canTalk:
                (it === `pre` &&
                  $e &&
                  $.state === `dormant` &&
                  !rt &&
                  Y(Q.pos, $.pos) <= h.dialog_range) ||
                (it === `after` &&
                  $.state === `kneel` &&
                  !C &&
                  $.kneelT >= h.kneel_wait &&
                  Y(Q.pos, $.pos) <= h.dialog_range),
              fireUnlocked: !0,
              fireSlotSeen: !1,
              charging: Q.charging,
              sweepCd: Number(Q.sweepCd.toFixed(2)),
              cinematic: !1,
              inscriptions: di(),
              status: b,
              parryCount: Ne,
              pullCount: Pe,
              collisionCount: Fe,
              swingCount: Ie,
              attackHitCount: Le,
              playerHurtCount: Re,
              guardHitCount: ze,
              bossSkillCount: Be,
              fireballCount: Ve,
              meleeSwingCount: He,
              immortalSummonCount: __immSummonSfx,
              immortalSlashCount: __immSlashSfx,
              deaths: Q.deaths,
              kills: Q.kills,
              cleared: je,
              fadeOut: Math.max(0, Me),
              config: {
                parry_window: h.parry_window,
                guard_arc: h.guard_arc,
                boss_hp: h.boss_hp,
                qilin_hp: h.qilin_hp,
                qilin_warn: h.qilin_warn,
                summon_count: h.summon_count,
                summon_max_alive: h.summon_max_alive,
                fan_damage: h.fan_damage,
                fan_perfect_guard: h.fan_perfect_guard,
                slash_damage: h.slash_damage,
                guard_reduce: h.guard_reduce,
                attack_damage_3: h.attack_damage[2],
                player_move_speed: h.player_move_speed,
              },
              aimMode: Ge,
              flash: Ue,
              flashTint: We,
              checklist: vt,
            },
          }),
            (Ue = Math.max(0, Ue - 0.12)),
            (We = Math.max(0, We - 0.02));
        },
        mi = (e) => {
          let t = e.data;
          if (t?.channel === St) {
            if (
              (t.kind === `viewport` &&
                typeof t.width == `number` &&
                typeof t.height == `number` &&
                ((Vn = Math.max(1, t.width)),
                (Hn = Math.max(1, t.height)),
                Wn()),
              t.kind === `pointer` &&
                typeof t.x == `number` &&
                typeof t.y == `number` &&
                ((zn = { x: t.x, y: t.y }), (Rn = !0)),
              t.kind === `tune` && t.tunables !== void 0)
            ) {
              for (let [e, n] of Object.entries(t.tunables))
                typeof n == `number` && e in h && (h[e] = n);
              let e = t.tunables.boss_hp;
              typeof e == `number` && gi(e);
            }
            t.kind === `aim` &&
              (t.aimMode === `free` || t.aimMode === `follow`) &&
              (Ge = t.aimMode),
              t.kind === `ending-skip` &&
                D === `title` &&
                ((D = `credits`),
                (O = h.credit_line_interval * h.credit_lines)),
              t.kind === `voice-state` &&
                (__vState4 = { key: t.key || ``, busy: !!t.busy });
          }
        };
      be?.addEventListener(`message`, mi), be?.start();
      let hi = [],
        gi = (e) => {
          ($.hp = Math.max(0, Math.min(h.boss_hp, e))),
            $.hp <= 0 &&
              $.active &&
              $.state !== `dead` &&
              $.state !== `kneel` &&
              (($.state = `kneel`),
              ($.kneelT = 0),
              (it = `after`),
              (lt = !1),
              (w = !0),
              mr(),
              or());
        };
      (globalThis.__chapter = () => `level4`),
        (globalThis.__parry = {
          snapshot: () => ({
            level: `level4`,
            stage: mt[Ae]?.id,
            x: Number(Q.pos.x.toFixed(2)),
            z: Number(Q.pos.z.toFixed(2)),
            hp: Math.round(Q.hp),
            maxHp: Q.maxHp,
            state: Q.state,
            defending: Q.defending,
            attackDamage: [...h.attack_damage],
            attackRange: [...h.attack_range],
            guardArc: h.guard_arc,
            guardStacks: Je,
            guardLocked: x > 0,
            groundY: Number(B(Q.pos.x).toFixed(2)),
            crane: {
              flying: Ye,
              done: Ze,
              transformPhase: S,
              human: $e,
              interactive: !1,
              lockable: !1,
            },
            transform: { phase: S, t: Number(Qe.toFixed(2)), human: $e },
            qilin: nr().map((e) => ({
              id: e.id,
              hp: Math.round(e.hp),
              state: e.state,
              x: Number(e.pos.x.toFixed(1)),
              z: Number(e.pos.z.toFixed(1)),
              remain:
                e.state === `windup`
                  ? Number((e.judgeTime - g).toFixed(3))
                  : -1,
            })),
            qilinAliveCount: nr().length,
            qilinPoolSize: er.length,
            summon: {
              count: h.summon_count,
              maxAlive: h.summon_max_alive,
              cd: Number(ut.toFixed(2)),
              castLeft: Number(Math.max(0, dt).toFixed(2)),
              spawned: nr().length,
            },
            boss: {
              name: `仙`,
              hp: Math.round($.hp),
              maxHp: h.boss_hp,
              state: $.state,
              phase: $.phase,
              active: $.active,
              skill: $.skill,
              x: Number($.pos.x.toFixed(1)),
              z: Number($.pos.z.toFixed(1)),
              remain:
                $.state === `slash_windup`
                  ? Number(($.judgeTime - g).toFixed(3))
                  : -1,
              warnFlash: G,
              arenaExitOpen: w,
            },
            fan: {
              angles: [0, h.fan_angle, -h.fan_angle],
              active: ft,
              warnLeft: Number(Math.max(0, T).toFixed(2)),
              balls: jr.filter((e) => e.active && e.owner === `fan`).length,
              clearedCount: E,
              waves: h.fan_waves,
            },
            barrier: { on: lt, released: w, radius: h.arena_radius },
            furnace: { broken: pt, x: At, canHit: fi() },
            ending: {
              phase: D,
              t: Number(O.toFixed(2)),
              title: yt,
              thanks: F,
              credits: [...bt],
              bgmFade: Number(k.toFixed(3)),
              anyKey: A,
              bgmEnded: !1,
            },
            frozen: Se,
            pulling: y?.rotating ?? !1,
            pullTarget: y?.target ?? null,
            dialogueActive: et,
            dialogueIndex: tt,
            dialogueDone: rt,
            dialoguePhase: it,
            afterDialogueDone: C,
            dialogueTotalLines: Xr().length,
            charging: Q.charging,
            sweepCd: Number(Q.sweepCd.toFixed(2)),
            dialogueChars: Number(nt.toFixed(1)),
            dialogueLine: et ? (Xr()[tt]?.text ?? ``) : ``,
            dialogueSpeaker: et ? (Xr()[tt]?.speaker ?? `boss`) : `boss`,
            dialogueEmotion: et ? (Xr()[tt]?.emotion ?? `calm`) : `calm`,
            dialogueSilenceLeft: Number(Math.max(0, st).toFixed(2)),
            dialogueGapLeft: Number(at.toFixed(2)),
            afterStillLeft: Number(Math.max(0, ot).toFixed(2)),
            kneelReady: $.state === `kneel` && $.kneelT >= h.kneel_wait,
            afterTalkReady:
              it === `after` &&
              $.state === `kneel` &&
              $.kneelT >= h.kneel_wait &&
              !C &&
              !et &&
              Y(Q.pos, $.pos) <= h.dialog_range + 6,
            canTalk:
              (it === `pre` &&
                $e &&
                $.state === `dormant` &&
                !rt &&
                Y(Q.pos, $.pos) <= h.dialog_range) ||
              (it === `after` &&
                $.state === `kneel` &&
                !C &&
                $.kneelT >= h.kneel_wait &&
                Y(Q.pos, $.pos) <= h.dialog_range),
            parryCount: Ne,
            pullCount: Pe,
            collisionCount: Fe,
            swingCount: Ie,
            attackHitCount: Le,
            playerHurtCount: Re,
            guardHitCount: ze,
            bossSkillCount: Be,
            fireballCount: Ve,
            meleeSwingCount: He,
            fireballsActive: jr.filter((e) => e.active).length,
            fireCooldown: Number(Mt.toFixed(2)),
            cameraAspect: Number(Un.toFixed(4)),
            viewW: Vn,
            viewH: Hn,
            cursorPx: { ...zn },
            cursorScreen: (() => {
              let e = qn(In);
              return { x: Number(e.x.toFixed(2)), y: Number(e.y.toFixed(2)) };
            })(),
            frame: {
              fps: Number(R.toFixed(1)),
              longFrames: V,
              threshold: h.fps_drop_threshold,
            },
            cleared: je,
            errors: hi,
          }),
          sceneDiag: () => ({
            loadedScenes: en.length,
            instanceRoots: tn.length,
            playerRoot: Cn !== void 0,
            bossRoot: cr !== void 0,
            furnaceRoot: vn !== void 0,
            craneFlyRoot: Z !== void 0,
            qilinRoots: er.filter((e) => e.root !== void 0).length,
            qilinAnimators: [...Zn.values()].filter((e) => e !== void 0).length,
            groundY: Number(B(Q.pos.x).toFixed(2)),
            stairTop: Ot,
          }),
          slashWarnStats: () => {
            let e = p.get(lr, se);
            if (!e.ok) return null;
            let t = e.value.pos,
              n = e.value.scale,
              r = e.value.quat;
            return {
              state: $.state,
              visible: Number(t[1]) > -10,
              y: Number(Number(t[1]).toFixed(3)),
              groundY: Number(B($.pos.x).toFixed(3)),
              scale: [
                Number(n[0]).toFixed(3),
                Number(n[1]).toFixed(3),
                Number(n[2]).toFixed(3),
              ],
              uniformScale:
                Math.abs(Number(n[0]) - Number(n[1])) < 0.01 &&
                Math.abs(Number(n[1]) - Number(n[2])) < 0.01,
              flat: Math.abs(Number(r[0])) > 0.3,
            };
          },
          cam: (e, t) => (
            p.set(Fn, se, { pos: [Q.pos.x, e, Q.pos.z + t] }),
            [Q.pos.x, e, Q.pos.z + t]
          ),
          dump: () =>
            Rt.map((e) => {
              let t = p.get(e, ae),
                n = p.get(e, se),
                r = t.ok ? t.value.value : `?`,
                i = n.ok ? n.value.pos : [0, 0, 0],
                a = n.ok ? n.value.scale : [1, 1, 1];
              return `${r}|${Array.from(i)
                .map((e) => e.toFixed(2))
                .join(`,`)}|${Array.from(a)
                .map((e) => e.toFixed(2))
                .join(`,`)}`;
            }),
          warp: (e, t = 0) => {
            (Q.pos.x = Math.max(0, Math.min(jt, e))),
              (Q.pos.z = t),
              (Nn.focus.x = Q.pos.x),
              (Nn.focus.z = Q.pos.z),
              (Nn.focus.y = __camB(Q.pos.x));
            let n = Mn();
            return (
              (Nn.pos = [
                Q.pos.x,
                Math.sin(jn()) * n + Nn.focus.y,
                Q.pos.z + Math.cos(jn()) * n,
              ]),
              p.set(Fn, se, { pos: [...Nn.pos], quat: Pn() }).unwrap(),
              q(Cn, Q.pos.x, B(Q.pos.x), Q.pos.z),
              Qt(Q.pos),
              Q.pos.x
            );
          },
          setBossHp: (e) => (gi(e), $.hp),
          killBoss: () => (($.active = !0), gi(0), (lt = !1), (w = !0), !0),
          setBossPhase: (e) => (($.phase = e === 2 ? 2 : 1), $.phase),
          forceSkill: (e) =>
            e !== `summon` && e !== `slash` && e !== `fan`
              ? !1
              : (($.active = !0), Wr(e), !0),
          forceSummon: () => (($.active = !0), Wr(`summon`), !0),
          forceSlash: () => (($.active = !0), Wr(`slash`), !0),
          forceFan: () => (($.active = !0), Wr(`fan`), !0),
          spawnQilin: (e, t = 0) => ar(e, t) !== void 0,
          killQilinAll: () => or(),
          forceQilinWindup: () => {
            for (let e of nr())
              (e.state = `windup`),
                (e.judgeTime = g + h.qilin_warn),
                (e.lockFace = e.face),
                (e.stateT = 0);
            return !0;
          },
          setQilinCount: (e) => {
            let t = Math.max(0, Math.min(er.length, Math.floor(e)));
            for (let e of er)
              (e.active = !1), q(e.root, 0, -50, 0), q(e.sector, 0, -50, 0);
            for (let e = 0; e < t; e += 1) {
              let t = er[e];
              (t.active = !0),
                (t.dead = !1),
                (t.hp = h.qilin_hp),
                (t.state = `idle`),
                (t.stateT = 0),
                (t.cooldown = 0.5 + e * 0.2),
                (t.pos = { x: 22 + e * 1.2, z: e % 2 == 0 ? -2.5 : 2.5 }),
                ir(t);
            }
            return (Rr = !1), nr().length;
          },
          fanStats: () => ({
            active: ft,
            cleared: E,
            balls: jr.filter((e) => e.active && e.owner === `fan`).length,
            angles: [0, h.fan_angle, -h.fan_angle],
            waves: h.fan_waves,
          }),
          clearFan: () => Pr(Q.pos, 999),
          poolStats: () => ({
            size: er.length,
            alive: nr().length,
            active: er.filter((e) => e.active).length,
            animators: [...Zn.values()].filter((e) => e !== void 0).length,
          }),
          frameStats: () => ({
            fps: Number(R.toFixed(1)),
            longFrames: V,
            threshold: h.fps_drop_threshold,
            frameLongMs: h.frame_long_ms,
          }),
          forceCraneFly: () => ((Ze = !1), (Ye = !1), (Xe = 0), !0),
          skipTransform: () => {
            (S = `done`), ($e = !0), ($.state = `dormant`), q(xn, 0, -50, 0);
            for (let e of Sn) q(e, 0, -50, 0);
            return (
              q(cr, Et, Ot, 0),
              J(cr, h.boss_scale, h.boss_scale, h.boss_scale),
              !0
            );
          },
          setBarrier: (e) => ((lt = !!e), lt),
          barrierStats: () => ({ on: lt, released: w, radius: h.arena_radius }),
          furnaceHit: () => (ei(), pt),
          setEnding: (e) =>
            [
              `none`,
              `fall`,
              `fade`,
              `title`,
              `thanks`,
              `credits`,
              `done`,
            ].includes(e)
              ? ((D = e), (O = 0), !0)
              : !1,
          skipEnding: () => ((D = `done`), (A = !0), (k = 1), (je = !0), !0),
          endingStats: () => ({
            phase: D,
            t: Number(O.toFixed(2)),
            title: yt,
            thanks: F,
            credits: [...bt],
            bgmFade: Number(k.toFixed(3)),
            anyKey: A,
            bgmEnded: !1,
          }),
          forceSilence7: () => (
            (st = h.dialogue_silence_before_7), (ct = !0), st
          ),
          startDialogue: () =>
            (it === `pre` && !rt) ||
            (it === `after` && $.state === `kneel` && !C)
              ? ((et = !0),
                (tt = 0),
                (nt = 0),
                (at = 0),
                (st = 0),
                (ct = !1),
                !0)
              : !1,
          advanceDialogue: () => {
            if (!et) return !1;
            let e = Xr();
            return (
              (at = 0),
              (st = 0),
              tt >= e.length - 1 ? (Zr(), !0) : ((tt += 1), (nt = 0), !0)
            );
          },
          tune: (e) => {
            for (let [t, n] of Object.entries(e)) h[t] = n;
            let t = e.boss_hp;
            return typeof t == `number` && gi(t), !0;
          },
          aimAt: (e, t) => ((In = { x: e, z: t }), (Ln = !0), (Rn = !0), !0),
          clearAim: () => ((Ln = !1), !0),
        }),
        p
          .addSystem(me, {
            name: `parryloop/level4-simulation`,
            before: [oe],
            queries: [],
            fn: () => {
              let e = p.getResource(he),
                t = Math.min(0.05, Math.max(0, p.getResource(pe).delta));
              if (
                ((j += t),
                (M += 1),
                t * 1e3 > h.frame_long_ms && (V += 1),
                j >= 1 && ((R = M / j), (j = 0), (M = 0)),
                _ > 0 && ((_ -= t), (t = 0)),
                (g += t),
                t > 0)
              ) {
                if (
                  (_n(t),
                  oi(t),
                  yr(t),
                  Br(),
                  Vr(),
                  br(t),
                  ti(t),
                  D === `done` &&
                    !je &&
                    ((je = !0), (Me = 1), (b = `按任意键返回`)),
                  (ut = Math.max(0, ut - t)),
                  !Se)
                ) {
                  for (let e of tr()) Yr(e, t);
                  qr(t), Fr(t);
                }
                Jr(t),
                  ui(t),
                  !Ln && Rn && (In = Kn(zn.x, zn.y)),
                  e !== void 0 && li(t, e),
                  je && (Me = Math.max(0, Me - t * 0.5));
              }
              pi();
            },
          })
          .unwrap(),
        d.effect(function* () {
          yield () => {
            be?.removeEventListener(`message`, mi),
              p.removeSystem(me, `parryloop/level4-simulation`).unwrap();
            for (let e of Rt) ce(p, e);
            for (let e of tn) ce(p, e);
            for (let e of en) m.release(e);
          };
        }, `parryloop/level4`);
    },
  },
  Mt = `parryloop/hud`,
  H = [
    Ce.cultivator,
    Ce.fox,
    Ce.immortal,
    Ce.deer,
    Qe.huabiao,
    Qe.incenseBurner,
    Qe.jadeRailing,
    Qe.peachTree,
    Qe.cloudBanner,
  ],
  Nt = [
    Ce.cultivator,
    Ce.immortal,
    Ce.crane,
    Ce.qilin,
    N.alchemyFurnace,
    N.dragonThrone,
    N.screenWall,
    N.elixirCabinet,
    N.craneCandelabrum,
    N.altarTable,
  ],
  Pt = {
    name: `parryloop/chapter`,
    inject: [`world`, `assets`, `gameHost`],
    async apply(e, t) {
      let n = e.gameHost?.port,
        r = 0,
        i,
        a = 0,
        o = !1,
        s = e.assets,
        c = (e) =>
          new Promise((t) => {
            let n = (e) => {
              e <= 0 ? t() : setTimeout(() => n(e - 1), 24);
            };
            n(e);
          }),
        l = async () => {
          if (s === void 0) return;
          let e = performance.now(),
            t = (
              await Promise.all(
                H.map(async (e) => {
                  try {
                    return (await s.load(s.parseGuid(e), `scene`)).ok;
                  } catch {
                    return !1;
                  }
                }),
              )
            ).filter((e) => e === !0).length;
          console.log(
            `[chapter] 第三关素材预热 ${t}/${H.length} · ${Math.round(performance.now() - e)}ms`,
          );
        },
        u = async () => {
          if (s === void 0) return;
          let e = performance.now(),
            t = (
              await Promise.all(
                Nt.map(async (e) => {
                  try {
                    return (await s.load(s.parseGuid(e), `scene`)).ok;
                  } catch {
                    return !1;
                  }
                }),
              )
            ).filter((e) => e === !0).length;
          console.log(
            `[chapter] 第四关素材预热 ${t}/${Nt.length} · ${Math.round(performance.now() - e)}ms`,
          );
        },
        ee = (t) => {
          (r = t),
            (i =
              t === 1
                ? e.plugin(Re, { onCleared: () => re(2) })
                : t === 2
                  ? e.plugin(Xe, { onCleared: () => re(3) })
                  : t === 3
                    ? e.plugin(A, { onCleared: () => re(4) })
                    : e.plugin(V, { onCleared: () => re(`end`) })),
            Promise.resolve(i).catch((e) => {
              console.error(`[chapter] 第 ${t} 关启动失败`, e);
            });
        },
        te = async (e) => {
          if (o || r === e) return;
          o = !0;
          let t = i;
          (i = void 0), (r = 0);
          try {
            e === 3 && (await l(), await c(1)),
              e === 4 && (await u(), await c(1)),
              t !== void 0 && (await t.dispose(), await c(2)),
              ee(e);
          } catch (t) {
            console.warn(`[chapter] 切到第 ${e} 关首挂失活，隔帧重试`, t),
              setTimeout(() => {
                if (!(r !== 0 || o))
                  try {
                    ee(e);
                  } catch (t) {
                    console.error(`[chapter] 第 ${e} 关重试仍失败`, t);
                  }
              }, 64);
          } finally {
            o = !1;
          }
        },
        ne = (e) => {
          e === `end`
            ? (r = 0)
            : e === 3 || e === 4
              ? setTimeout(() => {
                  n?.postMessage({
                    channel: Mt,
                    kind: `chapter-reload`,
                    chapter: e,
                  });
                }, 1200)
              : te(e);
        },
        re = (e) => {
          a === 0 &&
            ((a = e),
            setTimeout(() => {
              let e = a;
              (a = 0), e !== 0 && ne(e);
            }, 0));
        },
        ie = (e) => {
          let t = e.data;
          if (t?.channel !== Mt || t.kind !== `chapter-jump`) return;
          let n =
            t.chapter === 4 ? 4 : t.chapter === 3 ? 3 : t.chapter === 2 ? 2 : 1;
          n === r || o || re(n);
        };
      n?.addEventListener(`message`, ie),
        n?.start(),
        e.effect(() => () => {
          n?.removeEventListener(`message`, ie);
        });
      let ae = (() => {
        try {
          return (
            new URLSearchParams(globalThis.location?.search ?? ``).get(
              `chapter`,
            ) ?? ``
          );
        } catch {
          return ``;
        }
      })();
      ee(ae === `4` ? 4 : ae === `3` ? 3 : (t?.startAt ?? 1));
    },
  };
export { Pt as t };
