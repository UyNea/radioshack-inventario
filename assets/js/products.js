/**
 * RadioShack Inventario - Módulo de Productos y Categorías
 */

let productModal, categoryModal;
let currentProductImageData = '';

function money(n) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
}

function stockBadge(product) {
  if (product.stock <= 0) return `<span class="badge badge-stock-out">Agotado</span>`;
  if (product.stock <= product.minStock) return `<span class="badge badge-stock-low">Stock bajo</span>`;
  return `<span class="badge badge-stock-ok">Disponible</span>`;
}

function productThumb(product) {
  if (product.image) {
    return `<img src="${product.image}" alt="${product.name}" class="rs-product-thumb" onerror="this.outerHTML=window.rsPlaceholderThumb();">`;
  }
  return rsPlaceholderThumb();
}

function rsPlaceholderThumb() {
  return `<span class="rs-product-thumb rs-product-thumb-placeholder"><i class="bi bi-image"></i></span>`;
}
window.rsPlaceholderThumb = rsPlaceholderThumb;

/* ---------------------------------------------------------------- */
/* Renderizado de Inventario                                         */
/* ---------------------------------------------------------------- */
function populateCategorySelects() {
  const categories = CategoriesRepo.all();
  const filterSel = document.getElementById('filterCategory');
  const formSel = document.getElementById('productCategory');

  filterSel.innerHTML = '<option value="">Todas las categorías</option>' +
    categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

  formSel.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function getFilteredProducts() {
  const search = document.getElementById('searchProduct').value.trim().toLowerCase();
  const categoryId = document.getElementById('filterCategory').value;
  const stockFilter = document.getElementById('filterStock').value;

  return ProductsRepo.all().filter(p => {
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(search) ||
      p.sku.toLowerCase().includes(search) ||
      p.brand.toLowerCase().includes(search);
    const matchesCategory = !categoryId || p.categoryId === categoryId;
    const matchesStock = !stockFilter ||
      (stockFilter === 'low' && p.stock > 0 && p.stock <= p.minStock) ||
      (stockFilter === 'out' && p.stock <= 0);
    return matchesSearch && matchesCategory && matchesStock;
  }).sort((a, b) => a.name.localeCompare(b.name));
}

function renderProductsTable() {
  const session = SessionRepo.get();
  const isAdmin = session.role === 'admin';
  const products = getFilteredProducts();
  const tbody = document.getElementById('productsTbody');
  const empty = document.getElementById('productsEmpty');

  if (products.length === 0) {
    tbody.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }
  empty.classList.add('d-none');

  tbody.innerHTML = products.map(p => {
    const cat = CategoriesRepo.byId(p.categoryId);
    const rowClass = p.stock <= p.minStock ? 'low-stock-row' : '';
    const actions = isAdmin ? `
      <td class="text-end" data-role="admin">
        <button class="btn btn-sm btn-outline-rs me-1" onclick="openProductModal('${p.id}')" title="Editar">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteProduct('${p.id}')" title="Eliminar">
          <i class="bi bi-trash"></i>
        </button>
      </td>` : '';

    return `
      <tr class="${rowClass}">
        <td>${productThumb(p)}</td>
        <td class="sku-tag">${p.sku}</td>
        <td class="fw-semibold">${p.name}</td>
        <td>${p.brand}</td>
        <td>${cat ? cat.name : '—'}</td>
        <td class="text-end font-mono">${money(p.price)}</td>
        <td class="text-center font-mono">${p.stock}</td>
        <td class="text-center">${stockBadge(p)}</td>
        ${actions}
      </tr>`;
  }).join('');
}

/* ---------------------------------------------------------------- */
/* Manejo de imagen del producto (URL o archivo local)                */
/* ---------------------------------------------------------------- */
function setProductImagePreview(src) {
  const preview = document.getElementById('productImagePreview');
  currentProductImageData = src || '';
  if (src) {
    preview.innerHTML = `<img src="${src}" alt="Vista previa" onerror="this.parentElement.innerHTML='<i class=&quot;bi bi-exclamation-triangle text-danger&quot;></i>'">`;
  } else {
    preview.innerHTML = `<i class="bi bi-image text-muted fs-3"></i>`;
  }
}

function resizeImageToDataUrl(file, maxSize, callback) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      if (width > height && width > maxSize) {
        height = Math.round(height * (maxSize / width));
        width = maxSize;
      } else if (height > maxSize) {
        width = Math.round(width * (maxSize / height));
        height = maxSize;
      }
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', 0.75));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function handleProductImageFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    alert('Selecciona un archivo de imagen válido.');
    return;
  }
  resizeImageToDataUrl(file, 400, (dataUrl) => {
    document.getElementById('productImageUrl').value = '';
    setProductImagePreview(dataUrl);
  });
}

function handleProductImageUrlInput(e) {
  setProductImagePreview(e.target.value.trim());
}

function clearProductImage() {
  document.getElementById('productImageUrl').value = '';
  document.getElementById('productImageFile').value = '';
  setProductImagePreview('');
}

/* ---------------------------------------------------------------- */
/* Modal Producto (crear / editar)                                   */
/* ---------------------------------------------------------------- */
function openProductModal(id) {
  const form = document.getElementById('productForm');
  form.reset();
  populateCategorySelects();
  setProductImagePreview('');

  const stockInput = document.getElementById('productStock');
  const stockLabel = document.getElementById('productStockLabel');
  const stockHint = document.getElementById('productStockHint');

  if (id) {
    const p = ProductsRepo.byId(id);
    document.getElementById('productModalTitle').textContent = 'Editar producto';
    document.getElementById('productId').value = p.id;
    document.getElementById('productOriginalStock').value = p.stock;
    document.getElementById('productSku').value = p.sku;
    document.getElementById('productBrand').value = p.brand;
    document.getElementById('productName').value = p.name;
    document.getElementById('productCategory').value = p.categoryId;
    document.getElementById('productPrice').value = p.price;
    document.getElementById('productMinStock').value = p.minStock;
    document.getElementById('productDescription').value = p.description;
    document.getElementById('productImageUrl').value = p.image || '';
    setProductImagePreview(p.image || '');
    stockInput.value = p.stock;
    stockLabel.textContent = 'Stock actual';
    stockHint.classList.remove('d-none');
  } else {
    document.getElementById('productModalTitle').textContent = 'Nuevo producto';
    document.getElementById('productId').value = '';
    document.getElementById('productOriginalStock').value = 0;
    stockInput.value = 0;
    stockLabel.textContent = 'Stock inicial';
    stockHint.classList.add('d-none');
  }
  productModal.show();
}

function handleProductSubmit(e) {
  e.preventDefault();
  const session = SessionRepo.get();
  const id = document.getElementById('productId').value;
  const data = {
    sku: document.getElementById('productSku').value,
    brand: document.getElementById('productBrand').value,
    name: document.getElementById('productName').value,
    categoryId: document.getElementById('productCategory').value,
    price: document.getElementById('productPrice').value,
    minStock: document.getElementById('productMinStock').value,
    description: document.getElementById('productDescription').value,
    image: currentProductImageData || document.getElementById('productImageUrl').value
  };

  const newStockValue = Number(document.getElementById('productStock').value) || 0;

  if (id) {
    ProductsRepo.update(id, data);

    const originalStock = Number(document.getElementById('productOriginalStock').value);
    if (newStockValue !== originalStock) {
      MovementsRepo.createAdjustment({
        productId: id,
        newStock: newStockValue,
        user: session.username,
        reason: 'Ajuste manual desde edición de producto'
      });
    }
    showToast('Producto actualizado correctamente.');
  } else {
    data.stock = newStockValue;
    ProductsRepo.create(data);
    showToast('Producto creado correctamente.');
  }

  productModal.hide();
  refreshAllViews();
}

function confirmDeleteProduct(id) {
  const p = ProductsRepo.byId(id);
  if (!p) return;
  if (confirm(`¿Eliminar el producto "${p.name}"? Esta acción no se puede deshacer.`)) {
    ProductsRepo.remove(id);
    showToast('Producto eliminado.');
    refreshAllViews();
  }
}

/* ---------------------------------------------------------------- */
/* Categorías                                                        */
/* ---------------------------------------------------------------- */
function renderCategoriesTable() {
  const categories = CategoriesRepo.all();
  const products = ProductsRepo.all();
  const tbody = document.getElementById('categoriesTbody');

  tbody.innerHTML = categories.map(c => {
    const count = products.filter(p => p.categoryId === c.id).length;
    return `
      <tr>
        <td class="fw-semibold">${c.name}</td>
        <td class="text-center font-mono">${count}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-rs me-1" onclick="openCategoryModal('${c.id}')"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteCategory('${c.id}')"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`;
  }).join('');
}

function openCategoryModal(id) {
  const form = document.getElementById('categoryForm');
  form.reset();
  if (id) {
    const c = CategoriesRepo.byId(id);
    document.getElementById('categoryModalTitle').textContent = 'Editar categoría';
    document.getElementById('categoryId').value = c.id;
    document.getElementById('categoryName').value = c.name;
  } else {
    document.getElementById('categoryModalTitle').textContent = 'Nueva categoría';
    document.getElementById('categoryId').value = '';
  }
  categoryModal.show();
}

function handleCategorySubmit(e) {
  e.preventDefault();
  const id = document.getElementById('categoryId').value;
  const name = document.getElementById('categoryName').value;

  if (id) {
    CategoriesRepo.update(id, name);
    showToast('Categoría actualizada.');
  } else {
    CategoriesRepo.create(name);
    showToast('Categoría creada.');
  }
  categoryModal.hide();
  refreshAllViews();
}

function confirmDeleteCategory(id) {
  const result = CategoriesRepo.remove(id);
  if (!result.ok) {
    alert(result.reason);
    return;
  }
  showToast('Categoría eliminada.');
  refreshAllViews();
}

/* ---------------------------------------------------------------- */
/* Init                                                               */
/* ---------------------------------------------------------------- */
function initProductsModule() {
  productModal = new bootstrap.Modal(document.getElementById('productModal'));
  categoryModal = new bootstrap.Modal(document.getElementById('categoryModal'));

  document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
  document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
  document.getElementById('btnNewProduct')?.addEventListener('click', () => openProductModal(null));
  document.getElementById('btnNewCategory')?.addEventListener('click', () => openCategoryModal(null));
  document.getElementById('productImageFile').addEventListener('change', handleProductImageFile);
  document.getElementById('productImageUrl').addEventListener('input', handleProductImageUrlInput);
  document.getElementById('btnClearImage').addEventListener('click', clearProductImage);

  ['searchProduct', 'filterCategory', 'filterStock'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderProductsTable);
    document.getElementById(id).addEventListener('change', renderProductsTable);
  });

  populateCategorySelects();
  renderProductsTable();
  renderCategoriesTable();
}
