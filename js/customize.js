// ── CONFIG ────────────────────────────────────────────────────────────────────
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz_qK9QQs_SmCVaSV50zjGAkYzJWT74JV8N-Jwk2cYo1fOUWNmjQRrNzbHiPwV6tyPj/exec';
const BASE_URL = window.location.origin + '/';

// JSONP-based GAS call — works from file://, http://, and https:// with zero CORS issues
function gasCall(params) {
  return new Promise((resolve, reject) => {
    const cbName = '_gc' + Date.now();
    const script = document.createElement('script');
    const timer  = setTimeout(() => {
      delete window[cbName];
      script.remove();
      reject(new Error('Request timed out'));
    }, 15000);

    window[cbName] = (data) => {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
      resolve(data);
    };

    const qs = Object.entries(params)
      .map(([k, v]) => `${k}=${encodeURIComponent(typeof v === 'object' ? JSON.stringify(v) : v)}`)
      .join('&');
    script.src = `${APPS_SCRIPT_URL}?callback=${cbName}&${qs}`;
    script.onerror = () => { clearTimeout(timer); delete window[cbName]; script.remove(); reject(new Error('Script load failed')); };
    document.head.appendChild(script);
  });
}

async function gasPost(payload) {
  return gasCall({ payload: JSON.stringify(payload) });
}

// ── STATE ─────────────────────────────────────────────────────────────────────
const addedSections = new Set();

// ── SECTION TEMPLATES ─────────────────────────────────────────────────────────
const sectionTemplates = {
  identity: {
    label: '👤 Identity',
    html: () => `
      <div class="field-row">
        <div class="field"><label>Full Name / Stage Name *</label><input type="text" name="name" placeholder="e.g. Aria Beats" /></div>
        <div class="field"><label>Passion</label><input type="text" name="passion" placeholder="e.g. Music, Art, Writing" /></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Profession</label><input type="text" name="profession" placeholder="e.g. Music Producer" /></div>
        <div class="field"><label>Public Email</label><input type="email" name="email" placeholder="hello@example.com" /></div>
      </div>`
  },
  about: {
    label: '📝 About / Bio',
    html: () => `
      <div class="field">
        <label>Bio / Description</label>
        <textarea name="bio" placeholder="Tell the world about yourself, your journey, your vibe..."></textarea>
      </div>`
  },
  contact: {
    label: '📞 Contact',
    html: () => `
      <div class="field-row">
        <div class="field"><label>Primary Contact Number</label><input type="tel" name="phone1" placeholder="+91 98765 43210" /></div>
        <div class="field"><label>Optional Contact Number</label><input type="tel" name="phone2" placeholder="+91 98765 43210" /></div>
      </div>`
  },
  socials: {
    label: '🌐 Social Links',
    html: () => `
      <div class="social-list" id="socialList">
        ${socialRowHTML()}
      </div>
      <button class="btn-add-social" onclick="addSocialRow()">+ Add Another Platform</button>`
  },
  projects: {
    label: '🗂️ Projects & Works',
    html: () => `
      <div class="projects-list" id="projectsList">
        ${projectItemHTML(0)}
      </div>
      <button class="btn-add-project" onclick="addProject()">+ Add Another Project</button>`
  }
};

const SOCIAL_PLATFORMS = ['Instagram','YouTube','Twitter/X','LinkedIn','GitHub','Behance','Dribbble','Spotify','SoundCloud','TikTok','Pinterest','Twitch','Website','Other'];

function socialRowHTML(idx = Date.now()) {
  return `
    <div class="social-row" id="sr-${idx}">
      <select name="social_platform">
        ${SOCIAL_PLATFORMS.map(p => `<option>${p}</option>`).join('')}
      </select>
      <input type="url" name="social_url" placeholder="https://..." />
      <button class="btn-remove-social" onclick="this.closest('.social-row').remove()" title="Remove">✕</button>
    </div>`;
}

let projectCount = 1;
function projectItemHTML(idx) {
  return `
    <div class="project-item" id="proj-${idx}">
      <button class="btn-remove-project" onclick="this.closest('.project-item').remove()">✕ Remove</button>
      <div class="field-row">
        <div class="field"><label>Project Title</label><input type="text" name="proj_title" placeholder="My Awesome Project" /></div>
        <div class="field"><label>Short Description</label><input type="text" name="proj_desc" placeholder="What is this about?" /></div>
      </div>
      <div class="project-type-tabs">
        <button class="tab-btn active" onclick="switchTab(this, 'link-${idx}', 'embed-${idx}')">🔗 Paste Link</button>
        <button class="tab-btn" onclick="switchTab(this, 'embed-${idx}', 'link-${idx}')">📋 Paste Embed Code</button>
      </div>
      <div id="link-${idx}" class="field"><input type="url" name="proj_link" placeholder="https://drive.google.com/..." /></div>
      <div id="embed-${idx}" class="field" style="display:none"><textarea name="proj_embed" placeholder='<iframe src="..." ...></iframe>'></textarea></div>
    </div>`;
}

function switchTab(btn, showId, hideId) {
  btn.closest('.project-item').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(showId).style.display = 'block';
  document.getElementById(hideId).style.display = 'none';
}

function addSocialRow() {
  document.getElementById('socialList').insertAdjacentHTML('beforeend', socialRowHTML());
}

function addProject() {
  document.getElementById('projectsList').insertAdjacentHTML('beforeend', projectItemHTML(++projectCount));
}

// ── SECTION BUILDER ───────────────────────────────────────────────────────────
function addSection(type) {
  if (addedSections.has(type)) return;
  addedSections.add(type);

  const hint = document.getElementById('canvasHint');
  if (hint) hint.style.display = 'none';

  const tpl   = sectionTemplates[type];
  const block = document.createElement('div');
  block.className    = 'folio-section';
  block.dataset.section = type;
  block.innerHTML = `
    <div class="section-header">
      <h4>${tpl.label}</h4>
      <button class="btn-remove" onclick="removeSection('${type}', this)" title="Remove section">✕</button>
    </div>
    <div class="field-group">${tpl.html()}</div>`;

  document.getElementById('folioGrid').appendChild(block);
  document.querySelector(`[data-section="${type}"]`).classList.add('added');
  document.getElementById('linkSection').style.display = 'block';
}

function removeSection(type, btn) {
  btn.closest('.folio-section').remove();
  addedSections.delete(type);
  document.querySelector(`.palette-item[data-section="${type}"]`).classList.remove('added');
  if (addedSections.size === 0) {
    document.getElementById('canvasHint').style.display = 'block';
    document.getElementById('linkSection').style.display = 'none';
  }
}

document.querySelectorAll('.palette-item').forEach(btn => {
  btn.addEventListener('click', () => addSection(btn.dataset.section));
});

// ── SLUG / LINK ───────────────────────────────────────────────────────────────
const slugInput       = document.getElementById('folioSlug');
const slugStatus      = document.getElementById('slugStatus');
const slugSuggestions = document.getElementById('slugSuggestions');

function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function generateSuggestions(name) {
  if (!name) return;
  const base = toSlug(name);
  const suggestions = [base, `${base}-folio`, `${base}-official`, `${base}art`];
  slugSuggestions.innerHTML = suggestions.map(s =>
    `<span class="slug-chip" onclick="pickSlug('${s}')">${s}</span>`
  ).join('');
  if (!slugInput.value) slugInput.value = base;
}

function pickSlug(slug) {
  slugInput.value = slug;
  validateSlug(slug);
}

async function validateSlug(slug) {
  if (!slug) { slugStatus.textContent = ''; return; }
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) {
    slugStatus.textContent = '⚠ Use only lowercase letters, numbers, hyphens (3–40 chars)';
    slugStatus.className = 'slug-status err';
    return;
  }
  slugStatus.textContent = '⏳ Checking availability...';
  slugStatus.className = 'slug-status';
  try {
    const data = await gasCall({ action: 'checkSlug', slug });
    if (data.available) {
      slugStatus.textContent = '✅ Available!';
      slugStatus.className = 'slug-status ok';
    } else {
      slugStatus.textContent = '❌ Already taken. Try another.';
      slugStatus.className = 'slug-status err';
    }
  } catch {
    slugStatus.textContent = '⚠ Could not verify — will check on save.';
    slugStatus.className = 'slug-status';
  }
}

slugInput?.addEventListener('input', () => validateSlug(slugInput.value.trim()));

document.getElementById('folioGrid').addEventListener('input', (e) => {
  if (e.target.name === 'name') generateSuggestions(e.target.value.trim());
});

// ── COLLECT DATA ──────────────────────────────────────────────────────────────
function collectData() {
  const data   = { slug: slugInput.value.trim() };
  data.name        = document.querySelector('[name="name"]')?.value.trim()       || '';
  data.passion     = document.querySelector('[name="passion"]')?.value.trim()    || '';
  data.profession  = document.querySelector('[name="profession"]')?.value.trim() || '';
  data.email       = document.querySelector('[name="email"]')?.value.trim()      || '';
  data.bio         = document.querySelector('[name="bio"]')?.value.trim()        || '';
  data.phone1      = document.querySelector('[name="phone1"]')?.value.trim()     || '';
  data.phone2      = document.querySelector('[name="phone2"]')?.value.trim()     || '';

  data.socials = [];
  document.querySelectorAll('.social-row').forEach(row => {
    const platform = row.querySelector('[name="social_platform"]')?.value;
    const url      = row.querySelector('[name="social_url"]')?.value.trim();
    if (url) data.socials.push({ platform, url });
  });

  data.projects = [];
  document.querySelectorAll('.project-item').forEach(item => {
    const title = item.querySelector('[name="proj_title"]')?.value.trim();
    const desc  = item.querySelector('[name="proj_desc"]')?.value.trim();
    const link  = item.querySelector('[name="proj_link"]')?.value.trim();
    const embed = item.querySelector('[name="proj_embed"]')?.value.trim();
    if (title) data.projects.push({ title, desc, link, embed });
  });

  return data;
}

// ── EDIT MODE: pre-fill if logged in ─────────────────────────────────────────
(async function initEditMode() {
  const session = JSON.parse(localStorage.getItem('ft_session') || 'null');
  if (!session?.slug) return;

  document.getElementById('saveBtn').textContent = '💾 Update & Publish';

  try {
    const data = await gasCall({ action: 'getPortfolio', slug: session.slug });
    if (data.error) return;

    const sectionMap = [
      { key: 'identity', check: () => data.name },
      { key: 'about',    check: () => data.bio },
      { key: 'contact',  check: () => data.phone1 || data.phone2 },
      { key: 'socials',  check: () => data.socials?.length },
      { key: 'projects', check: () => data.projects?.length },
    ];
    sectionMap.forEach(({ key, check }) => { if (check()) addSection(key); });

    if (data.name)       document.querySelector('[name="name"]').value       = data.name;
    if (data.passion)    document.querySelector('[name="passion"]').value    = data.passion;
    if (data.profession) document.querySelector('[name="profession"]').value = data.profession;
    if (data.email)      document.querySelector('[name="email"]').value      = data.email;
    if (data.bio)        document.querySelector('[name="bio"]').value        = data.bio;
    if (data.phone1)     document.querySelector('[name="phone1"]').value     = data.phone1;
    if (data.phone2)     document.querySelector('[name="phone2"]').value     = data.phone2;

    const socialList = document.getElementById('socialList');
    if (socialList && data.socials?.length) {
      socialList.innerHTML = '';
      data.socials.forEach(s => {
        socialList.insertAdjacentHTML('beforeend', socialRowHTML());
        const last = socialList.querySelectorAll('.social-row');
        const row  = last[last.length - 1];
        row.querySelector('[name="social_platform"]').value = s.platform;
        row.querySelector('[name="social_url"]').value      = s.url;
      });
    }

    const projList = document.getElementById('projectsList');
    if (projList && data.projects?.length) {
      projList.innerHTML = '';
      data.projects.forEach((p, i) => {
        projList.insertAdjacentHTML('beforeend', projectItemHTML(i + 100));
        const items = projList.querySelectorAll('.project-item');
        const last  = items[items.length - 1];
        last.querySelector('[name="proj_title"]').value = p.title || '';
        last.querySelector('[name="proj_desc"]').value  = p.desc  || '';
        if (p.link)  last.querySelector('[name="proj_link"]').value  = p.link;
        if (p.embed) last.querySelector('[name="proj_embed"]').value = p.embed;
      });
    }

    slugInput.value    = session.slug;
    slugInput.readOnly = true;
    document.getElementById('slugSuggestions').style.display = 'none';
    slugStatus.textContent = '✅ Your current link';
    slugStatus.className   = 'slug-status ok';
  } catch { /* silent — user can still edit manually */ }
})();

// ── SAVE ──────────────────────────────────────────────────────────────────────
document.getElementById('saveBtn').addEventListener('click', async () => {
  const data    = collectData();
  const session = JSON.parse(localStorage.getItem('ft_session') || 'null');
  const isEdit  = !!session?.slug;

  if (!data.name) { alert('Please add the Identity section and enter your name.'); return; }
  if (!data.slug) { alert('Please set your folio link.'); return; }
  if (!/^[a-z0-9-]{3,40}$/.test(data.slug)) { alert('Invalid folio link. Use lowercase letters, numbers, hyphens (3–40 chars).'); return; }

  const btn = document.getElementById('saveBtn');
  btn.textContent = '⏳ Saving...';
  btn.disabled    = true;

  const payload = isEdit
    ? { action: 'updatePortfolio', password: data.slug + '@123', ...data }
    : { action: 'savePortfolio', baseUrl: BASE_URL, ...data };

  try {
    const result = await gasPost(payload);

    if (result.success) {
      if (result.folioUrl && session) {
        session.folioUrl = result.folioUrl;
        localStorage.setItem('ft_session', JSON.stringify(session));
      }
      showSuccess(data.slug);
    } else {
      alert(result.message || 'Save failed. Please try again.');
    }
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    btn.textContent = isEdit ? '💾 Update & Publish' : '💾 Save & Publish';
    btn.disabled    = false;
  }
});

function showSuccess(slug) {
  const folioURL = `${BASE_URL}folio.html?u=${slug}`;
  document.getElementById('modalLink').textContent  = folioURL;
  document.getElementById('viewFolioBtn').href      = folioURL;
  document.getElementById('successModal').style.display = 'flex';

  document.getElementById('copyBtn').onclick = () => {
    navigator.clipboard.writeText(folioURL).then(() => {
      document.getElementById('copyBtn').textContent = '✅ Copied!';
      setTimeout(() => { document.getElementById('copyBtn').textContent = '📋 Copy Link'; }, 2000);
    });
  };
}
