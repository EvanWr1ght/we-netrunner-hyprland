(function loadGoogleFont() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  const host = ['fonts', 'googleapis', 'com'].join('.');
  link.href = 'https://' + host + '/css2?family=JetBrains+Mono:wght@400;700;800&display=swap';
  document.head.appendChild(link);
})();

let isWallpaperPaused = false;
let rafId = null;
let clockIntervalId = null;
let activeWorkspace = '1';

// Часы в Waybar
function updateClock() {
  const el = document.getElementById('clock-pill');
  if (el) el.textContent = new Date().toLocaleTimeString('ru-RU');
}

function startClock() {
  if (!clockIntervalId) {
    updateClock();
    clockIntervalId = setInterval(updateClock, 1000);
  }
}

function stopClock() {
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }
}
startClock();

// Переключение рабочих столов
function switchWorkspace(wsId) {
  if (wsId !== '1' && wsId !== '2') return;
  activeWorkspace = wsId;
  document.querySelectorAll('.workspace').forEach(w => w.classList.remove('active'));
  document.querySelectorAll('.ws-btn').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('ws-' + wsId);
  const btn = document.querySelector(`.ws-btn[data-ws="${wsId}"]`);
  if (target) target.classList.add('active');
  if (btn) btn.classList.add('active');

  if (wsId === '1' && !isWallpaperPaused && rafId === null) {
    rafId = requestAnimationFrame(renderCyberCore);
  }
}

document.querySelectorAll('.ws-btn').forEach(btn => {
  btn.addEventListener('click', () => switchWorkspace(btn.dataset.ws));
});

document.addEventListener('keydown', (e) => {
  if (e.key === '1' || e.key === '2') switchWorkspace(e.key);
});

function setAccent(hex, glow) {
  document.documentElement.style.setProperty('--accent', hex);
  document.documentElement.style.setProperty('--accent-glow', glow);
  document.documentElement.style.setProperty('--win-border', glow);
}

function applyWallpaper(url) {
  const layer = document.getElementById('wallpaper-layer');
  if (layer) layer.style.backgroundImage = `url('${url}')`;
}

// Безопасное копирование для браузера и Wallpaper Engine
function copyTextSafe(text, buttonEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
  const old = buttonEl.textContent;
  buttonEl.textContent = 'COPIED!';
  setTimeout(() => { buttonEl.textContent = old; }, 1200);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  document.body.removeChild(ta);
}

let currentGhHandle = 'https://github.com';
let currentTgHandle = 'magistraaaaal.t.me';

document.getElementById('gh-copy').addEventListener('click', function () {
  copyTextSafe(currentGhHandle, this);
});

document.getElementById('tg-copy').addEventListener('click', function () {
  copyTextSafe(currentTgHandle, this);
});

// Оптимизированный 3D ASCII-рендер (Zero-GC: Кристалл-октаэдр + Гироскопическое кольцо)
const WIDTH = 64;
const HEIGHT = 26;
const TOTAL_CELLS = WIDTH * HEIGHT;
const zBuffer = new Float32Array(TOTAL_CELLS);
const charBuffer = new Uint8Array(TOTAL_CELLS);
const CHARS = ' .,-~:;=!*#$@';
const CHARS_MAX = CHARS.length - 1;
const canvasEl = document.getElementById('ascii-canvas');

let angleA = 0.35;
let angleB = 0;
let isBreached = false;
let weSpeedMultiplier = 1.0;

let calmLine = 'NEURAL LINK // SYNCHRONIZED';
let breachLine = 'WARNING: BLACKWALL BREACH DETECTED!';

document.getElementById('core-stage').addEventListener('click', () => {
  isBreached = !isBreached;
  const stage = document.getElementById('core-stage');
  const quote = document.getElementById('core-quote');
  const icePill = document.getElementById('ice-pill');
  stage.classList.toggle('breached', isBreached);
  quote.textContent = isBreached ? breachLine : calmLine;
  if (icePill) {
    icePill.textContent = isBreached ? 'BREACHED' : 'ACTIVE';
    icePill.style.color = isBreached ? '#ff003c' : '';
  }
});

function renderCyberCore() {
  if (isWallpaperPaused || activeWorkspace !== '1') {
    rafId = null;
    return;
  }

  zBuffer.fill(0);
  charBuffer.fill(0);

  const halfW = WIDTH * 0.5;
  const halfH = HEIGHT * 0.5;

  // 1. Внутренний 3D-октаэдр (четкие грани с разной освещенностью)
  const cosC = Math.cos(angleB * 1.15);
  const sinC = Math.sin(angleB * 1.15);
  const cosTilt = Math.cos(0.28);
  const sinTilt = Math.sin(0.28);
  const coreScale = 0.92;

  for (let u = -1.0; u <= 1.0; u += 0.045) {
    const maxV = 1.0 - Math.abs(u);
    for (let v = -maxV; v <= maxV; v += 0.045) {
      const w = maxV - Math.abs(v);
      for (let side = -1; side <= 1; side += 2) {
        const x = u * coreScale;
        const y = v * coreScale * 1.25;
        const z = w * side * coreScale;

        // Вращение вокруг Y
        const x1 = x * cosC + z * sinC;
        const z1 = -x * sinC + z * cosC;

        // Легкий наклон по X
        const y2 = y * cosTilt - z1 * sinTilt;
        const z2 = y * sinTilt + z1 * cosTilt + 4.4;
        if (z2 <= 0.1) continue;

        const ooz = 1 / z2;
        const xp = (halfW + 52.0 * ooz * x1) | 0;
        const yp = (halfH - 26.0 * ooz * y2) | 0;

        if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
          const idx = xp + yp * WIDTH;
          if (ooz > zBuffer[idx]) {
            zBuffer[idx] = ooz;
            // Нормаль грани октаэдра для четкого контраста ребер
            const sx = u >= 0 ? 0.577 : -0.577;
            const sy = v >= 0 ? 0.577 : -0.577;
            const sz = side * 0.577;
            const nx1 = sx * cosC + sz * sinC;
            const nz1 = -sx * sinC + sz * cosC;
            const ny2 = sy * cosTilt - nz1 * sinTilt;
            const nz2 = sy * sinTilt + nz1 * cosTilt;
            const lum = Math.max(0.18, nx1 * 0.45 + ny2 * 0.55 + nz2 * 0.70);
            charBuffer[idx] = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));
          }
        }
      }
    }
  }

  // 2. Внешнее гироскопическое 3D-кольцо
  const cosA = Math.cos(angleA);
  const sinA = Math.sin(angleA);
  const cosB = Math.cos(-angleB * 0.7);
  const sinB = Math.sin(-angleB * 0.7);
  const R = 1.62;
  const r = 0.11;

  for (let theta = 0; theta < 6.2832; theta += 0.04) {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    for (let phi = 0; phi < 6.2832; phi += 0.25) {
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const circleX = R + r * cosP;
      const circleY = r * sinP;

      const x = circleX * cosT;
      const y = circleY;
      const z = circleX * sinT;

      // Поворот кольца по X и Z
      const y1 = y * cosA - z * sinA;
      const z1 = y * sinA + z * cosA;
      const x2 = x * cosB - y1 * sinB;
      const y2 = x * sinB + y1 * cosB;
      const z2 = z1 + 4.4;

      if (z2 <= 0.1) continue;
      const ooz = 1 / z2;
      const xp = (halfW + 52.0 * ooz * x2) | 0;
      const yp = (halfH - 26.0 * ooz * y2) | 0;

      if (xp >= 0 && xp < WIDTH && yp >= 0 && yp < HEIGHT) {
        const idx = xp + yp * WIDTH;
        if (ooz > zBuffer[idx]) {
          zBuffer[idx] = ooz;
          const lum = 0.48 + cosP * 0.35 + (1.75 - z1) * 0.15;
          charBuffer[idx] = Math.max(1, Math.min(CHARS_MAX, (lum * CHARS_MAX) | 0));
        }
      }
    }
  }

  let frame = '';
  for (let row = 0; row < HEIGHT; row++) {
    const offset = row * WIDTH;
    let line = '';
    for (let col = 0; col < WIDTH; col++) {
      line += CHARS.charAt(charBuffer[offset + col]);
    }
    frame += line + '\n';
  }
  canvasEl.textContent = frame;

  const speed = (isBreached ? 0.085 : 0.025) * weSpeedMultiplier;
  angleA += speed * 0.55;
  angleB += speed;

  rafId = requestAnimationFrame(renderCyberCore);
}

rafId = requestAnimationFrame(renderCyberCore);

// Системный аудиовизуализатор CAVA (36 полос через GPU transform)
const BANDS = 36;
const eqContainer = document.getElementById('cava-eq');
const barElements = Array.from({ length: BANDS }, () => {
  const bar = document.createElement('i');
  eqContainer.appendChild(bar);
  return bar;
});
const smoothedValues = new Float32Array(BANDS).fill(0.06);
let audioGain = 1.8;

const statusEl = document.getElementById('cava-status');
const peakEl = document.getElementById('cava-peak');

function handleSystemAudio(audioArray) {
  if (isWallpaperPaused || activeWorkspace !== '2' || !Array.isArray(audioArray) || audioArray.length < 128) return;

  let maxVal = 0;
  for (let i = 0; i < BANDS; i++) {
    const idx = ((i / BANDS) * 64) | 0;
    const left = Number.isFinite(audioArray[idx]) ? audioArray[idx] : 0;
    const right = Number.isFinite(audioArray[idx + 64]) ? audioArray[idx + 64] : 0;
    const raw = ((left + right) * 0.5) * audioGain;
    const target = Math.min(1.0, Math.max(0.06, raw));

    if (target > smoothedValues[i]) {
      smoothedValues[i] = target;
    } else {
      smoothedValues[i] = Math.max(0.06, smoothedValues[i] * 0.82);
    }

    barElements[i].style.transform = `scaleY(${smoothedValues[i].toFixed(3)})`;
    if (smoothedValues[i] > maxVal) maxVal = smoothedValues[i];
  }

  if (maxVal > 0.1) {
    statusEl.textContent = 'STREAM: ACTIVE';
    peakEl.textContent = `PEAK: ${Math.round(maxVal * 100)}%`;
  } else {
    statusEl.textContent = 'IDLE // SILENCE';
    peakEl.textContent = 'PEAK: 0%';
  }
}

if (window.wallpaperRegisterAudioListener) {
  window.wallpaperRegisterAudioListener(handleSystemAudio);
}

// Настройки Wallpaper Engine
window.wallpaperPropertyListener = {
  applyUserProperties: function (p) {
    if (!p) return;
    if (p.schemecolor && p.schemecolor.value) {
      const rgb = p.schemecolor.value.split(' ').map(c => Math.min(255, Math.max(0, Math.ceil(parseFloat(c) * 255))));
      if (rgb.length === 3 && rgb.every(Number.isFinite)) {
        const hex = '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
        setAccent(hex, `${hex}73`);
      }
    }
    if (p.startworkspace && p.startworkspace.value) {
      switchWorkspace(p.startworkspace.value);
    }
    if (p.customwallpaper !== undefined) {
      const val = (p.customwallpaper.value || '').trim();
      const layer = document.getElementById('wallpaper-layer');
      if (layer) {
        if (!val) {
          layer.style.backgroundImage = '';
        } else {
          const clean = val.replace(/\/g, '/').replace(/^file:\/\/\/+/i, '');
          layer.style.backgroundImage = `url('file:///${encodeURI(clean)}')`;
        }
      }
    }
    if (p.bgbrightness && Number.isFinite(p.bgbrightness.value)) {
      const b = Math.min(1.0, Math.max(0.05, p.bgbrightness.value / 100));
      document.documentElement.style.setProperty('--bg-brightness', b.toFixed(2));
    }
    if (p.winopacity && Number.isFinite(p.winopacity.value)) {
      const a = Math.min(1.0, Math.max(0.15, p.winopacity.value / 100));
      document.documentElement.style.setProperty('--win-alpha', a.toFixed(2));
    }
    if (p.rotationspeed && Number.isFinite(p.rotationspeed.value)) {
      weSpeedMultiplier = Math.min(5.0, Math.max(0.1, p.rotationspeed.value));
    }
    if (p.audiogain && Number.isFinite(p.audiogain.value)) {
      audioGain = Math.min(6.0, Math.max(0.1, p.audiogain.value));
    }
    if (p.ws1calm && typeof p.ws1calm.value === 'string') {
      calmLine = p.ws1calm.value;
      if (!isBreached) document.getElementById('core-quote').textContent = calmLine;
    }
    if (p.ws1rage && typeof p.ws1rage.value === 'string') {
      breachLine = p.ws1rage.value;
      if (isBreached) document.getElementById('core-quote').textContent = breachLine;
    }
    if (p.fetchhost && typeof p.fetchhost.value === 'string') {
      const parts = p.fetchhost.value.split('@');
      document.getElementById('host-user').textContent = parts[0] || '';
      document.getElementById('host-machine').textContent = parts.slice(1).join('@') || '';
    }
    if (p.fetchos && typeof p.fetchos.value === 'string') {
      document.getElementById('fetch-os-val').textContent = p.fetchos.value;
    }
    if (p.fetchwm && typeof p.fetchwm.value === 'string') {
      document.getElementById('fetch-wm-val').textContent = p.fetchwm.value;
    }
    if (p.fetchstack && typeof p.fetchstack.value === 'string') {
      document.getElementById('fetch-stack-val').textContent = p.fetchstack.value;
    }
    if (p.socialgh && typeof p.socialgh.value === 'string') {
      currentGhHandle = p.socialgh.value;
      document.getElementById('gh-handle-val').textContent = currentGhHandle;
    }
    if (p.socialtg && typeof p.socialtg.value === 'string') {
      currentTgHandle = p.socialtg.value;
      document.getElementById('tg-handle-val').textContent = currentTgHandle;
    }
    if (p.bgbrightness && Number.isFinite(p.bgbrightness.value)) {
      const b = Math.min(1.0, Math.max(0.05, p.bgbrightness.value / 100));
      document.documentElement.style.setProperty('--bg-brightness', b.toFixed(2));
    }
    if (p.winopacity && Number.isFinite(p.winopacity.value)) {
      const a = Math.min(1.0, Math.max(0.15, p.winopacity.value / 100));
      document.documentElement.style.setProperty('--win-alpha', a.toFixed(2));
    }

  },
  setPaused: function (isPaused) {
    isWallpaperPaused = Boolean(isPaused);
    if (isWallpaperPaused) {
      stopClock();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      startClock();
      if (activeWorkspace === '1' && rafId === null) {
        rafId = requestAnimationFrame(renderCyberCore);
      }
    }
  }
};
