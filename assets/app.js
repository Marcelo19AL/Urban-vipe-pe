// URBAN VIBE PE v2 - Catálogo, Carrito, Checkout Yape + WhatsApp, Panel Admin y Sincronización Supabase + Respaldo Local

const STORAGE_KEYS = {
  PRODUCTS: 'uv_pe_products_v2',
  ORDERS: 'uv_pe_orders_v2',
  SETTINGS: 'uv_pe_settings_v2',
  ADMIN_AUTH: 'uv_pe_admin_auth_v2'
};

const PRESET_SUPABASE = {
  url: 'https://gpkexhqxtltlpgczkfmn.supabase.co',
  anonKey: 'sb_publishable_Gll3kvtFHHy1jeG8zU7q1g_Y23fbtfX'
};

const CATEGORIES = [
  'Polos & Tops',
  'Casacas & Poleras',
  'Pantalones & Jeans',
  'Vestidos & Conjuntos',
  'Accesorios'
];

const DEFAULT_SETTINGS = {
  whatsappNumber: '51993942130',
  yapePhone: '993942130',
  yapeHolder: 'URBAN VIBE PE • PEDIDOS',
  customQrDataUrl: '',
  supabaseUrl: PRESET_SUPABASE.url,
  supabaseKey: PRESET_SUPABASE.anonKey
};

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Polo Oversize Heavy Cotton Negro',
    category: 'Polos & Tops',
    price: 49.00,
    offerPrice: 39.00,
    stock: 18,
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
    description: 'Algodón jersey 240g de caída estructurada con cuello rib reforzado.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-2',
    name: 'Top Rib Crop Arena',
    category: 'Polos & Tops',
    price: 42.00,
    offerPrice: null,
    stock: 14,
    sizes: ['S', 'M', 'L'],
    featured: false,
    description: 'Ajuste cómodo y elástico ideal para combinar con jeans o cargos.',
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-3',
    name: 'Casaca Rompevientos Urbana Oliva',
    category: 'Casacas & Poleras',
    price: 129.00,
    offerPrice: 109.00,
    stock: 9,
    sizes: ['M', 'L', 'XL'],
    featured: true,
    description: 'Tela ligera repelente al viento con bolsillos laterales con cierre.',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-4',
    name: 'Polera Hoodie Boxy Gris Carbón',
    category: 'Casacas & Poleras',
    price: 98.00,
    offerPrice: null,
    stock: 12,
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
    description: 'Felpa perchada suave con capucha doble y corte boxy moderno.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-5',
    name: 'Pantalón Cargo Streetwear Khaki',
    category: 'Pantalones & Jeans',
    price: 115.00,
    offerPrice: 95.00,
    stock: 11,
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
    description: 'Bolsillos utilitarios laterales y ajuste regulable en basta.',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-6',
    name: 'Jean Relaxed Fit Azul Lavado',
    category: 'Pantalones & Jeans',
    price: 108.00,
    offerPrice: null,
    stock: 15,
    sizes: ['S', 'M', 'L'],
    featured: false,
    description: 'Denim rígido de lavado clásico con costuras contrastantes.',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-7',
    name: 'Conjunto Loungewear Chocolate',
    category: 'Vestidos & Conjuntos',
    price: 135.00,
    offerPrice: 118.00,
    stock: 7,
    sizes: ['S', 'M', 'L'],
    featured: true,
    description: 'Set de dos piezas en punto suave para un look monocromático.',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'prod-8',
    name: 'Gorra Dad Cap Bordada Negra',
    category: 'Accesorios',
    price: 35.00,
    offerPrice: null,
    stock: 25,
    sizes: ['Única'],
    featured: false,
    description: 'Visera curva y hebilla metálica ajustable.',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80'
  }
];

let state = {
  products: loadJSON(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS),
  orders: loadJSON(STORAGE_KEYS.ORDERS, []),
  settings: { ...DEFAULT_SETTINGS, ...loadJSON(STORAGE_KEYS.SETTINGS, {}) },
  cart: [],
  selectedCategory: 'all',
  selectedSizes: {},
  lastOrderData: null,
  lastReceiptDataUrl: '',
  logoClicks: 0,
  cloudConnected: false
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Error guardando en localStorage:', err);
  }
}

function formatSoles(amount) {
  return `S/ ${Number(amount || 0).toFixed(2)}`;
}

function getEffectivePrice(product) {
  return product.offerPrice && Number(product.offerPrice) > 0 && Number(product.offerPrice) < Number(product.price)
    ? Number(product.offerPrice)
    : Number(product.price);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  let toast = document.getElementById('toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.className = 'fixed bottom-20 md:bottom-6 right-4 z-[60] bg-stone-900 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl transition-all duration-200 opacity-0 translate-y-4 pointer-events-none';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
  toast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
    toast.classList.remove('opacity-100', 'translate-y-0');
  }, 2600);
}

// ==================== SUPABASE ====================
function hasSupabaseConfig() {
  const url = (state.settings.supabaseUrl || '').trim();
  const key = (state.settings.supabaseKey || '').trim();
  return Boolean(url && key);
}

function getSupabaseHeaders(extra = {}) {
  const key = (state.settings.supabaseKey || '').trim();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra
  };
}

function updateCloudStatusUI(connected, labelText = '') {
  state.cloudConnected = connected;
  const badge = document.getElementById('cloud-status-badge');
  const panelText = document.getElementById('supabase-panel-status');
  if (badge) {
    badge.textContent = labelText || (connected ? 'Nube Activa' : 'Modo Local');
  }
  if (panelText) {
    panelText.textContent = connected ? 'Conectado a Supabase' : 'Modo Local (sin nube)';
  }
}

async function fetchFromSupabase() {
  if (!hasSupabaseConfig()) {
    updateCloudStatusUI(false);
    return;
  }
  const baseUrl = state.settings.supabaseUrl.trim().replace(/\/$/, '');
  try {
    const prodRes = await fetch(`${baseUrl}/rest/v1/products?select=*`, {
      headers: getSupabaseHeaders()
    });
    if (!prodRes.ok) throw new Error('Error leyendo products');
    const cloudProducts = await prodRes.json();

    if (Array.isArray(cloudProducts) && cloudProducts.length > 0) {
      state.products = cloudProducts.map((p) => ({
        ...p,
        price: Number(p.price),
        offerPrice: p.offerPrice !== null && p.offerPrice !== undefined ? Number(p.offerPrice) : null,
        stock: Number(p.stock),
        sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M', 'L']
      }));
      saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
    }

    const ordRes = await fetch(`${baseUrl}/rest/v1/orders?select=*&order=createdAt.desc`, {
      headers: getSupabaseHeaders()
    });
    if (ordRes.ok) {
      const cloudOrders = await ordRes.json();
      if (Array.isArray(cloudOrders) && cloudOrders.length > 0) {
        state.orders = cloudOrders;
        saveJSON(STORAGE_KEYS.ORDERS, state.orders);
      }
    }

    updateCloudStatusUI(true);
    renderCategoryTabs();
    applyFilters();
    renderAdminPanel();
  } catch (err) {
    console.warn('Usando respaldo local:', err);
    updateCloudStatusUI(false, 'Respaldo Local');
  }
}

async function upsertProductInSupabase(product) {
  if (!hasSupabaseConfig()) return;
  const baseUrl = state.settings.supabaseUrl.trim().replace(/\/$/, '');
  try {
    await fetch(`${baseUrl}/rest/v1/products`, {
      method: 'POST',
      headers: getSupabaseHeaders({ Prefer: 'resolution=merge-duplicates' }),
      body: JSON.stringify(product)
    });
    updateCloudStatusUI(true);
  } catch (err) {
    console.warn('Error sincronizando producto:', err);
  }
}

async function deleteProductInSupabase(productId) {
  if (!hasSupabaseConfig()) return;
  const baseUrl = state.settings.supabaseUrl.trim().replace(/\/$/, '');
  try {
    await fetch(`${baseUrl}/rest/v1/products?id=eq.${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      headers: getSupabaseHeaders()
    });
  } catch (err) {
    console.warn('Error eliminando producto:', err);
  }
}

async function upsertOrderInSupabase(order) {
  if (!hasSupabaseConfig()) return;
  const baseUrl = state.settings.supabaseUrl.trim().replace(/\/$/, '');
  try {
    await fetch(`${baseUrl}/rest/v1/orders`, {
      method: 'POST',
      headers: getSupabaseHeaders({ Prefer: 'resolution=merge-duplicates' }),
      body: JSON.stringify(order)
    });
    updateCloudStatusUI(true);
  } catch (err) {
    console.warn('Error sincronizando pedido:', err);
  }
}

async function syncLocalToSupabase() {
  if (!hasSupabaseConfig()) {
    showToast('Falta configurar URL o Anon Key de Supabase.');
    return;
  }
  const baseUrl = state.settings.supabaseUrl.trim().replace(/\/$/, '');
  try {
    const res = await fetch(`${baseUrl}/rest/v1/products`, {
      method: 'POST',
      headers: getSupabaseHeaders({ Prefer: 'resolution=merge-duplicates' }),
      body: JSON.stringify(state.products)
    });
    if (!res.ok) throw new Error('Error subiendo catálogo');
    if (state.orders.length > 0) {
      await fetch(`${baseUrl}/rest/v1/orders`, {
        method: 'POST',
        headers: getSupabaseHeaders({ Prefer: 'resolution=merge-duplicates' }),
        body: JSON.stringify(state.orders)
      });
    }
    updateCloudStatusUI(true);
    showToast('Catálogo sincronizado con Supabase.');
  } catch {
    showToast('No se pudo subir. Revisa URL, clave y RLS.');
  }
}

function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ==================== CATÁLOGO Y FILTROS ====================
function getFilteredProducts() {
  const query = (document.getElementById('filter-search')?.value || '').trim().toLowerCase();
  const sizeFilter = document.getElementById('filter-size')?.value || 'all';
  const priceFilter = document.getElementById('filter-price')?.value || 'all';
  const sortFilter = document.getElementById('filter-sort')?.value || 'featured';

  const list = state.products.filter((p) => {
    if (state.selectedCategory !== 'all' && p.category !== state.selectedCategory) return false;
    if (query) {
      const hay = `${p.name} ${p.category} ${p.description || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (sizeFilter !== 'all') {
      const hasSize = Array.isArray(p.sizes) && p.sizes.includes(sizeFilter);
      if (!hasSize || Number(p.stock) <= 0) return false;
    }
    if (priceFilter !== 'all') {
      const price = getEffectivePrice(p);
      const [minStr, maxStr] = priceFilter.split('-');
      if (price < Number(minStr) || price > Number(maxStr)) return false;
    }
    if (sortFilter === 'offers') {
      const isOffer = p.offerPrice && Number(p.offerPrice) < Number(p.price);
      if (!isOffer) return false;
    }
    return true;
  });

  if (sortFilter === 'price-asc') {
    list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  } else if (sortFilter === 'price-desc') {
    list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  } else if (sortFilter === 'featured') {
    list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return list;
}

function renderCategoryTabs() {
  const container = document.getElementById('category-tabs');
  if (!container) return;

  const tabs = [{ label: 'Todos', value: 'all', count: state.products.length }].concat(
    CATEGORIES.map((cat) => ({
      label: cat,
      value: cat,
      count: state.products.filter((p) => p.category === cat).length
    }))
  );

  container.innerHTML = tabs
    .map((t) => {
      const active = state.selectedCategory === t.value;
      return `
        <button
          type="button"
          onclick="selectCategory('${t.value.replace(/'/g, "\\'")}')"
          class="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
            active
              ? 'bg-stone-900 text-white shadow-xs'
              : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-400'
          }"
        >
          <span>${escapeHTML(t.label)}</span>
          <span class="px-1.5 py-0.5 rounded-full text-[10px] ${
            active ? 'bg-amber-400 text-stone-950 font-black' : 'bg-stone-100 text-stone-600'
          }">${t.count}</span>
        </button>
      `;
    })
    .join('');
}

function selectCategory(category) {
  state.selectedCategory = category;
  renderCategoryTabs();
  applyFilters();
}

function applyFilters() {
  renderActiveFilterChips();
  const filtered = getFilteredProducts();
  const counterEl = document.getElementById('catalog-results-counter');
  if (counterEl) {
    counterEl.textContent = `Mostrando ${filtered.length} ${filtered.length === 1 ? 'prenda' : 'prendas'}`;
  }

  const container = document.getElementById('catalog-container');
  if (!container) return;

  if (!filtered.length) {
    container.innerHTML = `
      <div class="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
        <p class="text-base font-extrabold text-stone-900">No encontramos prendas con esos filtros</p>
        <p class="text-xs text-stone-500">Prueba cambiando la talla, el rango de precio o limpia los filtros activos.</p>
        <button type="button" onclick="resetAllFilters()" class="bg-stone-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl">
          Restablecer Catálogo
        </button>
      </div>
    `;
    return;
  }

  const isGrouped =
    state.selectedCategory === 'all' &&
    !(document.getElementById('filter-search')?.value || '').trim() &&
    (document.getElementById('filter-size')?.value || 'all') === 'all' &&
    (document.getElementById('filter-price')?.value || 'all') === 'all' &&
    (document.getElementById('filter-sort')?.value || 'featured') === 'featured';

  if (isGrouped) {
    container.innerHTML = CATEGORIES.map((cat) => {
      const items = filtered.filter((p) => p.category === cat);
      if (!items.length) return '';
      return `
        <section class="space-y-4">
          <div class="flex items-center justify-between border-b border-stone-200 pb-2">
            <h3 class="text-lg sm:text-xl font-black tracking-tight text-stone-900">${escapeHTML(cat)}</h3>
            <button type="button" onclick="selectCategory('${cat.replace(/'/g, "\\'")}')" class="text-xs font-bold text-amber-700 hover:underline">
              Ver categoría (${items.length}) →
            </button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            ${items.map(renderProductCard).join('')}
          </div>
        </section>
      `;
    }).join('');
  } else {
    container.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        ${filtered.map(renderProductCard).join('')}
      </div>
    `;
  }
}

function renderProductCard(product) {
  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['M'];
  const currentSize = state.selectedSizes[product.id] || sizes[0];
  state.selectedSizes[product.id] = currentSize;

  const effective = getEffectivePrice(product);
  const hasOffer = effective < Number(product.price);
  const outOfStock = Number(product.stock) <= 0;

  return `
    <article class="bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition">
      <div>
        <div class="relative aspect-4/5 bg-stone-100 overflow-hidden">
          <img src="${escapeAttr(product.image)}" alt="${escapeAttr(product.name)}" loading="lazy" class="w-full h-full object-cover" />
          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
            ${hasOffer ? `<span class="bg-rose-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full">Oferta</span>` : ''}
            ${outOfStock ? `<span class="bg-stone-900 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full">Agotado</span>` : ''}
          </div>
        </div>

        <div class="p-4 space-y-2">
          <p class="text-[11px] font-bold uppercase tracking-wider text-stone-400">${escapeHTML(product.category)}</p>
          <h4 class="font-extrabold text-sm text-stone-900 leading-snug">${escapeHTML(product.name)}</h4>
          <p class="text-xs text-stone-500 line-clamp-2">${escapeHTML(product.description || '')}</p>

          <div class="flex items-baseline gap-2 pt-1">
            <span class="text-base font-black text-stone-950">${formatSoles(effective)}</span>
            ${hasOffer ? `<span class="text-xs text-stone-400 line-through">${formatSoles(product.price)}</span>` : ''}
          </div>

          <div class="pt-2">
            <span class="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">Talla:</span>
            <div class="flex flex-wrap gap-1.5">
              ${sizes.map((sz) => {
                const isSel = currentSize === sz;
                return `
                  <button
                    type="button"
                    onclick="pickCardSize('${product.id}', '${sz.replace(/'/g, "\\'")}')"
                    class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                      isSel ? 'bg-stone-900 text-white border-stone-900' : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                    }"
                  >
                    ${escapeHTML(sz)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="px-4 pb-4 pt-1">
        <button
          type="button"
          ${outOfStock ? 'disabled' : ''}
          onclick="addToCart('${product.id}')"
          class="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold transition ${
            outOfStock ? 'bg-stone-200 text-stone-400 cursor-not-allowed' : 'bg-stone-900 hover:bg-stone-800 text-white'
          }"
        >
          ${outOfStock ? 'Sin stock' : 'Agregar al carrito'}
        </button>
      </div>
    </article>
  `;
}

function pickCardSize(productId, size) {
  state.selectedSizes[productId] = size;
  applyFilters();
}

function renderActiveFilterChips() {
  const bar = document.getElementById('active-filters-bar');
  const chipsContainer = document.getElementById('active-filter-chips');
  if (!bar || !chipsContainer) return;

  const chips = [];
  if (state.selectedCategory !== 'all') {
    chips.push({ label: `Categoría: ${state.selectedCategory}`, clear: () => selectCategory('all') });
  }
  const q = (document.getElementById('filter-search')?.value || '').trim();
  if (q) {
    chips.push({
      label: `Buscar: "${q}"`,
      clear: () => {
        const el = document.getElementById('filter-search');
        if (el) el.value = '';
        applyFilters();
      }
    });
  }
  const sz = document.getElementById('filter-size')?.value || 'all';
  if (sz !== 'all') {
    chips.push({
      label: `Talla: ${sz}`,
      clear: () => {
        const el = document.getElementById('filter-size');
        if (el) el.value = 'all';
        applyFilters();
      }
    });
  }
  const pr = document.getElementById('filter-price')?.value || 'all';
  if (pr !== 'all') {
    chips.push({
      label: `Precio: ${pr}`,
      clear: () => {
        const el = document.getElementById('filter-price');
        if (el) el.value = 'all';
        applyFilters();
      }
    });
  }
  const so = document.getElementById('filter-sort')?.value || 'featured';
  if (so !== 'featured') {
    chips.push({
      label: `Orden: ${so}`,
      clear: () => {
        const el = document.getElementById('filter-sort');
        if (el) el.value = 'featured';
        applyFilters();
      }
    });
  }

  if (!chips.length) {
    bar.classList.add('hidden');
    bar.classList.remove('flex');
    chipsContainer.innerHTML = '';
    return;
  }

  bar.classList.remove('hidden');
  bar.classList.add('flex');
  chipsContainer.innerHTML = chips
    .map(
      (c, idx) => `
      <button type="button" onclick="clearFilterChip(${idx})" class="inline-flex items-center gap-1.5 bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-bold px-3 py-1 rounded-full">
        <span>${escapeHTML(c.label)}</span>
        <span>×</span>
      </button>
    `
    )
    .join('');
  window.__clearChipHandlers = chips.map((c) => c.clear);
}

function clearFilterChip(idx) {
  if (window.__clearChipHandlers?.[idx]) window.__clearChipHandlers[idx]();
}

function resetAllFilters() {
  state.selectedCategory = 'all';
  ['filter-search', 'filter-size', 'filter-price', 'filter-sort'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = id === 'filter-search' ? '' : id === 'filter-sort' ? 'featured' : 'all';
  });
  renderCategoryTabs();
  applyFilters();
}

// ==================== CARRITO DE COMPRAS ====================
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['M'];
  const size = state.selectedSizes[productId] || sizes[0];
  const existing = state.cart.find((it) => it.productId === productId && it.size === size);
  const currentQty = existing ? existing.qty : 0;

  if (currentQty + 1 > Number(product.stock)) {
    showToast(`Solo quedan ${product.stock} unidades disponibles.`);
    return;
  }

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      category: product.category,
      size,
      price: getEffectivePrice(product),
      image: product.image,
      qty: 1
    });
  }

  renderCart();
  showToast(`Agregado: ${product.name} (${size})`);
}

function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;

  const product = state.products.find((p) => p.id === item.productId);
  const maxStock = product ? Number(product.stock) : 99;
  const nextQty = item.qty + delta;

  if (nextQty <= 0) {
    state.cart.splice(index, 1);
  } else if (nextQty > maxStock) {
    showToast(`Stock máximo disponible: ${maxStock}`);
    return;
  } else {
    item.qty = nextQty;
  }

  renderCart();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  renderCart();
}

function getCartSubtotal() {
  return state.cart.reduce((sum, it) => sum + Number(it.price) * Number(it.qty), 0);
}

function getShippingSelection() {
  const raw = document.getElementById('shipping-method')?.value || 'trujillo|8';
  const [zone, costStr] = raw.split('|');
  const cost = state.cart.length ? Number(costStr || 0) : 0;
  return { zone, cost };
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, it) => sum + Number(it.qty), 0);
  const subtotal = getCartSubtotal();
  const { cost: shipping } = getShippingSelection();
  const total = subtotal + shipping;

  const headerCount = document.getElementById('header-cart-count');
  const headerSub = document.getElementById('header-cart-subtotal');
  const mobileCount = document.getElementById('mobile-cart-count');
  const mobileSub = document.getElementById('mobile-cart-subtotal');
  const summaryEl = document.getElementById('cart-items-summary');
  const listEl = document.getElementById('cart-items-list');
  const subValEl = document.getElementById('cart-subtotal-val');
  const shipValEl = document.getElementById('cart-shipping-val');
  const totValEl = document.getElementById('cart-total-val');
  const payBtn = document.getElementById('proceed-to-yape-btn');

  if (headerCount) headerCount.textContent = String(totalCount);
  if (headerSub) headerSub.textContent = formatSoles(subtotal);
  if (mobileCount) mobileCount.textContent = String(totalCount);
  if (mobileSub) mobileSub.textContent = formatSoles(subtotal);
  if (summaryEl) summaryEl.textContent = `${totalCount} ${totalCount === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'}`;
  if (subValEl) subValEl.textContent = formatSoles(subtotal);
  if (shipValEl) shipValEl.textContent = formatSoles(shipping);
  if (totValEl) totValEl.textContent = formatSoles(total);
  if (payBtn) payBtn.disabled = state.cart.length === 0;

  if (!listEl) return;

  if (!state.cart.length) {
    listEl.innerHTML = `
      <div class="text-center py-12 space-y-2">
        <p class="text-sm font-bold text-stone-700">Tu carrito está vacío</p>
        <p class="text-xs text-stone-400">Agrega prendas desde el catálogo para armar tu pedido.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="flex gap-3 bg-stone-50 border border-stone-200 rounded-xl p-3 items-center">
        <img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.name)}" class="w-16 h-20 object-cover rounded-lg bg-stone-200 shrink-0" />
        <div class="flex-1 min-w-0">
          <h5 class="text-xs font-extrabold text-stone-900 truncate">${escapeHTML(item.name)}</h5>
          <p class="text-[11px] text-stone-500">Talla: <strong class="text-stone-800">${escapeHTML(item.size)}</strong> • ${formatSoles(item.price)} c/u</p>
          <p class="text-xs font-black text-stone-900 mt-1">${formatSoles(Number(item.price) * Number(item.qty))}</p>
          <div class="flex items-center gap-2 mt-2">
            <button type="button" onclick="updateCartQty(${idx}, -1)" class="w-6 h-6 rounded-md bg-white border border-stone-300 text-xs font-black">−</button>
            <span class="text-xs font-bold px-1">${item.qty}</span>
            <button type="button" onclick="updateCartQty(${idx}, 1)" class="w-6 h-6 rounded-md bg-white border border-stone-300 text-xs font-black">+</button>
            <button type="button" onclick="removeCartItem(${idx})" class="ml-auto text-[11px] font-bold text-rose-600 hover:underline">Quitar</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

function openCartDrawer() {
  renderCart();
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (backdrop) {
    backdrop.classList.remove('hidden');
    setTimeout(() => backdrop.classList.remove('opacity-0'), 10);
  }
  if (drawer) {
    drawer.classList.remove('translate-x-full');
    drawer.classList.add('translate-x-0');
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (drawer) {
    drawer.classList.add('translate-x-full');
    drawer.classList.remove('translate-x-0');
  }
  if (backdrop) {
    backdrop.classList.add('opacity-0');
    setTimeout(() => backdrop.classList.add('hidden'), 200);
  }
}

// ==================== CHECKOUT YAPE + WHATSAPP ====================
function openCheckoutModal() {
  if (!state.cart.length) {
    showToast('Tu carrito está vacío.');
    return;
  }

  const subtotal = getCartSubtotal();
  const { cost: shipping } = getShippingSelection();
  const total = subtotal + shipping;

  const qrImg = document.getElementById('yape-qr-img');
  const holderEl = document.getElementById('yape-holder-display');
  const phoneEl = document.getElementById('yape-phone-display');
  const totalEl = document.getElementById('checkout-total-amount');

  const phone = state.settings.yapePhone || '993942130';
  const holder = state.settings.yapeHolder || 'URBAN VIBE PE • PEDIDOS';

  if (holderEl) holderEl.textContent = holder;
  if (phoneEl) phoneEl.textContent = phone;
  if (totalEl) totalEl.textContent = formatSoles(total);

  if (qrImg) {
    if (state.settings.customQrDataUrl) {
      qrImg.src = state.settings.customQrDataUrl;
    } else {
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(`YAPE|${phone}|${holder}|${total.toFixed(2)}`)}`;
    }
  }

  closeCartDrawer();
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.add('hidden');
}

function copyYapeNumber() {
  const phone = (state.settings.yapePhone || '993942130').replace(/\D/g, '');
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(phone).then(() => showToast(`Número Yape ${phone} copiado.`));
  } else {
    showToast(`Número Yape: ${phone}`);
  }
}

async function handleReceiptPreview(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file, 720, 0.72);
    state.lastReceiptDataUrl = compressed;
    const box = document.getElementById('receipt-preview-box');
    const img = document.getElementById('receipt-preview-img');
    if (img) img.src = compressed;
    if (box) box.classList.remove('hidden');
    showToast('Captura Yape cargada.');
  } catch {
    showToast('No se pudo leer la captura.');
  }
}

async function submitYapeOrder(event) {
  event.preventDefault();
  if (!state.cart.length) {
    showToast('Agrega prendas al carrito primero.');
    return;
  }

  const customerName = (document.getElementById('customer-name')?.value || '').trim();
  const customerPhone = (document.getElementById('customer-phone')?.value || '').trim();
  const customerAddress = (document.getElementById('customer-address')?.value || '').trim();
  const operationCode = (document.getElementById('yape-operation-code')?.value || '').trim();
  const shipSelect = document.getElementById('shipping-method');
  const shipLabel = shipSelect ? shipSelect.options[shipSelect.selectedIndex].text : 'Envío';

  if (!customerName || !customerPhone || !customerAddress || !operationCode) {
    showToast('Completa todos los campos obligatorios.');
    return;
  }

  const subtotal = getCartSubtotal();
  const { cost: shippingCost } = getShippingSelection();
  const total = subtotal + shippingCost;

  const now = new Date();
  const code = `UV-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const shippingCode = `ENV-${Math.floor(100000 + Math.random() * 900000)}`;

  const itemsLines = state.cart
    .map((it) => `• ${it.qty}x ${it.name} (Talla ${it.size}) — ${formatSoles(Number(it.price) * Number(it.qty))}`)
    .join('\n');

  const summaryText = [
    `*NUEVO PEDIDO — URBAN VIBE PE*`,
    `Código: *${code}*`,
    `Guía / Clave Envío: *${shippingCode}*`,
    `Cliente: ${customerName}`,
    `Celular: ${customerPhone}`,
    `Entrega: ${shipLabel}`,
    `Dirección / Referencia: ${customerAddress}`,
    `Pago: *Yape* (${formatSoles(total)})`,
    `N° Operación Yape: *${operationCode}*`,
    ``,
    `*Prendas:*`,
    itemsLines,
    ``,
    `Subtotal: ${formatSoles(subtotal)}`,
    `Envío: ${formatSoles(shippingCost)}`,
    `*Total: ${formatSoles(total)}*`
  ].join('\n');

  const orderObj = {
    code,
    createdAt: now.toISOString(),
    customerName,
    customerPhone,
    customerAddress: `${shipLabel} — ${customerAddress}`,
    shippingCode,
    items: state.cart.map((i) => ({ ...i })),
    subtotal,
    shippingCost,
    total,
    operationCode,
    receiptImage: state.lastReceiptDataUrl || '',
    summaryText,
    status: 'Pendiente'
  };

  state.cart.forEach((cartItem) => {
    const prod = state.products.find((p) => p.id === cartItem.productId);
    if (prod) {
      prod.stock = Math.max(0, Number(prod.stock) - Number(cartItem.qty));
      upsertProductInSupabase(prod);
    }
  });

  state.orders.unshift(orderObj);
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  upsertOrderInSupabase(orderObj);

  state.lastOrderData = orderObj;
  state.cart = [];
  state.lastReceiptDataUrl = '';
  renderCart();
  applyFilters();
  renderAdminPanel();

  event.target.reset();
  const prevBox = document.getElementById('receipt-preview-box');
  if (prevBox) prevBox.classList.add('hidden');

  closeCheckoutModal();

  const waNumber = (state.settings.whatsappNumber || '51993942130').replace(/\D/g, '');
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(summaryText)}`;
  showToast(`Pedido ${code} registrado. Abriendo WhatsApp...`);
  window.open(waUrl, '_blank');
}

// ==================== ACCESO Y PANEL ADMINISTRADOR (PIN: 2026) ====================
function handleSecretLogoClick() {
  state.logoClicks += 1;
  clearTimeout(window.__secretClickTimer);
  window.__secretClickTimer = setTimeout(() => {
    state.logoClicks = 0;
  }, 2500);

  if (state.logoClicks >= 5) {
    state.logoClicks = 0;
    openAdminLoginModal();
  }
}

function ensureAdminModalsExist() {
  if (!document.getElementById('admin-pin-modal')) {
    const pinModal = document.createElement('div');
    pinModal.id = 'admin-pin-modal';
    pinModal.className = 'fixed inset-0 z-50 hidden bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4';
    pinModal.innerHTML = `
      <div class="bg-stone-900 text-white border border-stone-700 rounded-2xl w-full max-w-sm p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-black">Acceso Administrador</h3>
          <button type="button" onclick="closeAdminPinModal()" class="text-stone-400 hover:text-white text-lg font-bold">✕</button>
        </div>
        <p class="text-xs text-stone-400">Ingresa el PIN de administrador para gestionar prendas, pedidos y Supabase.</p>
        <form onsubmit="handleAdminPinSubmit(event)" class="space-y-3">
          <input
            id="admin-pin-input"
            type="password"
            inputmode="numeric"
            required
            placeholder="PIN (2026)"
            class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <p id="admin-pin-error" class="text-xs text-rose-400 font-bold hidden"></p>
          <button type="submit" class="w-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-black py-2.5 rounded-xl text-xs">
            Entrar al Panel
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(pinModal);
  }

  if (!document.getElementById('admin-dashboard-modal')) {
    const dashModal = document.createElement('div');
    dashModal.id = 'admin-dashboard-modal';
    dashModal.className = 'fixed inset-0 z-50 hidden bg-stone-950/85 backdrop-blur-xs overflow-y-auto p-4';
    dashModal.innerHTML = `
      <div class="max-w-5xl mx-auto bg-stone-950 text-white border border-stone-800 rounded-2xl shadow-2xl overflow-hidden my-4">
        <div class="px-5 py-4 bg-stone-900 border-b border-stone-800 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="font-black text-base tracking-tight">URBAN VIBE PE — ADMIN</span>
            <span id="supabase-panel-status" class="text-[11px] font-bold text-slate-400">Modo Local</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="logoutAdmin()" class="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-bold">Cerrar sesión</button>
            <button type="button" onclick="closeAdminDashboard()" class="px-3 py-1.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-xs font-bold">Cerrar</button>
          </div>
        </div>

        <div class="p-5 space-y-6">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="bg-stone-900 border border-stone-800 rounded-xl p-3.5">
              <p class="text-[10px] uppercase text-stone-400 font-bold">Ventas</p>
              <p id="kpi-total-sales" class="text-lg font-black text-amber-400 mt-1">S/ 0.00</p>
            </div>
            <div class="bg-stone-900 border border-stone-800 rounded-xl p-3.5">
              <p class="text-[10px] uppercase text-stone-400 font-bold">Pedidos</p>
              <p id="kpi-total-orders" class="text-lg font-black text-white mt-1">0</p>
            </div>
            <div class="bg-stone-900 border border-stone-800 rounded-xl p-3.5">
              <p class="text-[10px] uppercase text-stone-400 font-bold">Pendientes</p>
              <p id="kpi-pending-orders" class="text-lg font-black text-rose-400 mt-1">0</p>
            </div>
            <div class="bg-stone-900 border border-stone-800 rounded-xl p-3.5">
              <p class="text-[10px] uppercase text-stone-400 font-bold">Unidades Stock</p>
              <p id="kpi-total-stock" class="text-lg font-black text-emerald-400 mt-1">0</p>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 border-b border-stone-800 pb-3">
            <button id="admin-tab-btn-orders" type="button" onclick="switchAdminTab('orders')" class="px-4 py-2 rounded-xl text-xs font-black bg-amber-400 text-stone-950">Pedidos</button>
            <button id="admin-tab-btn-inventory" type="button" onclick="switchAdminTab('inventory')" class="px-4 py-2 rounded-xl text-xs font-bold bg-stone-800 text-stone-300">Inventario / Prendas</button>
            <button id="admin-tab-btn-settings" type="button" onclick="switchAdminTab('settings')" class="px-4 py-2 rounded-xl text-xs font-bold bg-stone-800 text-stone-300">Yape, WhatsApp y Supabase</button>
          </div>

          <div id="admin-tab-orders" class="space-y-3">
            <div id="admin-orders-list" class="space-y-3"></div>
          </div>

          <div id="admin-tab-inventory" class="hidden space-y-6">
            <form id="admin-product-form" onsubmit="handleSaveProductSubmit(event)" class="bg-stone-900 border border-stone-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input id="admin-prod-id" type="hidden" />
              <div>
                <label class="block text-stone-400 mb-1">Nombre de la prenda *</label>
                <input id="admin-prod-name" type="text" required class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Categoría *</label>
                <select id="admin-prod-category" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white">
                  ${CATEGORIES.map((c) => `<option value="${escapeAttr(c)}">${escapeHTML(c)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Precio regular (S/) *</label>
                <input id="admin-prod-price" type="number" step="0.01" required class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Precio oferta (opcional)</label>
                <input id="admin-prod-offer" type="number" step="0.01" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Stock *</label>
                <input id="admin-prod-stock" type="number" required class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Tallas (separadas por coma)</label>
                <input id="admin-prod-sizes" type="text" value="S, M, L, XL" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">URL de imagen</label>
                <input id="admin-prod-image" type="url" placeholder="https://..." class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">O subir foto desde el celular</label>
                <input type="file" accept="image/*" onchange="handleAdminProductImageFile(event)" class="w-full text-stone-300" />
              </div>
              <div class="sm:col-span-2">
                <label class="block text-stone-400 mb-1">Descripción</label>
                <input id="admin-prod-desc" type="text" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div class="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                <label class="inline-flex items-center gap-2 text-stone-300">
                  <input id="admin-prod-featured" type="checkbox" class="rounded" />
                  <span>Prenda destacada</span>
                </label>
                <div class="flex gap-2">
                  <button type="button" onclick="resetProductForm()" class="px-3.5 py-2 rounded-xl bg-stone-800 text-stone-300 font-bold">Limpiar</button>
                  <button type="submit" class="px-4 py-2 rounded-xl bg-amber-400 text-stone-950 font-black">Guardar Prenda</button>
                </div>
              </div>
            </form>

            <div id="admin-inventory-list" class="space-y-2.5"></div>
          </div>

          <div id="admin-tab-settings" class="hidden space-y-4">
            <form onsubmit="handleSaveSettingsSubmit(event)" class="bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-3 text-xs">
              <div>
                <label class="block text-stone-400 mb-1">WhatsApp de pedidos (con código de país)</label>
                <input id="settings-whatsapp" type="text" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Número Yape</label>
                <input id="settings-yape-phone" type="text" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Titular Yape</label>
                <input id="settings-yape-holder" type="text" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Subir QR Yape personalizado</label>
                <input type="file" accept="image/*" onchange="handleQrUpload(event)" class="w-full text-stone-300" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Supabase Project URL</label>
                <input id="settings-supabase-url" type="url" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div>
                <label class="block text-stone-400 mb-1">Supabase Anon / Publishable Key</label>
                <input id="settings-supabase-key" type="text" class="w-full rounded-xl bg-stone-800 border border-stone-700 px-3 py-2 text-white" />
              </div>
              <div class="flex flex-wrap gap-2 pt-2">
                <button type="submit" class="px-4 py-2 rounded-xl bg-amber-400 text-stone-950 font-black">Guardar y Conectar</button>
                <button type="button" onclick="syncLocalToSupabase()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black">Subir Catálogo Actual a Nube</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(dashModal);
  }
}

function openAdminLoginModal() {
  ensureAdminModalsExist();
  if (sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true') {
    showAdminDashboard();
    return;
  }
  const modal = document.getElementById('admin-pin-modal');
  const input = document.getElementById('admin-pin-input');
  const err = document.getElementById('admin-pin-error');
  if (err) err.classList.add('hidden');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 100);
  }
  if (modal) modal.classList.remove('hidden');
}

function closeAdminPinModal() {
  const modal = document.getElementById('admin-pin-modal');
  if (modal) modal.classList.add('hidden');
}

function handleAdminPinSubmit(event) {
  event.preventDefault();
  const pin = (document.getElementById('admin-pin-input')?.value || '').trim();
  const err = document.getElementById('admin-pin-error');
  if (pin === '2026') {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    closeAdminPinModal();
    showAdminDashboard();
  } else if (err) {
    err.textContent = 'PIN incorrecto.';
    err.classList.remove('hidden');
  }
}

function showAdminDashboard() {
  ensureAdminModalsExist();
  const panel = document.getElementById('admin-dashboard-modal');
  if (!panel) return;
  panel.classList.remove('hidden');
  fillSettingsForm();
  renderAdminPanel();
  switchAdminTab('orders');
}

function closeAdminDashboard() {
  const panel = document.getElementById('admin-dashboard-modal');
  if (panel) panel.classList.add('hidden');
  if (window.location.hash === '#admin') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

function logoutAdmin() {
  sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  closeAdminDashboard();
  showToast('Sesión cerrada.');
}

function switchAdminTab(tabName) {
  ['orders', 'inventory', 'settings'].forEach((t) => {
    const view = document.getElementById(`admin-tab-${t}`);
    const btn = document.getElementById(`admin-tab-btn-${t}`);
    if (view) view.classList.toggle('hidden', t !== tabName);
    if (btn) {
      btn.className =
        t === tabName
          ? 'px-4 py-2 rounded-xl text-xs font-black bg-amber-400 text-stone-950'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-stone-800 text-stone-300';
    }
  });
}

function renderAdminPanel() {
  const totalSales = state.orders
    .filter((o) => o.status !== 'Cancelado')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingCount = state.orders.filter((o) => o.status === 'Pendiente').length;
  const totalUnits = state.products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  const kpiSales = document.getElementById('kpi-total-sales');
  const kpiOrders = document.getElementById('kpi-total-orders');
  const kpiPending = document.getElementById('kpi-pending-orders');
  const kpiStock = document.getElementById('kpi-total-stock');

  if (kpiSales) kpiSales.textContent = formatSoles(totalSales);
  if (kpiOrders) kpiOrders.textContent = String(state.orders.length);
  if (kpiPending) kpiPending.textContent = String(pendingCount);
  if (kpiStock) kpiStock.textContent = String(totalUnits);

  const ordersContainer = document.getElementById('admin-orders-list');
  if (ordersContainer) {
    if (!state.orders.length) {
      ordersContainer.innerHTML = `<div class="bg-stone-900 border border-stone-800 rounded-2xl p-6 text-center text-xs text-stone-400">Aún no hay pedidos registrados.</div>`;
    } else {
      const statuses = ['Pendiente', 'Pagado / Verificado', 'Enviado', 'Entregado', 'Cancelado'];
      ordersContainer.innerHTML = state.orders
        .map((ord, idx) => {
          const itemsStr = Array.isArray(ord.items) ? ord.items.map((i) => `${i.qty}x ${i.name} (${i.size})`).join(', ') : '';
          return `
            <div class="bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-2 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono font-black text-amber-400">${escapeHTML(ord.code)}</span>
                <span class="font-black text-sm text-white">${formatSoles(ord.total)}</span>
              </div>
              <p class="text-stone-300">${escapeHTML(ord.customerName || '')} • ${escapeHTML(ord.customerPhone || '')}</p>
              <p class="text-stone-400">${escapeHTML(itemsStr)}</p>
              <p class="text-stone-400">Entrega: ${escapeHTML(ord.customerAddress || '')} | Op Yape: ${escapeHTML(ord.operationCode || '-')}</p>
              <select onchange="updateOrderStatus(${idx}, this.value)" class="bg-stone-800 border border-stone-700 text-white text-xs rounded-lg px-2.5 py-1.5 mt-1">
                ${statuses.map((st) => `<option value="${st}" ${ord.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </div>
          `;
        })
        .join('');
    }
  }

  const invContainer = document.getElementById('admin-inventory-list');
  if (invContainer) {
    invContainer.innerHTML = state.products
      .map(
        (p) => `
        <div class="flex items-center gap-3 bg-stone-900 border border-stone-800 rounded-xl p-3 text-xs">
          <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" class="w-11 h-14 object-cover rounded-lg bg-stone-800 shrink-0" />
          <div class="flex-1 min-w-0">
            <p class="font-extrabold text-white truncate">${escapeHTML(p.name)}</p>
            <p class="text-[11px] text-stone-400">${escapeHTML(p.category)} • Stock: <strong class="text-amber-400">${p.stock}</strong> • ${formatSoles(getEffectivePrice(p))}</p>
          </div>
          <button type="button" onclick="editProductInAdmin('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-stone-800 text-white font-bold">Editar</button>
          <button type="button" onclick="deleteProductInAdmin('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-rose-950 text-rose-200 font-bold">Borrar</button>
        </div>
      `
      )
      .join('');
  }
}

function updateOrderStatus(idx, newStatus) {
  const ord = state.orders[idx];
  if (!ord) return;
  ord.status = newStatus;
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  upsertOrderInSupabase(ord);
  renderAdminPanel();
  showToast(`Pedido ${ord.code}: ${newStatus}`);
}

function editProductInAdmin(productId) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return;
  document.getElementById('admin-prod-id').value = prod.id;
  document.getElementById('admin-prod-name').value = prod.name;
  document.getElementById('admin-prod-category').value = prod.category;
  document.getElementById('admin-prod-price').value = prod.price;
  document.getElementById('admin-prod-offer').value = prod.offerPrice || '';
  document.getElementById('admin-prod-stock').value = prod.stock;
  document.getElementById('admin-prod-sizes').value = Array.isArray(prod.sizes) ? prod.sizes.join(', ') : 'S, M, L, XL';
  document.getElementById('admin-prod-image').value = prod.image && !prod.image.startsWith('data:') ? prod.image : '';
  document.getElementById('admin-prod-desc').value = prod.description || '';
  document.getElementById('admin-prod-featured').checked = Boolean(prod.featured);
  window.__pendingProductImageDataUrl = prod.image && prod.image.startsWith('data:') ? prod.image : '';
  showToast(`Editando: ${prod.name}`);
}

async function handleAdminProductImageFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    window.__pendingProductImageDataUrl = await compressImageFile(file, 720, 0.72);
    showToast('Foto lista.');
  } catch {
    showToast('No se pudo cargar la foto.');
  }
}

async function handleSaveProductSubmit(event) {
  event.preventDefault();
  const idInput = (document.getElementById('admin-prod-id')?.value || '').trim();
  const name = (document.getElementById('admin-prod-name')?.value || '').trim();
  const category = document.getElementById('admin-prod-category')?.value || CATEGORIES[0];
  const price = Number(document.getElementById('admin-prod-price')?.value || 0);
  const offerRaw = (document.getElementById('admin-prod-offer')?.value || '').trim();
  const offerPrice = offerRaw ? Number(offerRaw) : null;
  const stock = Number(document.getElementById('admin-prod-stock')?.value || 0);
  const sizesRaw = (document.getElementById('admin-prod-sizes')?.value || 'S, M, L, XL').trim();
  const sizes = sizesRaw.split(',').map((s) => s.trim()).filter(Boolean);
  const urlInput = (document.getElementById('admin-prod-image')?.value || '').trim();
  const description = (document.getElementById('admin-prod-desc')?.value || '').trim();
  const featured = Boolean(document.getElementById('admin-prod-featured')?.checked);

  if (!name || price <= 0) {
    showToast('Ingresa nombre y precio válido.');
    return;
  }

  const existing = idInput ? state.products.find((p) => p.id === idInput) : null;
  const finalImage =
    window.__pendingProductImageDataUrl ||
    urlInput ||
    existing?.image ||
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80';

  const productObj = {
    id: existing ? existing.id : `prod-${Date.now()}`,
    name,
    category,
    price,
    offerPrice,
    stock,
    sizes: sizes.length ? sizes : ['M'],
    featured,
    description,
    image: finalImage
  };

  if (existing) {
    state.products = state.products.map((p) => (p.id === existing.id ? productObj : p));
  } else {
    state.products.unshift(productObj);
  }

  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  await upsertProductInSupabase(productObj);

  resetProductForm();
  renderCategoryTabs();
  applyFilters();
  renderAdminPanel();
  showToast(existing ? 'Prenda actualizada.' : 'Prenda agregada.');
}

function resetProductForm() {
  document.getElementById('admin-product-form')?.reset();
  const idEl = document.getElementById('admin-prod-id');
  if (idEl) idEl.value = '';
  window.__pendingProductImageDataUrl = '';
}

async function deleteProductInAdmin(productId) {
  state.products = state.products.filter((p) => p.id !== productId);
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  await deleteProductInSupabase(productId);
  renderCategoryTabs();
  applyFilters();
  renderAdminPanel();
  showToast('Prenda eliminada.');
}

function fillSettingsForm() {
  const waEl = document.getElementById('settings-whatsapp');
  const ypPhoneEl = document.getElementById('settings-yape-phone');
  const ypHolderEl = document.getElementById('settings-yape-holder');
  const sbUrlEl = document.getElementById('settings-supabase-url');
  const sbKeyEl = document.getElementById('settings-supabase-key');

  if (waEl) waEl.value = state.settings.whatsappNumber || '51993942130';
  if (ypPhoneEl) ypPhoneEl.value = state.settings.yapePhone || '993942130';
  if (ypHolderEl) ypHolderEl.value = state.settings.yapeHolder || 'URBAN VIBE PE • PEDIDOS';
  if (sbUrlEl) sbUrlEl.value = state.settings.supabaseUrl || '';
  if (sbKeyEl) sbKeyEl.value = state.settings.supabaseKey || '';
}

async function handleQrUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    state.settings.customQrDataUrl = await compressImageFile(file, 500, 0.8);
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    showToast('QR Yape guardado.');
  } catch {
    showToast('Error al cargar el QR.');
  }
}

async function handleSaveSettingsSubmit(event) {
  event.preventDefault();
  state.settings.whatsappNumber = (document.getElementById('settings-whatsapp')?.value || '51993942130').trim();
  state.settings.yapePhone = (document.getElementById('settings-yape-phone')?.value || '993942130').trim();
  state.settings.yapeHolder = (document.getElementById('settings-yape-holder')?.value || 'URBAN VIBE PE • PEDIDOS').trim();
  state.settings.supabaseUrl = (document.getElementById('settings-supabase-url')?.value || '').trim();
  state.settings.supabaseKey = (document.getElementById('settings-supabase-key')?.value || '').trim();

  saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
  await fetchFromSupabase();
  showToast('Configuración guardada.');
}

function checkAdminHash() {
  if (window.location.hash === '#admin') {
    openAdminLoginModal();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  ensureAdminModalsExist();
  renderCategoryTabs();
  applyFilters();
  renderCart();
  updateCloudStatusUI(false);

  window.addEventListener('hashchange', checkAdminHash);
  checkAdminHash();

  if (hasSupabaseConfig()) {
    fetchFromSupabase();
  }
});
