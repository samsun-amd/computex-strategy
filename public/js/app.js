// ── Year selector ──────────────────────────────────────────────────────────
async function initYearSelector() {
  const select = document.getElementById('yearSelect');
  const res = await fetch('/api/years');
  const years = await res.json();

  years.forEach(y => {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y;
    select.appendChild(opt);
  });

  if (years.length) {
    select.value = years[0];
    updateHeroYear(years[0]);
  }

  select.addEventListener('change', () => updateHeroYear(select.value));
  buildDownloadSection(years);
}

async function updateHeroYear(year) {
  try {
    const res = await fetch(`/api/strategy/${year}`);
    const data = await res.json();
    const badge = document.getElementById('heroBadge');
    const meta = document.getElementById('heroMeta');
    if (badge) badge.textContent = `COMPUTEX ${year}`;
    if (data.meta) {
      if (data.meta.dates && meta) {
        const spans = meta.querySelectorAll('span');
        if (spans[0]) spans[0].textContent = `📅 ${data.meta.dates}`;
        if (spans[1] && data.meta.venue) spans[1].textContent = `📍 ${data.meta.venue}`;
      }
    }
  } catch {}
}

function buildDownloadSection(years) {
  const grid = document.getElementById('downloadGrid');
  if (!grid) return;
  grid.innerHTML = '';

  years.forEach(year => {
    const card = document.createElement('div');
    card.className = 'download-card';
    card.innerHTML = `
      <h4>COMPUTEX ${year} 攻略</h4>
      <p>Markdown（無圖）或 PDF（含平面圖）</p>
      <a href="/download/${year}/md" class="download-btn md" download>⬇ 下載 Markdown</a>
      <a href="/download/${year}/pdf" class="download-btn pdf" id="pdfBtn${year}">⬇ 下載 PDF（含圖）</a>
    `;
    grid.appendChild(card);

    // PDF button: show generating state
    const pdfBtn = card.querySelector(`#pdfBtn${year}`);
    pdfBtn.addEventListener('click', e => {
      const orig = pdfBtn.textContent;
      pdfBtn.textContent = '⏳ 產生中（約 10~30 秒）…';
      pdfBtn.style.opacity = '.6';
      pdfBtn.style.pointerEvents = 'none';
      setTimeout(() => {
        pdfBtn.textContent = orig;
        pdfBtn.style.opacity = '';
        pdfBtn.style.pointerEvents = '';
      }, 35000);
    });
  });
}

// ── Floor plan tab switching ───────────────────────────────────────────────
function initFloorPlan() {
  const hallTabs = document.querySelectorAll('.hall-tab');
  const floorTabs = document.querySelectorAll('.floor-tab');

  let currentHall = 'n1';
  let currentFloor = '4f';

  function showMap() {
    document.querySelectorAll('.floorplan-map').forEach(m => m.classList.remove('active'));
    const target = document.getElementById(`map-${currentHall}-${currentFloor}`);
    if (target) target.classList.add('active');
  }

  hallTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      hallTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentHall = tab.dataset.hall;
      showMap();
    });
  });

  floorTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      floorTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentFloor = tab.dataset.floor;
      showMap();
    });
  });
}

// ── Booth tooltip ──────────────────────────────────────────────────────────
function initTooltips() {
  const tooltip = document.getElementById('tooltip');
  const tipCompany = document.getElementById('tipCompany');
  const tipBooth = document.getElementById('tipBooth');
  const tipGift = document.getElementById('tipGift');

  document.querySelectorAll('.booth').forEach(el => {
    el.addEventListener('mouseenter', e => {
      tipCompany.textContent = el.dataset.company || '';
      tipBooth.textContent = `攤位：${el.dataset.booth || ''}`;
      tipGift.textContent = el.dataset.gift || '';
      tooltip.classList.add('show');
      positionTooltip(e);
    });
    el.addEventListener('mousemove', positionTooltip);
    el.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
  });

  function positionTooltip(e) {
    const x = e.clientX + 14;
    const y = e.clientY + 14;
    tooltip.style.left = Math.min(x, window.innerWidth - 280) + 'px';
    tooltip.style.top = Math.min(y, window.innerHeight - 120) + 'px';
  }
}

// ── Scroll helper ──────────────────────────────────────────────────────────
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ── Intersection observer: animate stats ─────────────────────────────────
function initCountUp() {
  const nums = document.querySelectorAll('.stat-num');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.textContent, 10);
      if (isNaN(target)) return;
      let current = 0;
      const step = Math.max(1, Math.floor(target / 20));
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(timer);
      }, 50);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  nums.forEach(n => obs.observe(n));
}

// ── Init ───────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initYearSelector();
  initFloorPlan();
  initTooltips();
  initCountUp();
});
