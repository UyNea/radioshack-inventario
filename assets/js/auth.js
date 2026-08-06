/**
 * RadioShack Inventario - Autenticación y protección de rutas
 */

function requireAuth() {
  const session = SessionRepo.get();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  return session;
}

function redirectIfAuthenticated() {
  const session = SessionRepo.get();
  if (session) window.location.href = 'dashboard.html';
}

function logout() {
  SessionRepo.clear();
  window.location.href = 'index.html';
}

function initLoginForm() {
  redirectIfAuthenticated();

  const form = document.getElementById('loginForm');
  const errorBox = document.getElementById('loginError');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    const user = UsersRepo.findByCredentials(username, password);
    if (!user) {
      errorBox.textContent = 'Usuario o contraseña incorrectos.';
      errorBox.classList.remove('d-none');
      return;
    }
    errorBox.classList.add('d-none');
    SessionRepo.set(user);
    window.location.href = 'dashboard.html';
  });

  document.querySelectorAll('[data-quick-login]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('username').value = btn.dataset.user;
      document.getElementById('password').value = btn.dataset.pass;
    });
  });
}