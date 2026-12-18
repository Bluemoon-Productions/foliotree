const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzdsVgxEyYERQ8t_EptMm-8kka7GLsAdKdEasS6thMaEzKWv3LB_TuP-77GzLqfvxdp/exec';

const SOCIAL_ICONS = {
  Instagram: '📸', YouTube: '▶️', 'Twitter/X': '🐦', LinkedIn: '💼',
  GitHub: '💻', Behance: '🎨', Dribbble: '🏀', Spotify: '🎵',
  SoundCloud: '🎧', TikTok: '🎬', Pinterest: '📌', Twitch: '🎮',
  Website: '🌐', Other: '🔗'
};

async function loadFolio() {
  const slug = new URLSearchParams(window.location.search).get('u');
  if (!slug) return showError('No folio specified.');

  document.title = `${slug} — FolioTree`;

  try {
    const res  = await fetch(`${APPS_SCRIPT_URL}?action=getPortfolio&slug=${encodeURIComponent(slug)}`);
    const data = await res.json();
    if (!data || data.error) return showError('Folio not found.');
    renderFolio(data);
  } catch (err) {
    showError('Could not load folio. Please try again later.');
  }
}

function renderFolio(d) {
  const container = document.getElementById('folioContainer');
  document.title  = `${d.name || d.slug} — FolioTree`;

  let html = '';

  if (d.name) {
    html += `
      <div class="folio-identity">
        <div class="folio-avatar">🌿</div>
        <div class="folio-name">${esc(d.name)}</div>
        ${d.passion    ? `<div class="folio-passion">${esc(d.passion)}</div>`       : ''}
        ${d.profession ? `<div class="folio-profession">${esc(d.profession)}</div>` : ''}
      </div>`;
  }

  if (d.bio) {
    html += `
      <div class="folio-card">
        <div class="card-title">About</div>
        <p class="folio-bio">${esc(d.bio).replace(/\n/g, '<br>')}</p>
      </div>`;
  }

  if (d.email || d.phone1 || d.phone2) {
    html += `<div class="folio-card"><div class="card-title">Contact</div><div class="contact-items">`;
    if (d.email)  html += `<div class="contact-item"><span>📧</span><span>${esc(d.email)}</span></div>`;
    if (d.phone1) html += `<div class="contact-item"><span>📞</span><span>${esc(d.phone1)}</span></div>`;
    if (d.phone2) html += `<div class="contact-item"><span>📱</span><span>${esc(d.phone2)}</span></div>`;
    html += `</div></div>`;
  }

  const socials = Array.isArray(d.socials) ? d.socials : [];
  if (socials.length) {
    html += `<div class="folio-card"><div class="card-title">Find Me On</div><div class="social-links">`;
    socials.forEach(s => {
      const icon = SOCIAL_ICONS[s.platform] || '🔗';
      html += `<a class="social-link" href="${esc(s.url)}" target="_blank" rel="noopener">${icon} ${esc(s.platform)}</a>`;
    });
    html += `</div></div>`;
  }

  const projects = Array.isArray(d.projects) ? d.projects : [];
  if (projects.length) {
    html += `<div class="folio-card"><div class="card-title">Projects & Works</div><div class="projects-grid">`;
    projects.forEach(p => {
      html += `<div class="project-card">`;
      if (p.title) html += `<div class="project-title">${esc(p.title)}</div>`;
      if (p.desc)  html += `<div class="project-desc">${esc(p.desc)}</div>`;
      if (p.link)  html += `<a class="project-link" href="${esc(p.link)}" target="_blank" rel="noopener">🔗 View Project →</a>`;
      if (p.embed) html += p.embed;
      html += `</div>`;
    });
    html += `</div></div>`;
  }

  container.innerHTML = html;
}

function showError(msg) {
  document.getElementById('folioContainer').innerHTML = `
    <div class="folio-error">
      <h2>😕 Oops!</h2>
      <p>${msg}</p>
      <a href="index.html">← Back to FolioTree</a>
    </div>`;
}

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

loadFolio();
