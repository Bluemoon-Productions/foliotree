const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz_qK9QQs_SmCVaSV50zjGAkYzJWT74JV8N-Jwk2cYo1fOUWNmjQRrNzbHiPwV6tyPj/exec';

// JSONP-based GAS call — works from file://, http://, https:// with zero CORS issues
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

// Redirect if already logged in
const session = JSON.parse(localStorage.getItem('ft_session') || 'null');
if (session?.slug) window.location.href = 'customize-ownfolio.html';

// Password toggle
document.getElementById('pwToggle').addEventListener('click', () => {
  const inp = document.getElementById('loginPassword');
  inp.type  = inp.type === 'password' ? 'text' : 'password';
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
  btn.disabled    = true;

  try {
    const data = await gasPost({ action: 'login', slug, password });

    if (data.success) {
      localStorage.setItem('ft_session', JSON.stringify({ slug: data.slug, name: data.name, folioUrl: data.folioUrl }));
      window.location.href = 'customize-ownfolio.html';
    } else {
      errEl.textContent = data.message || 'Login failed.';
    }
  } catch (err) {
    errEl.textContent = 'Error: ' + err.message;
  } finally {
    btn.textContent = 'Login →';
    btn.disabled    = false;
  }
});
