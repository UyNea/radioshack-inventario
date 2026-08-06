/**
 * RadioShack Inventario - Capa de datos (localStorage)
 * Todo el acceso a localStorage pasa por este archivo.
 */

const DB_KEYS = {
  USERS: 'rs_users',
  CATEGORIES: 'rs_categories',
  PRODUCTS: 'rs_products',
  MOVEMENTS: 'rs_movements',
  SESSION: 'rs_session',
  SEEDED: 'rs_seeded_v1'
};

const DB = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Error leyendo', key, e);
      return fallback;
    }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }
};

/* ---------------------------------------------------------------- */
/* SEED: datos iniciales de la tienda RadioShack                     */
/* ---------------------------------------------------------------- */
function seedDatabase() {
  if (DB.read(DB_KEYS.SEEDED, false)) return;

  const users = [
    { id: 'u_admin', username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador General' },
    { id: 'u_empleado', username: 'empleado', password: 'empleado123', role: 'empleado', name: 'Empleado de Mostrador' }
  ];

  const categories = [
    { id: 'c_audio', name: 'Audio' },
    { id: 'c_video', name: 'Video' },
    { id: 'c_camaras', name: 'Cámaras Fotográficas' },
    { id: 'c_comp_moderna', name: 'Computación Moderna' },
    { id: 'c_comp_vintage', name: 'Computación Vintage (80s)' },
    { id: 'c_almacenamiento', name: 'Almacenamiento y Cintas' }
  ];

  const products = [
    { id: DB.uid('p'), sku: 'AUD-SNY-001', name: 'Parlante Bluetooth Sony XB13', brand: 'Sony', categoryId: 'c_audio', price: 149900, stock: 18, minStock: 5, description: 'Parlante portátil resistente al agua.', image: '' },
    { id: DB.uid('p'), sku: 'AUD-JBL-002', name: 'Audífonos JBL Tune 510BT', brand: 'JBL', categoryId: 'c_audio', price: 189900, stock: 4, minStock: 6, description: 'Audífonos inalámbricos sobre oreja.', image: '' },
    { id: DB.uid('p'), sku: 'VID-PIO-003', name: 'Receptor de Audio Pioneer VSX', brand: 'Pionner', categoryId: 'c_video', price: 890000, stock: 3, minStock: 2, description: 'Receptor AV multicanal.', image: '' },
    { id: DB.uid('p'), sku: 'CAM-KOD-004', name: 'Cámara Instantánea Kodak Mini Shot', brand: 'KODAK', categoryId: 'c_camaras', price: 259900, stock: 12, minStock: 4, description: 'Cámara e impresora instantánea 2 en 1.', image: '' },
    { id: DB.uid('p'), sku: 'CAM-POL-005', name: 'Polaroid Now Gen 2', brand: 'Polaroid', categoryId: 'c_camaras', price: 549900, stock: 7, minStock: 3, description: 'Cámara instantánea autofocus, edición retro.', image: '' },
    { id: DB.uid('p'), sku: 'CAM-PEN-006', name: 'Cámara Análoga Pentax K1000', brand: 'Pentax', categoryId: 'c_camaras', price: 720000, stock: 2, minStock: 2, description: 'Ícono de la fotografía análoga de los 80s.', image: '' },
    { id: DB.uid('p'), sku: 'CPM-HP-007', name: 'Laptop HP Pavilion 15"', brand: 'HP', categoryId: 'c_comp_moderna', price: 2450000, stock: 9, minStock: 3, description: 'Laptop moderna para oficina y estudio.', image: '' },
    { id: DB.uid('p'), sku: 'CPM-ASU-008', name: 'Monitor ASUS TUF 24" 165Hz', brand: 'ASUS', categoryId: 'c_comp_moderna', price: 890000, stock: 6, minStock: 3, description: 'Monitor gamer de alta tasa de refresco.', image: '' },
    { id: DB.uid('p'), sku: 'CPV-IBM-009', name: 'IBM PC 5150 (Restaurada)', brand: 'IBM', categoryId: 'c_comp_vintage', price: 3200000, stock: 1, minStock: 1, description: 'Pieza de colección totalmente funcional.', image: '' },
    { id: DB.uid('p'), sku: 'CPV-CPQ-010', name: 'Compaq Portable 1983', brand: 'Compac', categoryId: 'c_comp_vintage', price: 2100000, stock: 2, minStock: 1, description: 'Uno de los primeros "portátiles" del mercado.', image: '' },
    { id: DB.uid('p'), sku: 'ALM-TDK-011', name: 'Cinta Cassette TDK D90 (x3)', brand: 'TDK', categoryId: 'c_almacenamiento', price: 39900, stock: 25, minStock: 10, description: 'Pack de 3 cassettes vírgenes.', image: '' },
    { id: DB.uid('p'), sku: 'ALM-MAX-012', name: 'Disquete Maxell 3.5" HD (x10)', brand: 'Maxel', categoryId: 'c_almacenamiento', price: 45900, stock: 3, minStock: 8, description: 'Caja de 10 disquetes de alta densidad.', image: '' },
    { id: DB.uid('p'), sku: 'AUD-PAN-013', name: 'Radio Grabadora Panasonic RX', brand: 'Panasonic', categoryId: 'c_audio', price: 310000, stock: 5, minStock: 3, description: 'Radio AM/FM con reproductor de cassette.', image: '' }
  ];

  const now = Date.now();
  const movements = products.slice(0, 6).map((p, i) => ({
    id: DB.uid('m'),
    productId: p.id,
    productName: p.name,
    type: 'entrada',
    quantity: p.stock,
    date: new Date(now - (6 - i) * 86400000).toISOString(),
    user: 'admin',
    reason: 'Carga inicial de inventario'
  }));

  DB.write(DB_KEYS.USERS, users);
  DB.write(DB_KEYS.CATEGORIES, categories);
  DB.write(DB_KEYS.PRODUCTS, products);
  DB.write(DB_KEYS.MOVEMENTS, movements);
  DB.write(DB_KEYS.SEEDED, true);
}

/* ---------------------------------------------------------------- */
/* USERS                                                             */
/* ---------------------------------------------------------------- */
const UsersRepo = {
  all() { return DB.read(DB_KEYS.USERS, []); },
  byId(id) { return this.all().find(u => u.id === id) || null; },
  findByCredentials(username, password) {
    return this.all().find(u => u.username === username && u.password === password) || null;
  },
  existsUsername(username, excludeId) {
    return this.all().some(u => u.username.toLowerCase() === username.trim().toLowerCase() && u.id !== excludeId);
  },
  create(data) {
    if (this.existsUsername(data.username)) {
      return { ok: false, reason: 'Ese nombre de usuario ya está en uso.' };
    }
    const list = this.all();
    const user = {
      id: DB.uid('u'),
      username: data.username.trim(),
      password: data.password,
      role: data.role,
      name: data.name.trim()
    };
    list.push(user);
    DB.write(DB_KEYS.USERS, list);
    return { ok: true, user };
  },
  update(id, data) {
    if (this.existsUsername(data.username, id)) {
      return { ok: false, reason: 'Ese nombre de usuario ya está en uso.' };
    }
    const list = this.all();
    const idx = list.findIndex(u => u.id === id);
    if (idx === -1) return { ok: false, reason: 'Usuario no encontrado.' };

    const currentAdmins = list.filter(u => u.role === 'admin');
    if (list[idx].role === 'admin' && data.role !== 'admin' && currentAdmins.length <= 1) {
      return { ok: false, reason: 'Debe existir al menos un administrador activo.' };
    }

    list[idx] = {
      ...list[idx],
      username: data.username.trim(),
      name: data.name.trim(),
      role: data.role,
      ...(data.password ? { password: data.password } : {})
    };
    DB.write(DB_KEYS.USERS, list);
    return { ok: true };
  },
  remove(id, currentSessionId) {
    if (id === currentSessionId) {
      return { ok: false, reason: 'No puedes eliminar tu propio usuario mientras tienes la sesión activa.' };
    }
    const list = this.all();
    const target = list.find(u => u.id === id);
    if (!target) return { ok: false, reason: 'Usuario no encontrado.' };

    const admins = list.filter(u => u.role === 'admin');
    if (target.role === 'admin' && admins.length <= 1) {
      return { ok: false, reason: 'Debe existir al menos un administrador en el sistema.' };
    }
    DB.write(DB_KEYS.USERS, list.filter(u => u.id !== id));
    return { ok: true };
  }
};

/* ---------------------------------------------------------------- */
/* CATEGORIES                                                        */
/* ---------------------------------------------------------------- */
const CategoriesRepo = {
  all() { return DB.read(DB_KEYS.CATEGORIES, []); },
  create(name) {
    const list = this.all();
    const cat = { id: DB.uid('c'), name: name.trim() };
    list.push(cat);
    DB.write(DB_KEYS.CATEGORIES, list);
    return cat;
  },
  update(id, name) {
    const list = this.all();
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) return false;
    list[idx].name = name.trim();
    DB.write(DB_KEYS.CATEGORIES, list);
    return true;
  },
  remove(id) {
    const inUse = ProductsRepo.all().some(p => p.categoryId === id);
    if (inUse) return { ok: false, reason: 'Hay productos asociados a esta categoría.' };
    const list = this.all().filter(c => c.id !== id);
    DB.write(DB_KEYS.CATEGORIES, list);
    return { ok: true };
  },
  byId(id) { return this.all().find(c => c.id === id) || null; }
};

/* ---------------------------------------------------------------- */
/* PRODUCTS                                                          */
/* ---------------------------------------------------------------- */
const ProductsRepo = {
  all() { return DB.read(DB_KEYS.PRODUCTS, []); },
  byId(id) { return this.all().find(p => p.id === id) || null; },
  create(data) {
    const list = this.all();
    const product = {
      id: DB.uid('p'),
      sku: data.sku.trim(),
      name: data.name.trim(),
      brand: data.brand.trim(),
      categoryId: data.categoryId,
      price: Number(data.price) || 0,
      stock: Number(data.stock) || 0,
      minStock: Number(data.minStock) || 0,
      description: (data.description || '').trim(),
      image: (data.image || '').trim(),
      createdAt: new Date().toISOString()
    };
    list.push(product);
    DB.write(DB_KEYS.PRODUCTS, list);
    return product;
  },
  update(id, data) {
    const list = this.all();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return false;
    list[idx] = {
      ...list[idx],
      sku: data.sku.trim(),
      name: data.name.trim(),
      brand: data.brand.trim(),
      categoryId: data.categoryId,
      price: Number(data.price) || 0,
      minStock: Number(data.minStock) || 0,
      description: (data.description || '').trim(),
      image: (data.image || '').trim()
    };
    DB.write(DB_KEYS.PRODUCTS, list);
    return true;
  },
  remove(id) {
    const list = this.all().filter(p => p.id !== id);
    DB.write(DB_KEYS.PRODUCTS, list);
  },
  adjustStock(id, delta) {
    const list = this.all();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return false;
    list[idx].stock = Math.max(0, list[idx].stock + delta);
    DB.write(DB_KEYS.PRODUCTS, list);
    return list[idx];
  },
  setStock(id, newStock) {
    const list = this.all();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return false;
    list[idx].stock = Math.max(0, Number(newStock) || 0);
    DB.write(DB_KEYS.PRODUCTS, list);
    return list[idx];
  }
};

/* ---------------------------------------------------------------- */
/* MOVEMENTS                                                         */
/* ---------------------------------------------------------------- */
const MovementsRepo = {
  all() { return DB.read(DB_KEYS.MOVEMENTS, []).sort((a, b) => new Date(b.date) - new Date(a.date)); },
  create({ productId, type, quantity, user, reason }) {
    const product = ProductsRepo.byId(productId);
    if (!product) return { ok: false, reason: 'Producto no encontrado.' };

    const qty = Number(quantity);
    if (!qty || qty <= 0) return { ok: false, reason: 'La cantidad debe ser mayor a 0.' };

    if (type === 'salida' && product.stock < qty) {
      return { ok: false, reason: `Stock insuficiente. Disponible: ${product.stock} unidades.` };
    }

    const delta = type === 'entrada' ? qty : -qty;
    ProductsRepo.adjustStock(productId, delta);

    const list = DB.read(DB_KEYS.MOVEMENTS, []);
    const movement = {
      id: DB.uid('m'),
      productId,
      productName: product.name,
      type,
      quantity: qty,
      date: new Date().toISOString(),
      user,
      reason: (reason || '').trim() || (type === 'entrada' ? 'Compra de mercancía' : 'Venta')
    };
    list.push(movement);
    DB.write(DB_KEYS.MOVEMENTS, list);
    return { ok: true, movement };
  },
  /**
   * Ajuste manual de stock realizado por un administrador desde el
   * formulario de edición de producto (no es una compra ni una venta).
   * Queda registrado en el historial como tipo "ajuste" para mantener
   * la trazabilidad completa del inventario.
   */
  createAdjustment({ productId, newStock, user, reason }) {
    const product = ProductsRepo.byId(productId);
    if (!product) return { ok: false, reason: 'Producto no encontrado.' };

    const target = Math.max(0, Number(newStock));
    if (Number.isNaN(target)) return { ok: false, reason: 'El stock ingresado no es válido.' };

    const delta = target - product.stock;
    if (delta === 0) return { ok: true, movement: null };

    ProductsRepo.setStock(productId, target);

    const list = DB.read(DB_KEYS.MOVEMENTS, []);
    const movement = {
      id: DB.uid('m'),
      productId,
      productName: product.name,
      type: 'ajuste',
      quantity: delta,
      date: new Date().toISOString(),
      user,
      reason: (reason || '').trim() || 'Ajuste manual de stock'
    };
    list.push(movement);
    DB.write(DB_KEYS.MOVEMENTS, list);
    return { ok: true, movement };
  }
};

/* ---------------------------------------------------------------- */
/* SESSION                                                           */
/* ---------------------------------------------------------------- */
const SessionRepo = {
  get() { return DB.read(DB_KEYS.SESSION, null); },
  set(user) {
    DB.write(DB_KEYS.SESSION, { id: user.id, username: user.username, role: user.role, name: user.name });
  },
  clear() { localStorage.removeItem(DB_KEYS.SESSION); }
};

seedDatabase();