/**
 * RadioShack Inventario - Módulo de Estadísticas (solo Administrador)
 */

let topMovementsChartInstance, categoryChartInstance, entradaSalidaChartInstance;

const CHART_COLORS = ['#E31E24', '#F2A93B', '#2FB86B', '#2B2622', '#A81319', '#7a6a58', '#F2E8D8'];

function renderStatsCards() {
  const products = ProductsRepo.all();
  const totalProducts = products.length;
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const inventoryValue = products.reduce((sum, p) => sum + (p.stock * p.price), 0);

  document.getElementById('statTotalProducts').textContent = totalProducts;
  document.getElementById('statTotalUnits').textContent = totalUnits;
  document.getElementById('statLowStock').textContent = lowStockCount;
  document.getElementById('statInventoryValue').textContent = money(inventoryValue);
}

function renderLowStockTable() {
  const products = ProductsRepo.all()
    .filter(p => p.stock <= p.minStock)
    .sort((a, b) => a.stock - b.stock);

  const tbody = document.getElementById('lowStockTbody');
  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-3">Todo el inventario está en niveles saludables.</td></tr>`;
    return;
  }
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.name}</td>
      <td class="text-center font-mono">${p.stock}</td>
      <td class="text-center font-mono">${p.minStock}</td>
    </tr>`).join('');
}

function renderTopMovementsChart() {
  const movements = MovementsRepo.all();
  const counts = {};
  movements.forEach(m => {
    counts[m.productName] = (counts[m.productName] || 0) + m.quantity;
  });

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const ctx = document.getElementById('topMovementsChart');

  if (topMovementsChartInstance) topMovementsChartInstance.destroy();
  topMovementsChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: sorted.map(s => s[0]),
      datasets: [{
        label: 'Unidades movidas',
        data: sorted.map(s => s[1]),
        backgroundColor: '#E31E24',
        borderRadius: 4
      }]
    },
    options: {
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true } }
    }
  });
}

function renderCategoryChart() {
  const products = ProductsRepo.all();
  const categories = CategoriesRepo.all();
  const data = categories.map(c => products.filter(p => p.categoryId === c.id).reduce((s, p) => s + p.stock, 0));

  const ctx = document.getElementById('categoryChart');
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories.map(c => c.name),
      datasets: [{ data, backgroundColor: CHART_COLORS }]
    },
    options: { plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } } } }
  });
}

function renderEntradaSalidaChart() {
  const movements = MovementsRepo.all().slice(0, 30).reverse();
  const labels = movements.map(m => new Date(m.date).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit' }));
  const entradas = movements.map(m => m.type === 'entrada' ? m.quantity : 0);
  const salidas = movements.map(m => m.type === 'salida' ? m.quantity : 0);

  const ctx = document.getElementById('entradaSalidaChart');
  if (entradaSalidaChartInstance) entradaSalidaChartInstance.destroy();
  entradaSalidaChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Entradas', data: entradas, borderColor: '#2FB86B', backgroundColor: 'rgba(47,184,107,0.15)', tension: 0.3, fill: true },
        { label: 'Salidas', data: salidas, borderColor: '#E31E24', backgroundColor: 'rgba(227,30,36,0.12)', tension: 0.3, fill: true }
      ]
    },
    options: { plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } }
  });
}

function initStatsModule() {
  renderStatsCards();
  renderLowStockTable();
  renderTopMovementsChart();
  renderCategoryChart();
  renderEntradaSalidaChart();
}