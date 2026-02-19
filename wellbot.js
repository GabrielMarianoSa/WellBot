//  CUSTOM CURSOR — bolinha + círculo grande
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");
let mx = window.innerWidth / 2,
  my = window.innerHeight / 2,
  rx = mx,
  ry = my;

document.addEventListener("mousemove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (cursorDot) {
    cursorDot.style.left = mx + "px";
    cursorDot.style.top = my + "px";
  }
});
document.addEventListener("mouseleave", () => {
  if (cursorDot) cursorDot.style.opacity = "0";
  if (cursorRing) cursorRing.style.opacity = "0";
});
document.addEventListener("mouseenter", () => {
  if (cursorDot) cursorDot.style.opacity = "1";
  if (cursorRing) cursorRing.style.opacity = "";
});

(function animateRing() {
  rx += (mx - rx) * 0.09;
  ry += (my - ry) * 0.09;
  if (cursorRing) {
    cursorRing.style.left = rx + "px";
    cursorRing.style.top = ry + "px";
  }
  requestAnimationFrame(animateRing);
})();

//  DEMO MODAL
function openDemo() {
  const m = document.getElementById("demo-modal");
  if (m) m.classList.add("active");
}

//  SCROLL REVEAL
const revObs = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    }),
  { threshold: 0.1 },
);
document.querySelectorAll(".reveal").forEach((el) => revObs.observe(el));

//  COLOR SWATCHES
const robotColors = [
  { hex: "#2563EB", name: "Azul Elite" },
  { hex: "#06B6D4", name: "Ciano Tech" },
  { hex: "#10B981", name: "Verde" },
  { hex: "#8B5CF6", name: "Violeta" },
  { hex: "#F59E0B", name: "Ambar" },
  { hex: "#EF4444", name: "Rubi" },
  { hex: "#F1F5F9", name: "Platina" },
];
let currentColor = robotColors[0].hex;
const sc = document.getElementById("swatches");
if (sc)
  robotColors.forEach((c, i) => {
    const s = document.createElement("div");
    s.className = "swatch" + (i === 0 ? " active" : "");
    s.style.background = c.hex;
    s.style.boxShadow = i === 0 ? `0 0 10px ${c.hex}` : "none";
    s.title = c.name;
    s.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach((x) => {
        x.classList.remove("active");
        x.style.boxShadow = "none";
      });
      s.classList.add("active");
      s.style.boxShadow = `0 0 10px ${c.hex}`;
      currentColor = c.hex;
    });
    sc.appendChild(s);
  });

//  CANVAS ROBOT
const canvas = document.getElementById("robot-canvas");
if (!canvas) throw new Error("No canvas");
const ctx = canvas.getContext("2d");

let assemblyProgress = 0,
  targetAssembly = 0,
  rotAngle = 0,
  targetRot = 0;
let isDragging = false,
  lastDX = 0,
  totalDelta = 0;
let isAngry = false,
  angryPhase = 0,
  speechTimeout;
const robotSec = document.getElementById("robot-section");
const bubble = document.getElementById("speech-bubble");
const aFill = document.getElementById("assembly-fill");
const aLabel = document.getElementById("assembly-label");

function updateAssembly() {
  if (!robotSec) return;
  const r = robotSec.getBoundingClientRect(),
    vh = window.innerHeight;
  targetAssembly = Math.max(
    0,
    Math.min(1, 1 - (r.top - vh * 0.1) / (vh * 0.75)),
  );
}
window.addEventListener("scroll", updateAssembly);
updateAssembly();

canvas.addEventListener("mousedown", (e) => {
  if (assemblyProgress < 0.8) return;
  isDragging = true;
  lastDX = e.clientX;
  totalDelta = 0;
  canvas.style.cursor = "grabbing";
});
document.addEventListener("mouseup", () => {
  isDragging = false;
  canvas.style.cursor = "grab";
});
document.addEventListener("mousemove", (e) => {
  if (!isDragging) return;
  const dx = e.clientX - lastDX;
  lastDX = e.clientX;
  totalDelta += Math.abs(dx);
  targetRot += dx * 0.012;
  if (totalDelta > 55) showAngry();
});
canvas.addEventListener("touchstart", (e) => {
  if (assemblyProgress < 0.8) return;
  isDragging = true;
  lastDX = e.touches[0].clientX;
  totalDelta = 0;
});
document.addEventListener("touchend", () => (isDragging = false));
document.addEventListener("touchmove", (e) => {
  if (!isDragging) return;
  const dx = e.touches[0].clientX - lastDX;
  lastDX = e.touches[0].clientX;
  totalDelta += Math.abs(dx);
  targetRot += dx * 0.012;
  if (totalDelta > 55) showAngry();
});
function showAngry() {
  isAngry = true;
  if (bubble) bubble.classList.add("show");
  clearTimeout(speechTimeout);
  speechTimeout = setTimeout(() => {
    if (bubble) bubble.classList.remove("show");
    setTimeout(() => (isAngry = false), 500);
  }, 3000);
}

//  3D HELPERS
function hexRgb(h) {
  return [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
}
function rgb(r, g, b, a) {
  return a != null
    ? `rgba(${r | 0},${g | 0},${b | 0},${a})`
    : `rgb(${r | 0},${g | 0},${b | 0})`;
}
function sc_(c, t) {
  return [c[0] * t, c[1] * t, c[2] * t];
}
function mix(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
function cl(c) {
  return [Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2])];
}

function cylGrad(x1, x2, c, rot) {
  const g = ctx.createLinearGradient(x1, 0, x2, 0);
  const sp = Math.max(0.12, Math.min(0.88, 0.38 - rot * 0.2));
  const dark = sc_(c, 0.11),
    base = sc_(c, 0.55),
    lit = cl(sc_(c, 1.05)),
    spec = cl(sc_(c, 1.45));
  g.addColorStop(0, rgb(...dark));
  g.addColorStop(Math.max(0, sp - 0.3), rgb(...base));
  g.addColorStop(Math.max(0, sp - 0.08), rgb(...lit));
  g.addColorStop(sp, rgb(...spec));
  g.addColorStop(Math.min(1, sp + 0.07), "rgba(255,255,255,.48)");
  g.addColorStop(Math.min(1, sp + 0.22), rgb(...lit));
  g.addColorStop(1, rgb(...dark));
  return g;
}
function sphGrad(cx, cy, rad, c, rot) {
  const shX = cx - rad * (0.28 + 0.2 * Math.sin(rot)),
    shY = cy - rad * 0.32;
  const g = ctx.createRadialGradient(shX, shY, 0, cx, cy, rad);
  g.addColorStop(0, "rgba(255,255,255,.94)");
  g.addColorStop(0.16, "rgba(255,255,255,.32)");
  g.addColorStop(0.42, rgb(...c));
  g.addColorStop(1, rgb(...sc_(c, 0.1)));
  return g;
}
function rr(x, y, w, h, r, fill, stroke, sw) {
  if (w <= 0 || h <= 0) return;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, [r]);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw || 1.5;
    ctx.stroke();
  }
}
function box3D(cx, y1, y2, hw, sdr, c, rot, cr) {
  const absC = Math.abs(Math.cos(rot)),
    absS = Math.abs(Math.sin(rot));
  const fhw = hw * absC,
    sw2 = hw * sdr * absS,
    h = y2 - y1;
  if (sw2 > 1) {
    const sx = Math.cos(rot) >= 0 ? cx + fhw - 1 : cx - fhw - sw2 + 1;
    const sdG = ctx.createLinearGradient(0, y1, 0, y2);
    const sl = Math.cos(rot) >= 0 ? 0.19 : 0.23;
    sdG.addColorStop(0, rgb(...sc_(c, sl * 1.6)));
    sdG.addColorStop(0.45, rgb(...sc_(c, sl)));
    sdG.addColorStop(1, rgb(...sc_(c, sl * 0.5)));
    ctx.fillStyle = sdG;
    ctx.beginPath();
    ctx.rect(sx, y1, sw2, h);
    ctx.fill();
    const ex = Math.cos(rot) >= 0 ? cx + fhw : cx - fhw;
    ctx.strokeStyle = "rgba(255,255,255,.1)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ex, y1);
    ctx.lineTo(ex, y2);
    ctx.stroke();
  }
  if (fhw > 1) {
    ctx.fillStyle = cylGrad(cx - fhw, cx + fhw, c, rot);
    rr(cx - fhw, y1, fhw * 2, h, cr || 12);
    rr(cx - fhw, y1, fhw * 2, h, cr || 12, null, "rgba(255,255,255,.07)", 1);
  }
}

//  DRAW ROBOT
function draw(p, rot, t) {
  const W = canvas.width,
    H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const c = hexRgb(currentColor),
    cx = W / 2,
    cy = H / 2 - 15;
  const absC = Math.abs(Math.cos(rot));

  // Ground shadow
  if (p > 0.1) {
    const sw = 140 * absC * p,
      sa = Math.min(0.55, p * 0.65);
    const sg = ctx.createRadialGradient(cx, cy + 208, 4, cx, cy + 208, sw);
    sg.addColorStop(0, rgb(...c, 0.8 * sa));
    sg.addColorStop(0.5, rgb(0, 0, 0, 0.5 * sa));
    sg.addColorStop(1, "transparent");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 208, sw, sw * 0.27, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // BG glow
  if (p > 0.45) {
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 220);
    bg.addColorStop(0, rgb(...c, 0.09 * p));
    bg.addColorStop(1, "transparent");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  ctx.translate(cx, cy);

  const ps = {
    feet: { dy: p < 0.18 ? (1 - p * 5.56) * 135 : 0, a: Math.min(1, p * 5.56) },
    legs: {
      dy: p < 0.32 ? (1 - Math.min(1, (p - 0.14) * 5)) * 90 : 0,
      a: Math.min(1, Math.max(0, (p - 0.14) * 5)),
    },
    torso: {
      dy: p < 0.5 ? (1 - Math.min(1, (p - 0.3) * 5)) * 65 : 0,
      a: Math.min(1, Math.max(0, (p - 0.3) * 5)),
    },
    arms: {
      dy: p < 0.68 ? (1 - Math.min(1, (p - 0.48) * 5.5)) * 52 : 0,
      a: Math.min(1, Math.max(0, (p - 0.48) * 5.5)),
    },
    head: {
      dy: p < 0.86 ? (1 - Math.min(1, (p - 0.64) * 5.26)) * -95 : 0,
      a: Math.min(1, Math.max(0, (p - 0.64) * 5.26)),
    },
    det: { dy: 0, a: Math.min(1, Math.max(0, (p - 0.82) * 5.5)) },
  };

  const lx = -34 * Math.cos(rot),
    rx = 34 * Math.cos(rot);
  const floatY = p > 0.9 ? Math.sin(t * 0.0018) * 3 : 0;
  const floatTilt = p > 0.9 ? Math.sin(t * 0.0014) * 0.02 : 0;

  ctx.translate(0, floatY);
  ctx.rotate(floatTilt);

  // FEET
  ctx.globalAlpha = ps.feet.a;
  ctx.save();
  ctx.translate(0, ps.feet.dy);
  box3D(lx, 175, 202, 28, 0.52, sc_(c, 0.65), rot, 8);
  box3D(rx, 175, 202, 28, 0.52, sc_(c, 0.65), rot, 8);
  ctx.restore();

  // LEGS
  ctx.globalAlpha = ps.legs.a;
  ctx.save();
  ctx.translate(0, ps.legs.dy);
  box3D(lx, 108, 172, 17, 0.45, c, rot, 9);
  box3D(rx, 108, 172, 17, 0.45, c, rot, 9);
  ctx.restore();

  // TORSO
  ctx.globalAlpha = ps.torso.a;
  ctx.save();
  ctx.translate(0, ps.torso.dy);
  box3D(0, -14, 108, 60, 0.52, c, rot, 20);
  box3D(0, 100, 118, 47, 0.45, sc_(c, 0.62), rot, 7);

  // Chest screen
  const pw = 42 * absC;
  if (pw > 5) {
    rr(-pw, 6, pw * 2, 58, 10, "rgba(0,5,20,.82)", rgb(...c, 0.4), 1.5);
    if (p > 0.7 && pw > 12) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-pw + 3, 6, pw * 2 - 6, 58);
      ctx.clip();
      ctx.strokeStyle = rgb(...c, 0.95);
      ctx.lineWidth = 1.5;
      ctx.shadowColor = rgb(...c);
      ctx.shadowBlur = 6;
      ctx.beginPath();
      const ew = pw * 2 - 12,
        ex0 = -pw + 6,
        ey = 36;
      const ph = t * 0.0025;
      ctx.moveTo(ex0, ey);
      for (let i = 0; i <= ew; i += 1.5) {
        const xp = i / ew,
          xi = (xp + ph) % 1;
        let yo =
          xi > 0.12 && xi < 0.17
            ? -19
            : xi >= 0.17 && xi < 0.21
              ? 22
              : xi >= 0.21 && xi < 0.27
                ? -10
                : xi >= 0.27 && xi < 0.32
                  ? 0
                  : Math.sin(xi * Math.PI * 2) * 2;
        ctx.lineTo(ex0 + i, ey + yo * (pw / 42));
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    } else if (p > 0.45) {
      const cg = ctx.createRadialGradient(0, 35, 2, 0, 35, 20 * absC);
      cg.addColorStop(0, "#fff");
      cg.addColorStop(0.3, rgb(...c));
      cg.addColorStop(1, "transparent");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 35, 14 * absC, 0, Math.PI * 2);
      ctx.fill();
    }
    // Status dots
    ctx.shadowColor = rgb(...c);
    ctx.shadowBlur = 7;
    [-0.8, 0, 0.8].forEach((dx, i) => {
      ctx.fillStyle = i === 1 ? "rgba(255,255,255,.9)" : rgb(...c);
      ctx.beginPath();
      ctx.arc(dx * 5 * absC, 72, 3.5 * absC, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
  }
  ctx.restore();

  // ARMS helper
  function arm(side) {
    const sg = side === "L" ? -1 : 1;
    const ax = sg * 70 * absC,
      ahw = 14 * absC;
    ctx.save();
    ctx.translate(0, ps.arms.dy);
    ctx.fillStyle = sphGrad(ax, 0, 19 * absC, c, rot);
    ctx.shadowColor = rgb(...c);
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(ax, 0, 19 * absC, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    box3D(ax, 12, 76, ahw, 0.46, c, rot, 10);
    ctx.fillStyle = sphGrad(ax, 76, 13 * absC, c, rot);
    ctx.beginPath();
    ctx.ellipse(ax, 76, 13 * absC, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    box3D(ax, 80, 128, ahw * 0.82, 0.44, sc_(c, 0.82), rot, 8);
    ctx.fillStyle = sphGrad(ax, 128, 15 * absC, c, rot);
    ctx.shadowColor = rgb(...c);
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(ax, 128, 15 * absC, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  ctx.globalAlpha = ps.arms.a;
  rot >= 0 ? arm("L") : arm("R");

  // HEAD
  ctx.globalAlpha = ps.head.a;
  ctx.save();
  ctx.translate(0, ps.head.dy);
  box3D(0, -28, -8, 20, 0.42, sc_(c, 0.52), rot, 5);
  ctx.fillStyle = sphGrad(0, -25, 15 * absC, sc_(c, 0.58), rot);
  ctx.beginPath();
  ctx.ellipse(0, -25, 15 * absC, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  box3D(0, -118, -28, 52, 0.52, c, rot, 24);

  // Eyes
  const vw = 37 * absC;
  if (vw > 4) {
    rr(-vw, -103, vw * 2, 33, 9, "rgba(0,4,18,.9)", rgb(...c, 0.4), 1.5);
    const angry = isAngry && p > 0.85;
    if (angry) {
      const ex = 14 * absC;
      ctx.strokeStyle = rgb(...c);
      ctx.lineWidth = 3 * absC;
      ctx.shadowColor = rgb(...c);
      ctx.shadowBlur = 12;
      [
        [
          [-vw + 4, -100],
          [-vw + 4 + ex * 1.4, -88],
        ],
        [
          [-vw + 4 + ex * 1.4, -100],
          [-vw + 4, -88],
        ],
        [
          [vw - 4 - ex * 1.4, -100],
          [vw - 4, -88],
        ],
        [
          [vw - 4, -100],
          [vw - 4 - ex * 1.4, -88],
        ],
      ].forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.stroke();
      });
      ctx.strokeStyle = "#F87171";
      ctx.shadowColor = "#F87171";
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.moveTo(-vw + 3, -106);
      ctx.lineTo(-vw + 3 + ex * 1.7, -116);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(vw - 3, -106);
      ctx.lineTo(vw - 3 - ex * 1.7, -116);
      ctx.stroke();
      ctx.shadowBlur = 0;
      angryPhase += 0.2;
      const mh = 7 + Math.abs(Math.sin(angryPhase)) * 13,
        mw = 28 * absC;
      ctx.fillStyle = rgb(...c);
      ctx.shadowColor = rgb(...c);
      ctx.shadowBlur = 10;
      rr(-mw / 2, -64, mw, mh, 4, rgb(...c));
      ctx.shadowBlur = 0;
    } else {
      const eox = 15 * absC,
        eyw = -86;
      ctx.fillStyle = sphGrad(-eox, eyw, 11 * absC, c, rot);
      ctx.shadowColor = rgb(...c);
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.ellipse(-eox, eyw, 11 * absC, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sphGrad(eox, eyw, 11 * absC, c, rot);
      ctx.beginPath();
      ctx.ellipse(eox, eyw, 11 * absC, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Scan line
      const sl = -103 + 33 * ((t * 0.001) % 1);
      ctx.fillStyle = rgb(...c, 0.14);
      rr(-vw, sl, vw * 2, 3, 1, rgb(...c, 0.14));
      // Smile
      ctx.strokeStyle = rgb(...c);
      ctx.lineWidth = 2.5;
      ctx.shadowColor = rgb(...c);
      ctx.shadowBlur = 9;
      ctx.beginPath();
      ctx.arc(0, -64.5, 22 * absC, 0.22, Math.PI - 0.22);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }
  // Screws
  if (p > 0.8) {
    ctx.fillStyle = rgb(...sc_(c, 0.38));
    [
      [46, -80],
      [-46, -80],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x * absC, y, 4.5 * absC, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  // Antenna
  ctx.strokeStyle = rgb(...c);
  ctx.lineWidth = 2.5;
  ctx.shadowColor = rgb(...c);
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.lineTo(0, -150);
  ctx.stroke();
  ctx.fillStyle = sphGrad(
    0,
    -157,
    10,
    [
      Math.min(255, c[0] * 1.3),
      Math.min(255, c[1] * 1.3),
      Math.min(255, c[2] * 1.3),
    ],
    rot,
  );
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, -157, 10, 0, Math.PI * 2);
  ctx.fill();
  const ra = 0.5 + 0.5 * Math.sin(t * 0.0045);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = rgb(...c, ra * 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, -157, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgb(...c, ra * 0.3);
  ctx.beginPath();
  ctx.arc(0, -157, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Front arm
  ctx.globalAlpha = ps.arms.a;
  rot >= 0 ? arm("R") : arm("L");

  // Details
  ctx.globalAlpha = ps.det.a;
  ctx.save();
  ctx.translate(0, ps.torso.dy);
  ctx.strokeStyle = rgb(...c, 0.22);
  ctx.lineWidth = 0.8;
  const dw = 36 * absC;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-dw, 18 + i * 13);
    ctx.lineTo(dw, 18 + i * 13);
    ctx.stroke();
  }
  ctx.restore();

  ctx.globalAlpha = 1;
  ctx.restore();
  if (aFill) aFill.style.width = p * 100 + "%";
  if (aLabel)
    aLabel.textContent =
      p < 0.04
        ? "Role para montar o W-1"
        : p < 0.99
          ? `Montando W-1... ${(p * 100) | 0}%`
          : "W-1 Pronto! Arraste para girar";
}

//  LOOP
let lastT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(50, t - lastT) / 16.67;
  lastT = t;
  assemblyProgress += (targetAssembly - assemblyProgress) * 0.065 * dt;
  assemblyProgress = Math.max(0, Math.min(1, assemblyProgress));
  rotAngle += (targetRot - rotAngle) * 0.09 * dt;
  if (!isDragging && assemblyProgress > 0.95)
    targetRot += Math.sin(t * 0.0007) * 0.003 * dt;
  draw(assemblyProgress, rotAngle, t);
}
requestAnimationFrame(loop);
