/* Heatwave background */
const heatwaveEl = document.getElementById("heatwave");
const heatwave = window.createHeatwave ? createHeatwave(heatwaveEl, {
  colors: ["#1e0b2b", "#561640", "#a32c2c", "#e8622a", "#ffa54a"],
  source: "bottom",
  spacing: 1.1,
  spread: 1.05,
  heat: 0.85,
  fill: 0.15,
  haze: 0.25,
  shimmer: 0.6,
  grain: 0.12,
  speed: 0.8,
  mouseStrength: 1.2
}) : null;
/* Dim the background as you scroll past the hero so text stays readable. */
function dimHeatwave() {
  const progress = Math.min(1, scrollY / (innerHeight * 0.8));
  heatwaveEl.style.opacity = String(0.9 - progress * 0.55);
}
addEventListener("scroll", dimHeatwave, { passive: true });
dimHeatwave();

/* Project illustrations */
const ink = { purple: "#ff9a5c", yellow: "#ffd27a", white: "#f4efe8", dim: "#9b929f", line: "#5a4a50" };
function line(ctx, points, color = ink.line, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}
function label(ctx, value, x, y, color = ink.white, size = 16) {
  ctx.fillStyle = color;
  ctx.font = `600 ${size}px "Courier New", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
function dot(ctx, x, y, color = ink.yellow, size = 5) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}
function box(ctx, x, y, w, h, name, color = ink.purple) {
  ctx.fillStyle = "#17141c";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
  label(ctx, name, x + w / 2, y + h / 2, color);
}
function pulse(ctx, path, fraction, color) {
  const segments = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  let remaining = (fraction % 1) * segments.reduce((a, b) => a + b, 0);
  for (const [i, length] of segments.entries()) {
    if (remaining <= length) {
      const [x, y] = path[i];
      const [nextX, nextY] = path[i + 1];
      dot(ctx, x + (nextX - x) * remaining / length, y + (nextY - y) * remaining / length, color);
      return;
    }
    remaining -= length;
  }
}

const scenes = {
  qubits(ctx, time) {
    const shot = Math.floor(time / 1.6);
    const pick = i => ((Math.sin((i + 1) * 12.9898 + shot * 78.233) * 43758.5453) % 1 + 1) % 1 > .5;
    label(ctx, "16 QUBITS · QAOA ON IBM_FEZ", 320, 62, ink.dim, 13);
    for (let i = 0; i < 16; i += 1) {
      const x = 95 + i * 30;
      const kept = pick(i);
      const glow = .5 + .5 * Math.sin(time * 4 + i * .7);
      ctx.strokeStyle = kept ? ink.yellow : ink.line;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, 130, 10, 0, Math.PI * 2);
      ctx.stroke();
      if (kept) dot(ctx, x, 130, ink.yellow, 4 + 2 * glow);
      line(ctx, [[x, 142], [x, 176]], kept ? ink.purple : ink.line, kept ? 2 : 1);
      ctx.fillStyle = kept ? "#6b3a2a" : "#2a2230";
      ctx.fillRect(x - 11, 180, 22, 34);
    }
    label(ctx, "NEURON GROUPS KEPT", 320, 240, ink.purple, 14);
    label(ctx, "56× FASTER THAN BRUTE FORCE", 320, 272, ink.white, 15);
  },
  mux(ctx, time) {
    const write = [[158, 108], [196, 108], [232, 144], [258, 144]];
    const read = [[158, 212], [196, 212], [232, 176], [258, 176]];
    const out = [[350, 160], [440, 160]];
    const selected = Math.floor(time / 2) % 2 ? read : write;
    const color = selected === write ? ink.yellow : ink.purple;
    line(ctx, write, selected === write ? color : ink.line);
    line(ctx, read, selected === read ? color : ink.line);
    line(ctx, out, color);
    box(ctx, 41, 86, 117, 44, "I/O WRITE", selected === write ? color : ink.dim);
    box(ctx, 41, 190, 117, 44, "RTU READ", selected === read ? color : ink.dim);
    box(ctx, 258, 120, 92, 80, "MUX", color);
    box(ctx, 440, 112, 157, 96, "SCENE SRAM", color);
    label(ctx, "512 × 16", 519, 230, ink.dim, 14);
    pulse(ctx, selected, time * .53 + .18, color);
    pulse(ctx, out, time * .53 + .6, color);
  },
  ethernet(ctx, time) {
    const control = Math.floor(time / 2.6) % 2;
    label(ctx, "2-BIT HEADER", 99, 98, ink.dim, 13);
    label(ctx, "64-BIT BLOCK FIELD", 356, 98, ink.dim, 13);
    box(ctx, 52, 120, 94, 66, control ? "10" : "01", ink.yellow);
    for (let i = 0; i < 8; i += 1) {
      const color = i === Math.floor(time * 5) % 8 ? ink.yellow : ink.purple;
      box(ctx, 146 + i * 55, 120, 55, 66, control && i === 0 ? "78" : "b" + i, color);
    }
    label(ctx, control ? "CONTROL BLOCK · START LANE 0" : "DATA BLOCK", 320, 229, ink.white, 15);
  },
  array(ctx, time) {
    const wave = time * 4 % 16;
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        const x = 195 + col * 33;
        const y = 46 + row * 33;
        ctx.fillStyle = Math.abs(row + col - wave) < 1.2 ? ink.yellow : "#2a2230";
        ctx.fillRect(x, y, 26, 26);
      }
    }
    label(ctx, "ROWS", 103, 160, ink.purple);
    label(ctx, "8 × 8 MAC", 520, 160, ink.purple);
    line(ctx, [[135, 160], [177, 160]], ink.purple);
    line(ctx, [[443, 160], [474, 160]], ink.purple);
  },
  pwm(ctx, time) {
    const square = (y, count, duty, color) => {
      const points = [[120, y - 32]];
      const period = 436 / count;
      for (let i = 0; i < count; i += 1) {
        const x = 120 + i * period;
        points.push([x, y - 32], [x + duty * period, y - 32], [x + duty * period, y], [x + period, y]);
      }
      line(ctx, points, color, 3);
    };
    label(ctx, "SCLK", 70, 108, ink.purple);
    label(ctx, "PWM", 70, 224, ink.yellow);
    square(124, 8, .5, ink.purple);
    square(240, 3, .46 + .24 * Math.sin(time * 1.2), ink.yellow);
    const cursor = 120 + (time * 92 % 436);
    line(ctx, [[cursor, 70], [cursor, 267]], ink.white, 1);
  },
  fifo(ctx, time) {
    const filled = [1, 2, 3, 4, 3, 2][Math.floor(time * 1.3) % 6];
    for (let i = 0; i < 4; i += 1) {
      box(ctx, 132 + i * 95, 126, 80, 65, i < filled ? "0" + (i + 1) : "—", i < filled ? ink.yellow : ink.line);
    }
    label(ctx, "WRITE", 74, 159, ink.purple);
    label(ctx, "READ", 563, 159, ink.purple);
    label(ctx, filled + " / 4 WORDS", 320, 229, ink.dim);
    line(ctx, [[97, 176], [122, 176]], ink.purple);
    line(ctx, [[507, 176], [537, 176]], ink.purple);
  },
  ldo(ctx, time) {
    const input = Array.from({ length: 100 }, (_, i) => [55 + i * 1.52, 157 + 19 * Math.sin(i * .12 - time * 3)]);
    line(ctx, input, ink.purple, 3);
    box(ctx, 250, 119, 140, 78, "LDO", ink.white);
    line(ctx, [[390, 158], [580, 158]], ink.yellow, 3);
    pulse(ctx, [[396, 158], [575, 158]], time * .5 + .15);
    label(ctx, "INPUT", 124, 211, ink.dim);
    label(ctx, "3.3 V OUTPUT", 501, 211, ink.yellow);
  },
  arm(ctx, time) {
    const x = 435 + 62 * Math.sin(time * .92);
    const y = 180 + 28 * Math.cos(time * 1.8);
    const hinge = [258, 90 + 15 * Math.sin(time * 1.3)];
    const elbow = [358, 116 + 18 * Math.cos(time)];
    line(ctx, [[142, 237], [178, 237], [178, 204], hinge, elbow, [x - 13, y]], ink.purple, 9);
    for (const [xx, yy] of [[178, 204], hinge, elbow]) dot(ctx, xx, yy, ink.white, 8);
    ctx.strokeStyle = ink.yellow;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 13, y - 13, 26, 26);
    dot(ctx, x, y, ink.yellow, 3);
    label(ctx, "TARGET", x, y + 28, ink.yellow, 13);
    line(ctx, [[98, 244], [545, 244]], ink.line);
  },
  transfer(ctx, time) {
    box(ctx, 66, 111, 130, 91, "DEVICE A");
    box(ctx, 444, 111, 130, 91, "DEVICE B");
    const path = [[196, 156], [444, 156]];
    line(ctx, path, ink.line);
    for (let i = 0; i < 3; i += 1) pulse(ctx, path, time * .6 + i / 3, ink.yellow);
    label(ctx, "LOCAL NETWORK", 320, 217, ink.dim, 13);
  },
  stats(ctx, time) {
    const heights = [12, 28, 55, 92, 134, 154, 138, 98, 64, 32, 12];
    line(ctx, [[103, 67], [103, 247], [548, 247]], ink.line);
    heights.forEach((h, i) => {
      const height = h * (.91 + .09 * Math.sin(time * 2 + i * .65));
      ctx.fillStyle = "#6b3a2a";
      ctx.fillRect(111 + i * 39, 246 - height, 35, height);
    });
    const curve = Array.from({ length: 120 }, (_, i) => {
      const x = 109 + i * 3.55;
      return [x, 245 - 158 * Math.exp(-.5 * ((x - 325) / 77) ** 2)];
    });
    line(ctx, curve, ink.yellow, 3);
    label(ctx, "FITTED DENSITY", 325, 50, ink.dim, 13);
  }
};

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const drawings = new Map();
const onScreen = new Set();
let pendingFrame = 0;

function draw(canvas, time) {
  let ctx = drawings.get(canvas);
  if (!ctx) drawings.set(canvas, ctx = canvas.getContext("2d"));
  ctx.fillStyle = "#121016";
  ctx.fillRect(0, 0, 640, 320);
  for (let x = 16; x < 640; x += 16) {
    for (let y = 16; y < 320; y += 16) dot(ctx, x, y, "#ffffff14", .7);
  }
  scenes[canvas.dataset.scene](ctx, time);
}
function frame(timestamp) {
  pendingFrame = 0;
  if (document.hidden || !onScreen.size) return;
  for (const canvas of onScreen) draw(canvas, timestamp / 1000);
  if (!motion.matches) pendingFrame = requestAnimationFrame(frame);
}
function syncAnimation() {
  cancelAnimationFrame(pendingFrame);
  pendingFrame = 0;
  if (motion.matches || document.hidden) for (const canvas of onScreen) draw(canvas, .6);
  else if (onScreen.size) pendingFrame = requestAnimationFrame(frame);
}
const canvases = Array.from(document.querySelectorAll(".art canvas"));
canvases.forEach(canvas => draw(canvas, .6));
if ("IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(entries => {
    for (const entry of entries) entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target);
    syncAnimation();
  });
  canvases.forEach(canvas => watcher.observe(canvas));
}
document.addEventListener("visibilitychange", syncAnimation);
motion.addEventListener("change", syncAnimation);

/* Project filters */
const filterBar = document.querySelector(".filters");
const filterButtons = Array.from(filterBar.querySelectorAll("button"));
const projectCards = Array.from(document.querySelectorAll(".project"));
function applyFilter(name) {
  for (const button of filterButtons) button.setAttribute("aria-pressed", String(button.dataset.filter === name));
  for (const card of projectCards) card.hidden = name !== "all" && card.dataset.category !== name;
}
filterButtons.forEach(button => button.addEventListener("click", () => applyFilter(button.dataset.filter)));
filterBar.hidden = false;

/* Logos that fail to load fall back to initials */
for (const img of document.querySelectorAll(".logo img")) {
  img.addEventListener("error", () => { img.hidden = true; });
  if (img.complete && img.naturalWidth === 0) img.hidden = true;
}

/* Fade sections in */
if ("IntersectionObserver" in window && !motion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("in"); reveal.unobserve(entry.target); }
  }, { rootMargin: "0px 0px -10% 0px" });
  document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
}
