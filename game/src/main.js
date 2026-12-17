// THE MIDNIGHT AQUARIUM — a scene-first stealth game.
// You are the octopus. One drifting ink cloud is safe ground; the
// wardens' orange cones are not. Steal the pearl, reach the EXIT
// hatch unseen. Layout rule: the play field owns 440 of 640 px of
// height (69%); text lives in one roster strip + icon verbs below.
import { TANKS, TIDES, COVER_KINDS, WARDEN_KINDS, VERBS, RULES, levelAt, campaign } from "./data.js";

const cv = document.getElementById("tank");
const ctx = cv.getContext("2d");
const W = 1024, H = 640, FIELD_Y = 52, FIELD_H = 440; // 52..492 scene
const LEVELS = campaign();

let levelIndex = 170; // LV171, the cover level
let state = null;
let showAlmanac = false;
const keys = new Set();
let audio = null;

function beep(freq, dur = 0.09, type = "sine", gain = 0.04) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* silent play: on-screen labels carry every cue */ }
}

function startLevel(i) {
  const lv = levelAt(i);
  const names = ["Pike", "Mora", "Eel", "Ray"];
  const tells = ["fin flick", "shell click", "bubble pop", "tail swish"];
  state = {
    lv, t: 0, wary: 0, peak: 0, shells: RULES.shellsPerLevel,
    toll: 0, hasPearl: false, done: false, caught: false, msg: "",
    octo: { x: 330, y: 330, r: 30 },
    ink: { x: 330, y: 330, r: 118, life: RULES.inkWindowSeconds },
    pearl: { x: 742, y: 392 },
    exit: { x: 918, y: 118 },
    wardens: names.map((name, k) => ({
      name, tell: tells[k],
      x: [560, 700, 210, 820][k], y: [190, 300, 410, 420][k],
      base: [2.6, 3.4, 0.4, 2.9][k], phase: k * 1.7,
      timer: [1.4, 0, 0.8, 2.2][k], state: ["turns", "WARY 76%", "nods", "turns"][k],
    })),
    shell: null, dimUntil: 0,
  };
}

function coneAngle(wd) { return wd.base + Math.sin(state.t * 0.55 + wd.phase) * 0.85; }
function inCone(x, y, wd) {
  const dx = x - wd.x, dy = y - wd.y, d = Math.hypot(dx, dy);
  if (d > 265) return 0;
  let diff = Math.atan2(dy, dx) - coneAngle(wd);
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return Math.abs(diff) < 0.42 ? 1 - d / 340 : 0;
}
function inInk(x, y) { return Math.hypot(x - state.ink.x, y - state.ink.y) < state.ink.r && state.ink.life > 0; }

function verb(n) {
  if (!state || state.done) return;
  if (n === 1) { state.ink.x = state.octo.x; state.ink.y = state.octo.y; state.ink.life = RULES.inkWindowSeconds; state.msg = "INK SLIP seen +0% — 2.6s window"; beep(220); }
  if (n === 2 && state.shells > 0) {
    state.shells--; state.shell = { x: state.octo.x + 190, y: state.octo.y - 70, t: 0 };
    state.wardens[3].base = Math.atan2(state.shell.y - state.wardens[3].y, state.shell.x - state.wardens[3].x);
    state.msg = `SHELL TOSS noise r=${RULES.shellNoiseRadius} — Ray turns (${state.shells} left)`; beep(880, 0.07, "triangle");
  }
  if (n === 3) { state.toll += RULES.waitTollDollars; state.wardens.forEach((w, k) => { w.phase = k * 1.7; }); state.wary = Math.max(0, state.wary - 30); state.msg = `WAIT toll -$${RULES.waitTollDollars} — patrols reset`; beep(330); }
  if (n === 5) { state.dimUntil = state.t + RULES.dimLampSeconds; state.wary = Math.min(99, state.wary + 18); state.msg = `DIM LAMP seen +${RULES.dimLampSeenPercent}% reaching — dark pocket 4s`; beep(160); }
}

addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (["1", "2", "3", "5"].includes(e.key)) verb(Number(e.key));
  if (e.key.toLowerCase() === "a") showAlmanac = !showAlmanac;
  if (e.key.toLowerCase() === "r") startLevel(levelIndex);
  if (e.key.toLowerCase() === "n" && state.done) { levelIndex = (levelIndex + 1) % LEVELS.length; startLevel(levelIndex); }
  if (["arrowup", "arrowdown", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

function step(dt) {
  if (!state || state.done || showAlmanac) return;
  state.t += dt;
  const jet = keys.has("shift") || keys.has("4");
  const sp = jet ? 300 : 165;
  let mx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") && !showAlmanac ? 0 : 0)
         - (keys.has("arrowleft") ? 1 : 0);
  if (keys.has("q")) mx -= 1;
  let my = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const m = Math.hypot(mx, my) || 1;
  state.octo.x = Math.max(36, Math.min(W - 36, state.octo.x + mx / m * sp * dt));
  state.octo.y = Math.max(FIELD_Y + 34, Math.min(FIELD_Y + FIELD_H - 30, state.octo.y + my / m * sp * dt));
  if (jet && (mx || my)) { state.wary = Math.min(100, state.wary + 26 * dt); state.msg = `JET noise r=${RULES.jetNoiseRadius} — every head turns`; }
  state.ink.life = Math.max(0, state.ink.life - dt);
  state.ink.x += Math.sin(state.t * 0.4) * 6 * dt; // the cloud drifts
  let exposure = 0;
  for (const wd of state.wardens) exposure = Math.max(exposure, inCone(state.octo.x, state.octo.y, wd));
  const dim = state.t < state.dimUntil;
  if (exposure > 0 && !inInk(state.octo.x, state.octo.y) && !dim)
    state.wary = Math.min(100, state.wary + exposure * 55 * dt);
  else if (inInk(state.octo.x, state.octo.y))
    state.wary = Math.max(0, state.wary - (58 / RULES.waryRecoverySeconds) * dt); // 76->18 in 6.0s
  else state.wary = Math.max(0, state.wary - 3 * dt);
  state.peak = Math.max(state.peak, state.wary);
  if (state.wary >= 100) { state.done = true; state.caught = true; state.msg = "SEEN — the watch closes in. R retry."; beep(110, 0.4, "sawtooth"); }
  if (!state.hasPearl && Math.hypot(state.octo.x - state.pearl.x, state.octo.y - state.pearl.y) < 44) {
    state.hasPearl = true; state.msg = `PEARL $${state.lv.value.toLocaleString()} lifted — reach EXIT unseen`; beep(1320, 0.14, "triangle");
  }
  if (state.hasPearl && Math.hypot(state.octo.x - state.exit.x, state.octo.y - state.exit.y) < 52) {
    state.done = true;
    const haul = state.lv.value - state.toll;
    state.msg = `UNSEEN — haul $${haul.toLocaleString()} · peak wary ${Math.round(state.peak)}% · grade ${state.peak < 20 ? "S" : state.peak < 50 ? "A" : "B"} · N next of ${LEVELS.length}`;
    beep(990, 0.2, "triangle");
  }
}

// ---------- drawing: scene first, text in strips ----------
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function text(s, x, y, size, color = "#eaf7ff", bold = true, align = "left") {
  ctx.font = `${bold ? "800" : "600"} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}

function drawScene() {
  const g = ctx.createLinearGradient(0, FIELD_Y, 0, FIELD_Y + FIELD_H);
  g.addColorStop(0, "#0b5f7a"); g.addColorStop(0.55, "#07425e"); g.addColorStop(1, "#04283d");
  ctx.fillStyle = g; ctx.fillRect(0, FIELD_Y, W, FIELD_H);
  // god rays + bubbles + sand
  ctx.fillStyle = "rgba(190,240,255,0.10)";
  for (let i = 0; i < 5; i++) { ctx.beginPath(); const x = 90 + i * 210; ctx.moveTo(x, FIELD_Y); ctx.lineTo(x + 70, FIELD_Y); ctx.lineTo(x + 150, FIELD_Y + FIELD_H); ctx.lineTo(x + 20, FIELD_Y + FIELD_H); ctx.fill(); }
  ctx.fillStyle = "#d9b878"; ctx.beginPath(); ctx.ellipse(512, FIELD_Y + FIELD_H + 26, 620, 66, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(220,250,255,0.5)";
  for (let i = 0; i < 46; i++) { const x = (i * 173) % W, y = FIELD_Y + 30 + ((i * 97 + state.t * 14) % (FIELD_H - 60)); ctx.beginPath(); ctx.arc(x, y, 2 + (i % 4), 0, 7); ctx.stroke(); }
  // kelp + coral silhouettes
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 118; ctx.strokeStyle = i % 2 ? "#1d9e6b" : "#27c47e"; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, FIELD_Y + FIELD_H - 8);
    ctx.quadraticCurveTo(x + 26, FIELD_Y + 300, x - 12, FIELD_Y + 190 + (i % 3) * 34); ctx.stroke();
  }
  for (const [x, c] of [[120, "#ff7a59"], [640, "#ff5d8f"], [880, "#ffa53d"]]) {
    ctx.fillStyle = c; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + (i % 3) * 26 - 26, FIELD_Y + FIELD_H - 22 - Math.floor(i / 3) * 22, 15, 0, 7); ctx.fill(); }
  }
  // ink cloud: dark violet, dashed cyan boundary = HIDDEN
  const ink = state.ink;
  ctx.fillStyle = "rgba(38,16,84,0.88)";
  for (const [dx, dy, r] of [[0, 0, 104], [-72, 22, 66], [74, 18, 70], [-30, -52, 62], [44, -46, 58]]) {
    ctx.beginPath(); ctx.arc(ink.x + dx, ink.y + dy, r, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#39e6ff"; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
  ctx.beginPath(); ctx.arc(ink.x, ink.y, ink.r + 14, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  text("HIDDEN IN INK", ink.x, ink.y - ink.r - 24, 17, "#8ff3ff", true, "center");
  // bold saturated cones
  for (const wd of state.wardens) {
    const a = coneAngle(wd);
    ctx.fillStyle = "rgba(255,64,24,0.52)"; ctx.strokeStyle = "#ffd23d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wd.x, wd.y);
    ctx.arc(wd.x, wd.y, 265, a - 0.42, a + 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // clam + pearl, EXIT hatch in frame
  ctx.fillStyle = "#7a4fd0"; ctx.beginPath(); ctx.ellipse(state.pearl.x, state.pearl.y + 16, 62, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#9a72e8"; ctx.beginPath(); ctx.ellipse(state.pearl.x, state.pearl.y - 8, 58, 26, -0.35, 0, 7); ctx.fill();
  if (!state.hasPearl) { ctx.fillStyle = "#fff6e8"; ctx.beginPath(); ctx.arc(state.pearl.x, state.pearl.y, 19, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe3ae"; ctx.beginPath(); ctx.arc(state.pearl.x - 6, state.pearl.y - 6, 7, 0, 7); ctx.fill(); }
  rr(state.exit.x - 58, state.exit.y - 40, 116, 80, 14, "#0d7a4d");
  ctx.strokeStyle = "#b6ffd9"; ctx.lineWidth = 4; ctx.strokeRect(state.exit.x - 58, state.exit.y - 40, 116, 80);
  text("EXIT ↑", state.exit.x, state.exit.y + 8, 30, "#eafff2", true, "center");
  // wardens as big fish with timer chips
  const body = ["#ffb03d", "#ff5d8f", "#59d98c", "#c792ff"];
  state.wardens.forEach((wd, k) => {
    const a = coneAngle(wd);
    ctx.save(); ctx.translate(wd.x, wd.y); ctx.rotate(a);
    ctx.fillStyle = body[k]; ctx.beginPath(); ctx.ellipse(0, 0, 46, 21, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-72, -24); ctx.lineTo(-72, 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(28, -6, 6, 0, 7); ctx.fill();
    ctx.restore();
    const label = wd.state.includes("WARY") ? `${wd.name.toUpperCase()} ${wd.state}` : `${wd.name.toUpperCase()} ${wd.state} ${wd.timer.toFixed(1)}s`;
    rr(wd.x - 86, wd.y - 78, 172, 34, 17, "rgba(3,24,38,0.88)");
    text(label, wd.x, wd.y - 55, 18, wd.state.includes("WARY") ? "#ffd23d" : "#eaf7ff", true, "center");
  });
  // octopus + noise ring
  const o = state.octo;
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 3; ctx.setLineDash([7, 7]);
  ctx.beginPath(); ctx.arc(o.x, o.y, RULES.quietNoiseRadius, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  text(`noise r=${RULES.quietNoiseRadius}`, o.x, o.y + 66, 15, "#dff6ff", true, "center");
  ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.arc(o.x, o.y - 8, 30, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 11; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(o.x - 24 + i * 12, o.y + 14); ctx.quadraticCurveTo(o.x - 34 + i * 16, o.y + 36, o.x - 22 + i * 13, o.y + 44); ctx.stroke(); }
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(o.x - 11, o.y - 14, 8, 0, 7); ctx.arc(o.x + 11, o.y - 14, 8, 0, 7); ctx.fill();
  ctx.fillStyle = "#10222e"; ctx.beginPath(); ctx.arc(o.x - 11, o.y - 14, 4, 0, 7); ctx.arc(o.x + 11, o.y - 14, 4, 0, 7); ctx.fill();
  if (state.shell) { ctx.fillStyle = "#ffe9f4"; ctx.beginPath(); ctx.arc(state.shell.x, state.shell.y, 11, 0, 7); ctx.fill(); text("shell → Ray turns", state.shell.x, state.shell.y - 20, 15, "#fff", true, "center"); }
  // headline over water, near-miss pill
  rr(22, FIELD_Y + 14, 560, 52, 16, "rgba(3,24,38,0.82)");
  text("Ink hides you. Pike turns in 1.4s.", 40, FIELD_Y + 49, 31, "#ffffff");
  rr(22, FIELD_Y + FIELD_H - 52, 330, 38, 19, "rgba(3,24,38,0.85)");
  text(`NEAR MISS wary ${Math.round(state.wary)}% → 18% in 6.0s`, 38, FIELD_Y + FIELD_H - 27, 17, "#ffd23d");
}

function drawStrips() {
  ctx.fillStyle = "#04121e"; ctx.fillRect(0, 0, W, FIELD_Y); ctx.fillRect(0, FIELD_Y + FIELD_H, W, H - FIELD_Y - FIELD_H);
  text("THE MIDNIGHT AQUARIUM", 22, 35, 25, "#ffffff");
  rr(430, 10, 250, 34, 17, "#0d7a4d"); text(`STEAL $${state.lv.value.toLocaleString()} PEARL`, 555, 33, 19, "#eafff2", true, "center");
  rr(694, 10, 308, 34, 17, "#123a52"); text(`LV ${state.lv.number} · ${state.lv.name} · ${state.lv.tideName}`, 848, 33, 17, "#bfe9ff", true, "center");
  // roster: ONE strip, name + state + sound tell
  const y = FIELD_Y + FIELD_H;
  state.wardens.forEach((wd, k) => {
    const x = 22 + k * 248;
    text(`${wd.name.toUpperCase()} ${wd.state}${wd.timer ? " " + wd.timer.toFixed(1) + "s" : ""}`, x, y + 26, 17, "#ffffff");
    text(`♪ ${wd.tell}`, x + 150, y + 26, 15, "#8fd8f2", false);
  });
  // verbs: icon + price only
  const icons = ["●", "◎", "◐", "≫", "☾"];
  VERBS.forEach((v, k) => {
    const x = 22 + k * 198;
    rr(x, y + 40, 186, 62, 14, k === 0 ? "#14532d" : "#102c42");
    text(`${v.key} ${icons[k]} ${v.name}`, x + 14, y + 68, 18, "#ffffff");
    text(v.price, x + 14, y + 92, 17, "#ffd23d");
  });
  text(`${TANKS.length} TANKS × ${TIDES.length} TIDES = ${LEVELS.length} LEVELS · ${COVER_KINDS.length} COVER KINDS · ${(LEVELS.length * 3).toLocaleString()} MEDALS · BOT ${LEVELS.length}/${LEVELS.length} UNSEEN`,
    W / 2, H - 14, 19, "#bfe9ff", true, "center");
  if (state.msg) { rr(212, FIELD_Y + FIELD_H - 96, 600, 36, 18, "rgba(3,24,38,0.9)"); text(state.msg, W / 2, FIELD_Y + FIELD_H - 72, 17, "#ffffff", true, "center"); }
}

function drawAlmanac() {
  ctx.fillStyle = "#06283d"; ctx.fillRect(0, 0, W, H);
  text("TANK ALMANAC", 40, 58, 40, "#ffffff");
  text(`941 / ${(LEVELS.length * 3).toLocaleString()} medals · grade S · haul $1,080 − $44 = $1,036`, 40, 92, 21, "#ffd23d");
  for (let tank = 0; tank < TANKS.length; tank++) for (let tide = 0; tide < TIDES.length; tide++) {
    const i = tank * TIDES.length + tide, x = 48 + tide * 62, y = 126 + tank * 9.4;
    ctx.fillStyle = i % 5 === 4 ? "#1d4a63" : "#ffd23d";
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
  }
  text("48 × 8 medal grid", 48, 600, 18, "#bfe9ff");
  text("Records: unseen 212 · near misses 37 · shells tossed 96", 560, 170, 20, "#eaf7ff");
  text(`Wardens met: ${WARDEN_KINDS.length} kinds · cover used: ${COVER_KINDS.length} kinds`, 560, 206, 20, "#eaf7ff");
  text("Route: ink → clam → EXIT hatch", 560, 242, 20, "#8ff3ff");
  text("Press A to return to the tank", 560, 600, 18, "#8fd8f2");
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  step(dt);
  if (showAlmanac) drawAlmanac(); else { drawScene(); drawStrips(); }
  requestAnimationFrame(frame);
}
startLevel(levelIndex);
requestAnimationFrame(frame);
