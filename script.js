const GITHUB_USER = 'Krishna10H';

document.addEventListener('DOMContentLoaded', () => {
  initMatrix();
  loadRepos();

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});

function initMatrix() {
  const canvas = document.getElementById('matrix');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, cols, drops;
  const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン<>[]{}/*#@$%&';
  const fontSize = 14;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    cols = Math.floor(w / fontSize);
    drops = Array(cols).fill(1);
  }

  function draw() {
    ctx.fillStyle = 'rgba(2, 8, 5, 0.07)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00ff41';
    ctx.font = fontSize + 'px monospace';
    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > h && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  setInterval(draw, 45);
}

async function loadRepos() {
  const grid = document.getElementById('repoGrid');
  if (!grid) return;

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12&type=owner`
    );
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json()).filter(r => !r.fork);

    if (!repos.length) {
      grid.innerHTML = `
        <div class="empty-repos">
          <h3>No public repos yet</h3>
          <p>Push a public repo to github.com/${GITHUB_USER} and it will appear here.</p>
          <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener" class="btn-primary">Open GitHub →</a>
        </div>`;
      return;
    }

    grid.innerHTML = repos.map(r => `
      <article class="repo-card">
        <div class="repo-header">
          <a href="${r.html_url}" target="_blank" rel="noopener" class="repo-name">${esc(r.name)}</a>
          ${r.stargazers_count > 0 ? `<span class="repo-stars">★ ${r.stargazers_count}</span>` : ''}
        </div>
        <p class="repo-desc">${esc(r.description || 'No description')}</p>
        <div class="repo-meta">
          ${r.language ? `<span class="lang-dot"></span><span>${esc(r.language)}</span>` : ''}
          <span class="repo-updated">${ago(r.updated_at)}</span>
        </div>
      </article>`).join('');
  } catch {
    grid.innerHTML = `
      <div class="empty-repos">
        <h3>Could not load repos</h3>
        <a href="https://github.com/${GITHUB_USER}" target="_blank" rel="noopener" class="btn-primary">github.com/${GITHUB_USER}</a>
      </div>`;
  }
}

function ago(iso) {
  const d = (Date.now() - new Date(iso)) / 1000;
  if (d < 86400) return 'today';
  if (d < 172800) return 'yesterday';
  if (d < 604800) return Math.floor(d / 86400) + 'd ago';
  if (d < 2592000) return Math.floor(d / 604800) + 'w ago';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function esc(s) {
  return (s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
