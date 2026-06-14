// ⚠️ SICHERHEITSLÜCKE #1: Authentifizierung findet CLIENT-SEITIG statt!
// Ein Angreifer kann diese Prüfungen einfach über die Browser-Konsole umgehen.

const CVA_USER_KEY = 'cva_user';
const CVA_ADMIN_KEY = 'cva_admin_auth';
const CVA_TOKEN_KEY = 'cva_token';

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(CVA_USER_KEY));
  } catch {
    return null;
  }
}

function isLoggedIn() {
  return !!getUser();
}

// ⚠️ SICHERHEITSLÜCKE #1: Admin-Status wird nur im localStorage geprüft!
// Konsolen-Bypass: localStorage.setItem('cva_admin_auth', 'true')
function isAdmin() {
  return localStorage.getItem(CVA_ADMIN_KEY) === 'true';
}

function logout() {
  localStorage.removeItem(CVA_USER_KEY);
  localStorage.removeItem(CVA_ADMIN_KEY);
  localStorage.removeItem(CVA_TOKEN_KEY);
  window.location.href = '/login.html';
}

function requireLogin() {
  if (!isLoggedIn()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

function updateNavUser() {
  const user = getUser();
  const navUser = document.getElementById('navUser');
  const navLogin = document.getElementById('navLogin');
  const navLogout = document.getElementById('navLogout');

  if (user && navUser) {
    navUser.textContent = user.name;
    navUser.style.display = 'block';
    if (navLogin) navLogin.style.display = 'none';
    if (navLogout) navLogout.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', updateNavUser);
