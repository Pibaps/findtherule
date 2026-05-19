/* ==============================================
   PARTICLES — floating dots that change color
   ============================================== */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let currentState = 'idle'; // 'idle' | 'safe' | 'danger'

const COLORS = {
  idle:   { r: 110, g: 107, b: 99 },   // muted grey
  safe:   { r: 39,  g: 174, b: 96 },    // green
  danger: { r: 192, g: 57,  b: 43 }     // red
};

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function createParticles(count = 60) {
  particles = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.4 + 0.1
    });
  }
}
createParticles();

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const c = COLORS[currentState] || COLORS.idle;

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;

    // wrap around
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${c.r}, ${c.g}, ${c.b}, ${p.alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ==============================================
   SHA-1 (Web Crypto — runs in browser only)
   ============================================== */
async function sha1(str) {
  const buf = await crypto.subtle.digest(
    'SHA-1',
    new TextEncoder().encode(str)
  );
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

/* ==============================================
   API CALL — talks to our own proxy, not HIBP
   ============================================== */
async function checkInput(value) {
  const hash = await sha1(value);
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  const res = await fetch('/api/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, suffix })
  });

  const data = await res.json();
  return data.match; // true or false
}

/* ==============================================
   UI LOGIC
   ============================================== */
const input    = document.getElementById('user-input');

let debounceTimer;

input.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  const val = input.value.trim();

  if (!val) {
    setIdle();
    return;
  }

  debounceTimer = setTimeout(async () => {
    try {
      const matched = await checkInput(val);
      if (matched) {
        setDanger();
      } else {
        setSafe();
      }
    } catch {
      setIdle();
    }
  }, 500); // wait 500ms after last keystroke
});

/* State transitions */
function setIdle() {
  currentState = 'idle';
  document.body.classList.remove('danger');
  setParticleSpeed(0.3);
}

function setSafe() {
  currentState = 'safe';
  document.body.classList.remove('danger');
  setParticleSpeed(0.15);
}

function setDanger() {
  currentState = 'danger';
  document.body.classList.add('danger');
  setParticleSpeed(1.8);
  shakeCard();
}

function setParticleSpeed(max) {
  for (const p of particles) {
    p.vx = (Math.random() - 0.5) * max;
    p.vy = (Math.random() - 0.5) * max;
  }
}

function shakeCard() {
  const card = document.querySelector('.card');
  card.style.animation = 'none';
  // force reflow
  void card.offsetWidth;
  card.style.animation = 'shake 0.4s ease';
}

/* Shake keyframes injected via JS to keep CSS clean */
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%  { transform: translateX(-6px) rotate(-0.5deg); }
    40%  { transform: translateX(5px) rotate(0.4deg); }
    60%  { transform: translateX(-4px) rotate(-0.3deg); }
    80%  { transform: translateX(3px) rotate(0.2deg); }
  }
`;
document.head.appendChild(style);