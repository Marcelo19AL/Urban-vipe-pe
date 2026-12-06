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
    badge.className = connected
      ? 'px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
      : 'px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700';
  }
  if (panelText) {
    panelText.textContent = connected ? 'Conectado a Supabase' : 'Modo Local (sin nube)';
    panelText.className = connected ? 'text-[11px] font-bold text-emerald-400' : 'text-[11px] font-bold text-slate-400';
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
    renderAdminKPIs();
    renderAdminOrders();
    renderAdminInventory();
  } catch (err) {
    console.warn('Usando respaldo local (Supabase no respondió):', err);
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
    console.warn('Error sincronizando producto en Supabase:', err);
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
    console.warn('Error eliminando producto en Supabase:', err);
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
    console.warn('Error sincronizando pedido en Supabase:', err);
  }
}

async function syncLocalToSupabase() {
  if (!hasSupabaseConfig()) {
    showToast('Primero ingresa tu Project URL y Anon Key de Supabase.');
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
  } catch (err) {
    showToast('No se pudo subir. Revisa URL, clave y políticas RLS de la tabla.');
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

function getFilteredProducts() {
  const query = (document.getElementById('filter-search')?.value || '').trim().toLowerCase();
  const sizeFilter = document.getElementById('filter-size')?.value || 'all';
  const priceFilter = document.getElementById('filter-price')?.value || 'all';
  const sortFilter = document.getElementById('filter-sort')?.value || 'featured';

  let list = state.products.filter((p) => {
    if (state.selectedCategory !== 'all' && p.category !== state.selectedCategory) {
      return false;
    }
    if (query) {
      const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (sizeFilter !== 'all') {
      const hasSize = Array.isArray(p.sizes) && p.sizes.includes(sizeFilter);
      if (!hasSize || Number(p.stock) <= 0) return false;
    }
    if (priceFilter !== 'all') {
      const price = getEffectivePrice(p);
      const [minStr, maxStr] = priceFilter.split('-');
      const min = Number(minStr);
      const max = Number(maxStr);
      if (price < min || price > max) return false;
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

  const allCount = state.products.length;
  const tabs = [{ label: 'Todos', value: 'all', count: allCount }].concat(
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

  if (filtered.length === 0) {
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

  const isGroupedView =
    state.selectedCategory === 'all' &&
    !(document.getElementById('filter-search')?.value || '').trim() &&
    (document.getElementById('filter-size')?.value || 'all') === 'all' &&
    (document.getElementById('filter-price')?.value || 'all') === 'all' &&
    (document.getElementById('filter-sort')?.value || 'featured') === 'featured';

  if (isGroupedView) {
    const sections = CATEGORIES.map((cat) => {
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
    container.innerHTML = sections;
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
    <article class="product-card bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition">
      <div>
        <div class="relative aspect-4/5 bg-stone-100 overflow-hidden">
          <img
            src="${escapeAttr(product.image)}"
            alt="${escapeAttr(product.name)}"
            loading="lazy"
            class="product-image w-full h-full object-cover"
          />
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
              ${sizes
                .map((sz) => {
                  const isSel = currentSize === sz;
                  return `
                    <button
                      type="button"
                      onclick="pickCardSize('${product.id}', '${sz.replace(/'/g, "\\'")}')"
                      class="px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                        isSel
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400'
                      }"
                    >
                      ${escapeHTML(sz)}
                    </button>
                  `;
                })
                .join('')}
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
            outOfStock
              ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
              : 'bg-stone-900 hover:bg-stone-800 text-white active:scale-[0.99]'
          }"
        >
          ${outOfStock ? 'Sin stock' : 'Agregar al carrito'}
        </button>
      </div>
    </article>
  `;
       function pickCardSize(productId, size) {
  state.selectedSizes[productId] = size;
  applyFilters();
}

function renderActiveFilterChips() {
  const container = document.getElementById('active-filters-bar');
  if (!container) return;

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
      label: `Precio: S/ ${pr.replace('-', ' - S/ ')}`,
      clear: () => {
        const el = document.getElementById('filter-price');
        if (el) el.value = 'all';
        applyFilters();
      }
    });
  }
  const so = document.getElementById('filter-sort')?.value || 'featured';
  if (so !== 'featured') {
    const sortNames = {
      'price-asc': 'Menor precio',
      'price-desc': 'Mayor precio',
      offers: 'Solo ofertas'
    };
    chips.push({
      label: `Orden: ${sortNames[so] || so}`,
      clear: () => {
        const el = document.getElementById('filter-sort');
        if (el) el.value = 'featured';
        applyFilters();
      }
    });
  }

  if (!chips.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = chips
    .map(
      (c, idx) => `
      <button
        type="button"
        onclick="clearFilterChip(${idx})"
        class="inline-flex items-center gap-1.5 bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-bold px-3 py-1 rounded-full hover:bg-amber-200 transition"
      >
        <span>${escapeHTML(c.label)}</span>
        <span class="font-black">×</span>
      </button>
    `
    )
    .join('');

  window.__clearChipHandlers = chips.map((c) => c.clear);
}

function clearFilterChip(idx) {
  if (window.__clearChipHandlers && window.__clearChipHandlers[idx]) {
    window.__clearChipHandlers[idx]();
  }
}

function resetAllFilters() {
  state.selectedCategory = 'all';
  const searchEl = document.getElementById('filter-search');
  const sizeEl = document.getElementById('filter-size');
  const priceEl = document.getElementById('filter-price');
  const sortEl = document.getElementById('filter-sort');
  if (searchEl) searchEl.value = '';
  if (sizeEl) sizeEl.value = 'all';
  if (priceEl) priceEl.value = 'all';
  if (sortEl) sortEl.value = 'featured';
  renderCategoryTabs();
  applyFilters();
}

// ==================== CARRITO DE COMPRAS ====================
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['M'];
  const size = state.selectedSizes[productId] || sizes[0];

  const existing = state.cart.find((item) => item.productId === productId && item.size === size);
  const currentQty = existing ? existing.qty : 0;

  if (currentQty + 1 > Number(product.stock)) {
    showToast(`Solo quedan ${product.stock} unidades disponibles de esta prenda.`);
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

  updateCartUI();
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

  updateCartUI();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  updateCartUI();
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
}

function getShippingCost() {
  if (!state.cart.length) return 0;
  const zone = document.getElementById('checkout-zone')?.value || 'lima-centro';
  if (zone === 'lima-centro') return 10;
  if (zone === 'lima-moderna') return 12;
  if (zone === 'lima-norte-sur') return 15;
  if (zone === 'provincia') return 18;
  return 10;
}

function updateCartUI() {
  const totalCount = state.cart.reduce((sum, item) => sum + Number(item.qty), 0);
  const badge = document.getElementById('cart-count-badge');
  if (badge) {
    badge.textContent = String(totalCount);
  }

  const itemsContainer = document.getElementById('cart-items-container');
  const subtotalEl = document.getElementById('cart-subtotal');
  const shippingEl = document.getElementById('checkout-shipping-display');
  const totalEl = document.getElementById('checkout-total-display');
  const yapeAmountEl = document.getElementById('yape-pay-amount');

  const subtotal = getCartSubtotal();
  const shipping = getShippingCost();
  const total = subtotal + shipping;

  if (subtotalEl) subtotalEl.textContent = formatSoles(subtotal);
  if (shippingEl) shippingEl.textContent = formatSoles(shipping);
  if (totalEl) totalEl.textContent = formatSoles(total);
  if (yapeAmountEl) yapeAmountEl.textContent = formatSoles(total);

  if (!itemsContainer) return;

  if (!state.cart.length) {
    itemsContainer.innerHTML = `
      <div class="text-center py-10 space-y-2">
        <p class="text-sm font-bold text-stone-700">Tu carrito está vacío</p>
        <p class="text-xs text-stone-400">Explora el catálogo y agrega tus prendas favoritas.</p>
      </div>
    `;
    return;
  }

  itemsContainer.innerHTML = state.cart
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
  updateCartUI();
  renderYapePaymentBox();
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  if (backdrop) backdrop.classList.remove('hidden');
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
  if (backdrop) backdrop.classList.add('hidden');
}

// ==================== CHECKOUT YAPE + WHATSAPP ====================
function renderYapePaymentBox() {
  const phoneEl = document.getElementById('yape-display-phone');
  const holderEl = document.getElementById('yape-display-holder');
  const qrContainer = document.getElementById('yape-qr-container');
  const totalEl = document.getElementById('yape-pay-amount');

  const phone = state.settings.yapePhone || '993942130';
  const holder = state.settings.yapeHolder || 'URBAN VIBE PE • PEDIDOS';
  const total = getCartSubtotal() + getShippingCost();

  if (phoneEl) phoneEl.textContent = phone;
  if (holderEl) holderEl.textContent = holder;
  if (totalEl) totalEl.textContent = formatSoles(total);

  if (qrContainer) {
    if (state.settings.customQrDataUrl) {
      qrContainer.innerHTML = `<img src="${escapeAttr(state.settings.customQrDataUrl)}" alt="QR Yape" class="w-40 h-40 object-contain rounded-xl border border-purple-200 bg-white p-1 mx-auto" />`;
    } else {
      qrContainer.innerHTML = `
        <div class="w-40 h-40 mx-auto rounded-xl border-2 border-dashed border-purple-300 bg-purple-50/60 flex flex-col items-center justify-center p-3 text-center">
          <span class="text-xs font-black text-purple-900">YAPE PERÚ</span>
          <span class="text-[11px] font-bold text-purple-700 mt-1">Número: ${escapeHTML(phone)}</span>
          <span class="text-[10px] text-purple-600 mt-1">Yapea el total y adjunta tu captura</span>
        </div>
      `;
    }
  }
}

function copyYapeNumber() {
  const phone = (state.settings.yapePhone || '993942130').replace(/\D/g, '');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(phone).then(() => showToast(`Número Yape ${phone} copiado.`));
  } else {
    showToast(`Número Yape: ${phone}`);
  }
}

async function handleReceiptUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file, 720, 0.72);
    state.lastReceiptDataUrl = compressed;
    const preview = document.getElementById('receipt-preview-box');
    if (preview) {
      preview.innerHTML = `<img src="${compressed}" alt="Comprobante Yape" class="w-24 h-24 object-cover rounded-lg border border-emerald-300" />`;
    }
    showToast('Comprobante cargado.');
  } catch {
    showToast('No se pudo leer la imagen del comprobante.');
  }
}

function generateOrderCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `UV-${y}${m}${d}-${rnd}`;
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (!state.cart.length) {
    showToast('Agrega al menos una prenda al carrito antes de confirmar.');
    return;
  }

  const customerName = (document.getElementById('checkout-name')?.value || '').trim();
  const customerPhone = (document.getElementById('checkout-phone')?.value || '').trim();
  const zoneSelect = document.getElementById('checkout-zone');
  const zoneLabel = zoneSelect ? zoneSelect.options[zoneSelect.selectedIndex].text : 'Envío';
  const customerAddress = (document.getElementById('checkout-address')?.value || '').trim();
  const operationCode = (document.getElementById('checkout-yape-op')?.value || '').trim();

  if (!customerName || !customerPhone || !customerAddress) {
    showToast('Completa tu nombre, celular y dirección de entrega.');
    return;
  }

  const subtotal = getCartSubtotal();
  const shippingCost = getShippingCost();
  const total = subtotal + shippingCost;
  const code = generateOrderCode();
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
    `Zona: ${zoneLabel}`,
    `Dirección / Referencia: ${customerAddress}`,
    `Pago: *Yape* (${formatSoles(total)})`,
    operationCode ? `N° Operación Yape: *${operationCode}*` : `N° Operación Yape: Por confirmar / adjunto en chat`,
    ``,
    `*Detalle de prendas:*`,
    itemsLines,
    ``,
    `Subtotal: ${formatSoles(subtotal)}`,
    `Envío: ${formatSoles(shippingCost)}`,
    `*Total Pagado: ${formatSoles(total)}*`
  ].join('\n');

  const orderObj = {
    code,
    createdAt: new Date().toISOString(),
    customerName,
    customerPhone,
    customerAddress: `${zoneLabel} — ${customerAddress}`,
    shippingCode,
    items: state.cart.map((i) => ({ ...i })),
    subtotal,
    shippingCost,
    total,
    operationCode: operationCode || 'Sin código ingresado',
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
  updateCartUI();
  applyFilters();
  renderAdminKPIs();
  renderAdminOrders();
  renderAdminInventory();

  event.target.reset();
  const prevBox = document.getElementById('receipt-preview-box');
  if (prevBox) prevBox.innerHTML = '';

  closeCartDrawer();
  openOrderConfirmationModal(orderObj);
}

function openOrderConfirmationModal(order) {
  const modal = document.getElementById('order-confirmation-modal');
  const detailsEl = document.getElementById('order-confirmation-details');
  const waBtn = document.getElementById('btn-send-whatsapp-order');

  if (detailsEl) {
    detailsEl.innerHTML = `
      <div class="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-1.5 text-xs">
        <p><strong class="text-stone-900">Código de Pedido:</strong> <span class="font-mono font-bold text-amber-800">${escapeHTML(order.code)}</span></p>
        <p><strong class="text-stone-900">Código de Seguimiento:</strong> <span class="font-mono font-bold">${escapeHTML(order.shippingCode)}</span></p>
        <p><strong class="text-stone-900">Cliente:</strong> ${escapeHTML(order.customerName)} (${escapeHTML(order.customerPhone)})</p>
        <p><strong class="text-stone-900">Total Yape:</strong> <span class="font-black text-stone-950">${formatSoles(order.total)}</span></p>
      </div>
      <pre class="bg-stone-900 text-stone-100 text-[11px] p-3.5 rounded-xl overflow-x-auto whitespace-pre-wrap leading-relaxed">${escapeHTML(order.summaryText)}</pre>
    `;
  }

  if (waBtn) {
    const waNumber = (state.settings.whatsappNumber || '51993942130').replace(/\D/g, '');
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(order.summaryText)}`;
    waBtn.href = url;
  }

  if (modal) modal.classList.remove('hidden');
}

function closeOrderConfirmationModal() {
  const modal = document.getElementById('order-confirmation-modal');
  if (modal) modal.classList.add('hidden');
}

function copyOrderSummary() {
  const txt = state.lastOrderData?.summaryText || '';
  if (!txt) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('Resumen del pedido copiado.'));
  } else {
    showToast('Copiado.');
  }
}

// ==================== ACCESO Y PANEL ADMINISTRADOR ====================
function handleLogoSecretClick() {
  state.logoClicks += 1;
  clearTimeout(window.__logoClickTimer);
  window.__logoClickTimer = setTimeout(() => {
    state.logoClicks = 0;
  }, 2500);

  if (state.logoClicks >= 5) {
    state.logoClicks = 0;
    openAdminAccess();
  }
}

function openAdminAccess() {
  const isAuthed = sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
  if (isAuthed) {
    showAdminDashboard();
    return;
  }
  const pinModal = document.getElementById('admin-pin-modal');
  const pinInput = document.getElementById('admin-pin-input');
  const errEl = document.getElementById('admin-pin-error');
  if (errEl) errEl.classList.add('hidden');
  if (pinInput) {
    pinInput.value = '';
    setTimeout(() => pinInput.focus(), 100);
  }
  if (pinModal) pinModal.classList.remove('hidden');
}

function closeAdminPinModal() {
  const pinModal = document.getElementById('admin-pin-modal');
  if (pinModal) pinModal.classList.add('hidden');
}

function handleAdminPinSubmit(event) {
  event.preventDefault();
  const pin = (document.getElementById('admin-pin-input')?.value || '').trim();
  const errEl = document.getElementById('admin-pin-error');
  if (pin === '2026') {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    closeAdminPinModal();
    showAdminDashboard();
  } else {
    if (errEl) {
      errEl.textContent = 'PIN incorrecto. Intenta nuevamente.';
      errEl.classList.remove('hidden');
    }
  }
}

function showAdminDashboard() {
  const panel = document.getElementById('admin-dashboard-modal');
  if (!panel) return;
  panel.classList.remove('hidden');
  fillSettingsForm();
  renderAdminKPIs();
  renderAdminOrders();
  renderAdminInventory();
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
  showToast('Sesión de administrador cerrada.');
}

function switchAdminTab(tabName) {
  const tabs = ['orders', 'inventory', 'settings'];
  tabs.forEach((t) => {
    const view = document.getElementById(`admin-tab-${t}`);
    const btn = document.getElementById(`admin-tab-btn-${t}`);
    if (view) view.classList.toggle('hidden', t !== tabName);
    if (btn) {
      btn.className =
        t === tabName
          ? 'px-4 py-2 rounded-xl text-xs font-black bg-amber-400 text-stone-950'
          : 'px-4 py-2 rounded-xl text-xs font-bold bg-stone-800 text-stone-300 hover:bg-stone-700';
    }
  });
}

function renderAdminKPIs() {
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
}

function renderAdminOrders() {
  const container = document.getElementById('admin-orders-list');
  if (!container) return;

  if (!state.orders.length) {
    container.innerHTML = `
      <div class="bg-stone-900 border border-stone-800 rou                                     }
