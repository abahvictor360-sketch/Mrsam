// ===== Edit your wedding details here =====
const CONFIG = {
  couple: 'Samuel & Ifuemi',
  weddingDate: '2027-08-14T10:00:00+01:00', // ceremony start (Lagos time)
  whatsapp: '2348000000000',                  // RSVP number, international format, no +
  events: {
    ceremony:  { title: 'Samuel & Ifuemi — White Wedding', start: '2027-08-14T10:00:00+01:00', end: '2027-08-14T12:00:00+01:00', location: 'Holy Trinity Cathedral, 12 Marina Road, Lagos Island, Lagos' },
    reception: { title: 'Samuel & Ifuemi — Reception',     start: '2027-08-14T13:00:00+01:00', end: '2027-08-14T18:00:00+01:00', location: 'The Grand Pavilion, 5 Admiralty Way, Lekki Phase 1, Lagos' },
  },
};

// ===== Envelope intro + music =====
const intro = document.getElementById('intro');
const music = document.getElementById('bgMusic');
const musicBtn = document.getElementById('musicBtn');

function openInvite() {
  intro.classList.add('open');
  setTimeout(() => document.body.classList.remove('locked'), 1200);
  music.play().catch(() => {}); // button appears only if music.mp3 exists and plays
}
document.getElementById('openBtn').addEventListener('click', openInvite);
document.getElementById('envelope').addEventListener('click', openInvite);

music.addEventListener('playing', () => { musicBtn.hidden = false; });
musicBtn.addEventListener('click', () => {
  if (music.paused) { music.play(); musicBtn.classList.remove('paused'); }
  else { music.pause(); musicBtn.classList.add('paused'); }
});

// ===== Scroll reveal =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Scratch to reveal =====
(function scratch() {
  const canvas = document.getElementById('scratch');
  const ctx = canvas.getContext('2d');
  let drawing = false, done = false;

  function paint() {
    const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#efdcc2'); g.addColorStop(.45, '#c9a57e'); g.addColorStop(.7, '#ead6b8'); g.addColorStop(1, '#a9845c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    for (let i = 0; i < 400; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.5, 1.5); }
    ctx.fillStyle = '#4a2c22'; ctx.textAlign = 'center';
    ctx.font = '600 11px Montserrat, sans-serif';
    ctx.fillText('S C R A T C H   T O   R E V E A L', r.width / 2, r.height / 2 + 4);
    ctx.globalCompositeOperation = 'destination-out';
  }
  function pos(e) { const r = canvas.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; return [p.clientX - r.left, p.clientY - r.top]; }
  function scratchAt(e) {
    if (!drawing || done) return;
    e.preventDefault();
    const [x, y] = pos(e);
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
    check();
  }
  let ticks = 0;
  function check() {
    if (++ticks % 8) return;
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0;
    for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
    if (clear / (d.length / 64) > 0.45) reveal();
  }
  function reveal() { done = true; canvas.classList.add('done'); }

  canvas.addEventListener('pointerdown', e => { drawing = true; scratchAt(e); });
  window.addEventListener('pointerup', () => drawing = false);
  canvas.addEventListener('pointermove', scratchAt);
  document.getElementById('tapReveal').addEventListener('click', reveal);
  document.fonts ? document.fonts.ready.then(paint) : paint();
})();

// ===== Gallery active card + dots =====
(function gallery() {
  const g = document.getElementById('gallery'), dots = document.getElementById('galleryDots');
  const items = [...g.children];
  items.forEach(() => dots.appendChild(document.createElement('i')));
  function update() {
    const c = g.scrollLeft + g.clientWidth / 2;
    let best = 0, bestD = Infinity;
    items.forEach((it, i) => { const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - c); if (d < bestD) { bestD = d; best = i; } });
    items.forEach((it, i) => it.classList.toggle('active', i === best));
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === best));
  }
  g.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('load', update); update();
})();

// ===== Countdown =====
(function countdown() {
  const target = new Date(CONFIG.weddingDate).getTime();
  const el = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    el('cd-d').textContent = pad(d); el('cd-h').textContent = pad(h);
    el('cd-m').textContent = pad(m); el('cd-s').textContent = pad(s);
  }
  tick(); setInterval(tick, 1000);
})();

// ===== Add to calendar (.ics) =====
function icsDate(iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
document.querySelectorAll('[data-cal]').forEach(btn => btn.addEventListener('click', () => {
  const ev = CONFIG.events[btn.dataset.cal];
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//mrsam//invite//EN', 'BEGIN:VEVENT',
    `UID:${btn.dataset.cal}-${Date.now()}@mrsam`, `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(ev.start)}`, `DTEND:${icsDate(ev.end)}`,
    `SUMMARY:${ev.title}`, `LOCATION:${ev.location.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${btn.dataset.cal}.ics`; a.click();
}));

// ===== RSVP via WhatsApp =====
document.getElementById('rsvpForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const msg = `RSVP for ${CONFIG.couple}'s wedding\nName: ${f.get('name')}\nAttending: ${f.get('attending')}\nGuests: ${f.get('guests') || 1}` + (f.get('note') ? `\nNote: ${f.get('note')}` : '');
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
});
