const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyARslx2uOSHiJMCpl45wxkXAnscSamtIPqGS2VrQkzyX7daBvyll3_vBtAHEkGuszI/exec';

// Redirect if already logged in
const session = JSON.parse(localStorage.getItem('ft_session') || 'null');
if (session?.slug) window.location.href = 'customize-ownfolio.html';

// Password toggle
document.getElementById('pwToggle').addEventListener('click', () => {
  const inp = document.getElementById('loginPassword');
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const slug     = document.getElementById('loginSlug').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value.trim();
  const errEl    = document.getElementById('loginError');
  const btn      = document.getElementById('loginBtn');

  errEl.textContent = '';
  if (!slug || !password) { errEl.textContent = 'Please fill in both fields.'; return; }

  btn.textContent = 'Logging in...';
  btn.disabled = true;

  try {
    const res  = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify({ action: 'login', slug, password })
    });
    const data = await res.json();

    if (data.success) {
      localStorage.setItem('ft_session', JSON.stringify({ slug: data.slug, name: data.name, folioUrl: data.folioUrl }));
      window.location.href = 'customize-ownfolio.html';
    } else {
      errEl.textContent = data.message || 'Login failed.';
    }
  } catch {
    errEl.textContent = 'Network error. Please try again.';
  } finally {
    btn.textContent = 'Login →';
    btn.disabled = false;
  }
});
