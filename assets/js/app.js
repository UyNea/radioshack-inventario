/**
 * RadioShack Inventario - App principal (dashboard.html)
 */

let rsToastInstance;
let statsInitialized = false;

function showToast(message) {
  document.getElementById('rsToastBody').textContent = message;
  rsToastInstance.show();
}

function applyRoleVisibility(role) {
  document.querySelectorAll('[data-role="admin"]').forEach(el => {
    if (role !== 'admin') el.classList.add('d-none');
  });
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-pane').forEach(sec => sec.classList.add('d-none'));
  document.querySelectorAll('.rs-tab').forEach(btn => btn.classList.remove('active'));

  document.getElementById(`tab-${tabName}`).classList.remove('d-none');
  document.querySelector(`.rs-tab[data-tab="${tabName}"]`).classList.add('active');

  if (tabName === 'estadisticas') {
    initStatsModule();
  }
  if (tabName === 'movimientos') {
    populateMovementProductSelect();
    renderMovementsHistory();
  }
  if (tabName === 'inventario') {
    renderProductsTable();
  }
  if (tabName === 'categorias') {
    renderCategoriesTable();
  }
}

function refreshAllViews() {
  populateCategorySelects();
  renderProductsTable();
  renderCategoriesTable();
  populateMovementProductSelect();
  renderMovementsHistory();
  if (!document.getElementById('tab-estadisticas').classList.contains('d-none')) {
    initStatsModule();
  }
}

function initNavbar(session) {
  const roleLabel = session.role === 'admin' ? 'Administrador' : 'Empleado';
  const roleIcon = session.role === 'admin' ? 'bi-person-badge' : 'bi-person';
  document.getElementById('userRolePill').innerHTML = `<i class="bi ${roleIcon}"></i> ${session.name} · ${roleLabel}`;
  document.getElementById('logoutBtn').addEventListener('click', logout);
}

function initTabNavigation() {
  document.querySelectorAll('.rs-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const session = requireAuth();
  if (!session) return;

  applyRoleVisibility(session.role);
  initNavbar(session);
  initTabNavigation();

  rsToastInstance = new bootstrap.Toast(document.getElementById('rsToast'), { delay: 2500 });

  initProductsModule();
  initMovementsModule();

  switchTab('inventario');
});