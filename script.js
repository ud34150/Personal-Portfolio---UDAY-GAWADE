/* script.js
   Dynamic projects loader, AOS + feather init, Chart.js init, theme toggle
   Includes verbose logging to help debug missing files.
*/

(function () {
  // --- Helper: safe log (only in dev)
  function log(...args) { console.log('[portfolio]', ...args); }

  // --- AOS & feather init (safe)
  document.addEventListener('DOMContentLoaded', () => {
    log('DOM loaded');
    if (window.AOS) {
      try { AOS.init({ duration: 900, once: true }); log('AOS initialized'); } catch(e){ console.warn('AOS init failed', e); }
    }
    if (window.feather) {
      try { feather.replace(); log('feather icons replaced'); } catch(e){ console.warn('feather replace failed', e); }
    }
  });

  // --- Theme toggle with persistence
  (function initThemeToggle(){
    const btn = document.getElementById('toggleTheme');
    if (!btn) return;
    const root = document.documentElement;
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') root.classList.add('dark');

    btn.addEventListener('click', () => {
      root.classList.toggle('dark');
      localStorage.setItem('theme', root.classList.contains('dark') ? 'dark' : 'light');
      btn.textContent = root.classList.contains('dark') ? '☀️' : '🌙';
    });
  })();

  // --- Projects loader
  async function loadProjects() {
    const grid = document.getElementById('projects-grid');
    if (!grid) {
      log('projects-grid not found in DOM');
      return;
    }

    // show loading placeholder
    grid.innerHTML = `<div class="col-span-full text-center text-gray-500">Loading projects…</div>`;

    const jsonPathCandidates = [
      'projects.json',               // root (static)
      './projects.json',
      'assets/projects.json',        // if you accidentally placed it inside assets/
      '/projects.json'
    ];

    let data = null;
    let lastErr = null;

    // Try candidate paths to help locate file path issues
    for (const path of jsonPathCandidates) {
      try {
        log('Attempting fetch:', path);
        const res = await fetch(path, { cache: 'no-store' });
        if (!res.ok) { lastErr = `HTTP ${res.status} for ${path}`; log(lastErr); continue; }
        data = await res.json();
        log('Loaded projects from', path);
        break;
      } catch (err) {
        lastErr = err;
        log('Fetch error for', path, err);
      }
    }

    if (!data) {
      grid.innerHTML = `<div class="col-span-full text-center text-red-600">Failed to load projects. Check console for details.</div>`;
      console.error('[portfolio] projects load failed:', lastErr);
      return;
    }

    if (!Array.isArray(data) || data.length === 0) {
      grid.innerHTML = `<div class="col-span-full text-center text-gray-600">No projects found (projects.json is empty or invalid).</div>`;
      console.warn('[portfolio] projects.json is empty or not an array');
      return;
    }

    // Build cards
    grid.innerHTML = data.map(p => {
      // normalize path and guard against missing fields
      const title = p.title || 'Untitled Project';
      const desc = p.desc || '';
      const tags = Array.isArray(p.tags) ? p.tags : [];
      const image = p.image || 'images/project-placeholder.jpg';
      const link = p.link || '#';

      return `
        <article class="card" data-aos="fade-up" role="article" aria-label="${escapeHtml(title)}">
          <img class="card-img" src="${escapeHtml(image)}" alt="${escapeHtml(title)} image" loading="lazy" onerror="this.src='images/project-placeholder.jpg'">
          <div class="p-6">
            <h3 class="text-xl font-semibold mb-2">${escapeHtml(title)}</h3>
            <p class="text-gray-600 mb-4">${escapeHtml(desc)}</p>
            <div class="mb-4">${tags.map(t=>`<span class="pill mr-2">${escapeHtml(t)}</span>`).join('')}</div>
            <a class="text-primary font-medium hover:underline" href="${escapeHtml(link)}" target="_blank" rel="noopener">View Project →</a>
          </div>
        </article>
      `;
    }).join('');

    // ensure icons replaced (cards may contain feather icons in future)
    if (window.feather) try { feather.replace(); } catch(e){}

    log('Projects rendered:', data.length);
  }

  // small HTML-escape helper
  function escapeHtml(s) {
    if (!s) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- Chart.js radar init (graceful)
  function initSkillChart(){
    const ctx = document.getElementById('skillChart');
    if (!ctx || typeof Chart === 'undefined') {
      log('skillChart not initialized (missing canvas or Chart.js)');
      return;
    }
    try {
      // destroy existing chart if any (avoid duplicates on HMR)
      if (ctx.__chart) { ctx.__chart.destroy(); ctx.__chart = null; }
      ctx.__chart = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: ['Python','C++','React','SQL','Power BI','R'],
          datasets: [{
            label: 'Proficiency',
            data: [90,85,80,75,70,65],
            borderWidth: 2,
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59,130,246,0.15)',
            pointBackgroundColor: '#3B82F6'
          }]
        },
        options: { scales: { r: { min: 0, max: 100 } }, plugins: { legend: { display: false } } }
      });
      log('Skill chart initialized');
    } catch (err) { console.warn('Chart init failed', err); }
  }

  // --- Init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    loadProjects().catch(e => console.error(e));
    initSkillChart();
  });

})();
