// ── Shared auth state manager ─────────────────────────────────────────────────
(function () {
  const session = JSON.parse(localStorage.getItem('ft_session') || 'null');
  const folioUrl = session?.slug
    ? (session.folioUrl || (window.location.origin + '/folio.html?u=' + session.slug))
    : '#';

  // ── HOMEPAGE nav ────────────────────────────────────────────────────────────
  const loginNavBtn = document.getElementById('loginNavBtn');
  const profileMenu = document.getElementById('profileMenu');
  const profileName = document.getElementById('profileName');
  const profileIconBtn = document.getElementById('profileIconBtn');
  const profileDropdown = document.getElementById('profileDropdown');
  const viewFolioNav = document.getElementById('viewFolioNav');
  const logoutBtn = document.getElementById('logoutBtn');

  if (loginNavBtn && profileMenu) {
    if (session?.slug) {
      loginNavBtn.style.display = 'none';
      profileMenu.style.display = 'flex';
      if (profileName) profileName.textContent = session.name || session.slug;
      if (viewFolioNav) { viewFolioNav.href = folioUrl; viewFolioNav.target = '_blank'; }
    } else {
      loginNavBtn.style.display = 'inline-flex';
      profileMenu.style.display = 'none';
    }

    profileIconBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown?.classList.toggle('open');
    });
    document.addEventListener('click', () => profileDropdown?.classList.remove('open'));

    logoutBtn?.addEventListener('click', () => {
      localStorage.removeItem('ft_session');
      window.location.reload();
    });
  }

  // ── BUILDER PAGE bottom nav ─────────────────────────────────────────────────
  const bottomNav = document.getElementById('bottomNav');
  const bottomNavToggle = document.getElementById('bottomNavToggle');
  const bottomNavItems = document.getElementById('bottomNavItems');
  const bottomNavArrow = document.getElementById('bottomNavArrow');
  const bnViewFolio = document.getElementById('bnViewFolio');
  const bnLogout = document.getElementById('bnLogout');

  if (bottomNav) {
    if (session?.slug) {
      bottomNav.style.display = 'block';
      if (bnViewFolio) { bnViewFolio.href = folioUrl; bnViewFolio.target = '_blank'; }
    }

    let expanded = true;
    bottomNavToggle?.addEventListener('click', () => {
      expanded = !expanded;
      bottomNavItems.style.display = expanded ? 'flex' : 'none';
      if (bottomNavArrow) bottomNavArrow.textContent = expanded ? '▲' : '▼';
    });

    bnLogout?.addEventListener('click', () => {
      localStorage.removeItem('ft_session');
      window.location.href = 'index.html';
    });
  }
})();
