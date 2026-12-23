// The landscape on the first screen. Nothing is saved or sent.
const page = document.documentElement;
const scene = document.querySelector('.scene');
const day = document.querySelector('.day');
const sun = document.getElementById('sun');
const slider = document.getElementById('hour');
const advice = document.getElementById('advice');
const FROM = 7, TO = 23;

// Height of the hill during the day, the same shape the app uses: up, a dip after lunch, up again, then rest.
const HILL = [[7, 0.3], [10.6, 1], [14.6, 0.3], [17.8, 0.84], [23, 0.06]];

const MOODS = {
  wake: {
    until: 8.5, eyes: 'M-18-4H-8M8-4H18', mouth: 'M-5 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
    it: 'ti stai svegliando. Comincia da qualcosa di facile.', en: 'you’re waking up. Start with something easy.'
  },
  best: {
    until: 13, eyes: 'M-13-8v5M13-8v5', mouth: 'M-14 8C-8 20 8 20 14 8',
    it: 'hai la testa lucida. Fai adesso la cosa più difficile.', en: 'your head is clear. Do the hardest thing now.'
  },
  dip: {
    until: 16, eyes: 'M-19-6C-16-2-10-2-7-6M7-6C10-2 16-2 19-6', mouth: 'M-8 14H8',
    it: 'è normale rallentare. Meglio la spesa che il report.', en: 'slowing down is normal. Groceries, not the report.'
  },
  second: {
    until: 19.5, eyes: 'M-13-8v5M13-8v5', mouth: 'M-11 10C-6 17 6 17 11 10',
    it: 'l’energia torna. Buon momento per muoverti.', en: 'energy is back. A good time to get moving.'
  },
  night: {
    until: 24, eyes: 'M-19-5C-16 0-10 0-7-5M7-5C10 0 16 0 19-5', mouth: 'M-7 11C-3 15 3 15 7 11',
    it: 'basta così. Il resto può aspettare domani.', en: 'that’s enough for today. The rest can wait.'
  }
};

function height(hour) {
  for (let i = 1; i < HILL.length; i++) {
    const [h0, y0] = HILL[i - 1], [h1, y1] = HILL[i];
    if (hour <= h1) return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * (hour - h0) / (h1 - h0))) / 2;
  }
  return HILL.at(-1)[1];
}

// Vertical position as a share of the landscape, leaving room for the sun above.
const top01 = hour => 0.93 - 0.5 * height(hour);

function drawHill() {
  let path = 'M0 300';
  for (let i = 0; i <= 100; i++) path += `L${i * 10} ${(top01(FROM + (TO - FROM) * i / 100) * 300).toFixed(1)}`;
  document.getElementById('hill').setAttribute('d', path + 'V300Z');
}

function clock(hour) {
  const date = new Date(2026, 0, 1, Math.floor(hour), Math.round(hour % 1 * 60));
  return date.toLocaleTimeString(page.dataset.lang === 'it' ? 'it-IT' : 'en-US', { hour: 'numeric', minute: '2-digit' });
}

let shown = '';
function update() {
  const hour = Number(slider.value);
  const size = sun.clientWidth;
  // The sun never leaves the sides, so it can always be grabbed.
  const x = Math.min(day.clientWidth - size / 2, Math.max(size / 2, (hour - FROM) / (TO - FROM) * day.clientWidth));
  const under = FROM + x / day.clientWidth * (TO - FROM);
  const y = top01(under) * day.clientHeight - size * 0.36;
  const slope = (top01(Math.min(TO, under + 0.2)) - top01(Math.max(FROM, under - 0.2))) * 60;
  sun.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${slope}deg)`;

  const [name, mood] = Object.entries(MOODS).find(([, m]) => hour < m.until) ?? ['night', MOODS.night];
  const lang = page.dataset.lang;
  const text = lang === 'it' ? `Alle ${clock(hour)} ${mood.it}` : `At ${clock(hour)}, ${mood.en}`;
  slider.setAttribute('aria-valuetext', text);
  advice.textContent = text;
  if (shown === name) return;
  shown = name;
  scene.dataset.mood = name;
  document.getElementById('eyes').setAttribute('d', mood.eyes);
  document.getElementById('mouth').setAttribute('d', mood.mouth);
}

function setLanguage(lang) {
  page.dataset.lang = lang;
  page.lang = lang;
  slider.setAttribute('aria-label', lang === 'it' ? 'Ora del giorno' : 'Time of day');
  for (const button of document.querySelectorAll('[data-set-lang]')) {
    button.setAttribute('aria-pressed', button.dataset.setLang === lang);
  }
  update();
}

for (const button of document.querySelectorAll('[data-set-lang]')) {
  button.addEventListener('click', () => setLanguage(button.dataset.setLang));
}
slider.addEventListener('input', update);
addEventListener('resize', update);

// Starts at the visitor's own time of day.
const now = new Date();
slider.value = Math.min(TO, Math.max(FROM, now.getHours() + now.getMinutes() / 60));
drawHill();
setLanguage(navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en');
// Opened at a section, for example the privacy policy: hiding a language moved it.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
