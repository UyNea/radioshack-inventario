/**
 * RadioShack Inventario - Módulo de Movimientos
 */

function populateMovementProductSelect() {
  const sel = document.getElementById('movProduct');
  const products = ProductsRepo.all().sort((a, b) => a.name.localeCompare(b.name));
  sel.innerHTML = products.map(p => `<option value="${p.id}">${p.name} (${p.sku}) — Stock: ${p.stock}</option>`).join('');
}

function movementTypeBadge(type) {
  return type === 'entrada'
    ? '<span class="badge badge-stock-ok"><i class="bi bi-box-arrow-in-down"></i> Entrada</span>'
    : '<span class="badge badge-stock-out"><i class="bi bi-box-arrow-up"></i> Salida</span>';
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function renderMovementsHistory() {
  const session = SessionRepo.get();
  const isAdmin = session.role === 'admin';
  const title = document.getElementById('movHistoryTitle');
  title.textContent = isAdmin ? 'Historial completo de movimientos' : 'Mis últimos movimientos';

  let movements = MovementsRepo.all();
  if (!isAdmin) {
    movements = movements.filter(m => m.user === session.username).slice(0, 15);
  }

  const tbody = document.getElementById('movementsTbody');
  if (movements.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Sin movimientos registrados aún.</td></tr>`;
    return;
  }

  tbody.innerHTML = movements.map(m => `
    <tr>
      <td class="font-mono small">${formatDate(m.date)}</td>
      <td>${m.productName}</td>
      <td class="text-center">${movementTypeBadge(m.type)}</td>
      <td class="text-end font-mono">${m.quantity}</td>
      <td>${m.user}</td>
      <td class="small text-muted">${m.reason}</td>
    </tr>`).join('');
}

function handleMovementSubmit(e) {
  e.preventDefault();
  const session = SessionRepo.get();
  const productId = document.getElementById('movProduct').value;
  const type = document.querySelector('input[name="movType"]:checked').value;
  const quantity = document.getElementById('movQuantity').value;
  const reason = document.getElementById('movReason').value;

  const errorBox = document.getElementById('movError');
  const successBox = document.getElementById('movSuccess');
  errorBox.classList.add('d-none');
  successBox.classList.add('d-none');

  const result = MovementsRepo.create({ productId, type, quantity, user: session.username, reason });

  if (!result.ok) {
    errorBox.textContent = result.reason;
    errorBox.classList.remove('d-none');
    return;
  }

  successBox.textContent = `Movimiento de ${type} registrado correctamente.`;
  successBox.classList.remove('d-none');
  document.getElementById('movementForm').reset();
  document.getElementById('movEntrada').checked = true;

  populateMovementProductSelect();
  refreshAllViews();
}

function initMovementsModule() {
  document.getElementById('movementForm').addEventListener('submit', handleMovementSubmit);
  populateMovementProductSelect();
  renderMovementsHistory();
}