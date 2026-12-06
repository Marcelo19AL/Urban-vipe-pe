// URBAN VIBE PE v2 - Catálogo, Carrito, Checkout Yape + WhatsApp, Panel Admin y Sincronización Supabase + Respaldo Local

const STORAGE_KEYS = {
  PRODUCTS: 'uv_pe_products_v2',
  ORDERS: 'uv_pe_orders_v2',
  SETTINGS: 'uv_pe_settings_v2',
  ADMIN_AUTH: 'uv_pe_admin_auth_v2'
};

// Puedes pegar aquí tus credenciales de Supabase si deseas que vengan fijas en el código,
// o configurarlas directamente desde el Panel Admin en tu teléfono:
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

// ==================== CAPA DE SINCRONIZACIÓN SUPABASE REST ====================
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

// ==================== COMPRESIÓN DE IMÁGENES PARA MÓVIL ====================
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

// ==================== FILTRADO Y CATÁLOGO ====================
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
          onclick="selectCategory('${t.value.replace(/'/g, "\'")}')"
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
            <button type="button" onclick="selectCategory('${cat.replace(/'/g, "\'")}')" class="text-xs font-bold text-amber-700 hover:underline">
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
                      onclick="pickCardSize('${product.id}', '${sz.replace(/'/g, "\'")}')"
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
          ${outOfStock ? 'Sin stock' : 'Agregar al Carrito'}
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
  const searchVal = (document.getElementById('filter-search')?.value || '').trim();
  if (searchVal) {
    chips.push({
      label: `Buscar: "${searchVal}"`,
      clear: () => {
        document.getElementById('filter-search').value = '';
        applyFilters();
      }
    });
  }
  const sizeVal = document.getElementById('filter-size')?.value || 'all';
  if (sizeVal !== 'all') {
    chips.push({
      label: `Talla: ${sizeVal}`,
      clear: () => {
        document.getElementById('filter-size').value = 'all';
        applyFilters();
      }
    });
  }
  const priceVal = document.getElementById('filter-price')?.value || 'all';
  if (priceVal !== 'all') {
    chips.push({
      label: `Precio: S/ ${priceVal.replace('-', ' - ')}`,
      clear: () => {
        document.getElementById('filter-price').value = 'all';
        applyFilters();
      }
    });
  }
  const sortVal = document.getElementById('filter-sort')?.value || 'featured';
  if (sortVal !== 'featured') {
    chips.push({
      label: `Orden: ${sortVal}`,
      clear: () => {
        document.getElementById('filter-sort').value = 'featured';
        applyFilters();
      }
    });
  }

  if (!chips.length) {
    bar.classList.add('hidden');
    chipsContainer.innerHTML = '';
    return;
  }

  bar.classList.remove('hidden');
  bar.classList.add('flex');
  chipsContainer.innerHTML = chips
    .map(
      (c, idx) => `
      <button
        type="button"
        onclick="window.__clearFilterChip(${idx})"
        class="inline-flex items-center gap-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold px-3 py-1 rounded-full"
      >
        <span>${escapeHTML(c.label)}</span>
        <span class="text-stone-500">✕</span>
      </button>
    `
    )
    .join('');

  window.__clearFilterChip = (idx) => {
    if (chips[idx] && typeof chips[idx].clear === 'function') {
      chips[idx].clear();
    }
  };
}

function resetAllFilters() {
  state.selectedCategory = 'all';
  const sEl = document.getElementById('filter-search');
  const szEl = document.getElementById('filter-size');
  const prEl = document.getElementById('filter-price');
  const soEl = document.getElementById('filter-sort');
  if (sEl) sEl.value = '';
  if (szEl) szEl.value = 'all';
  if (prEl) prEl.value = 'all';
  if (soEl) soEl.value = 'featured';
  renderCategoryTabs();
  applyFilters();
}

// ==================== CARRITO DE COMPRAS ====================
function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product || Number(product.stock) <= 0) return;

  const sizes = Array.isArray(product.sizes) && product.sizes.length ? product.sizes : ['M'];
  const size = state.selectedSizes[productId] || sizes[0];
  const unitPrice = getEffectivePrice(product);

  const existing = state.cart.find((item) => item.productId === productId && item.size === size);
  if (existing) {
    if (existing.qty < Number(product.stock)) {
      existing.qty += 1;
    } else {
      showToast('Alcanzaste el stock disponible de esta prenda.');
      return;
    }
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      size,
      unitPrice,
      image: product.image,
      qty: 1
    });
  }

  renderCart();
  showToast(`Agregado: ${product.name} (${size})`, 'Ver Carrito', openCartDrawer);
}

function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  const product = state.products.find((p) => p.id === item.productId);
  const maxStock = product ? Number(product.stock) : 99;
  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    state.cart.splice(index, 1);
  } else if (nextQty <= maxStock) {
    item.qty = nextQty;
  } else {
    showToast('Stock máximo alcanzado para este producto.');
  }
  renderCart();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  renderCart();
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, i) => sum + Number(i.unitPrice) * Number(i.qty), 0);
  const totalQty = state.cart.reduce((sum, i) => sum + Number(i.qty), 0);
  const shippingRaw = document.getElementById('shipping-method')?.value || 'trujillo|8';
  const [shippingCode, shippingCostStr] = shippingRaw.split('|');
  const shippingCost = state.cart.length > 0 ? Number(shippingCostStr || 0) : 0;
  const total = subtotal + shippingCost;
  return { subtotal, totalQty, shippingCode, shippingCost, total };
}

function renderCart() {
  const { subtotal, totalQty, shippingCost, total } = getCartTotals();

  const headerCount = document.getElementById('header-cart-count');
  const headerSub = document.getElementById('header-cart-subtotal');
  const mobileCount = document.getElementById('mobile-cart-count');
  const mobileSub = document.getElementById('mobile-cart-subtotal');
  if (headerCount) headerCount.textContent = String(totalQty);
  if (headerSub) headerSub.textContent = formatSoles(subtotal);
  if (mobileCount) mobileCount.textContent = String(totalQty);
  if (mobileSub) mobileSub.textContent = formatSoles(subtotal);

  const listEl = document.getElementById('cart-items-list');
  const summaryEl = document.getElementById('cart-items-summary');
  const proceedBtn = document.getElementById('proceed-to-yape-btn');

  if (summaryEl) {
    summaryEl.textContent = `${totalQty} ${totalQty === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'}`;
  }

  if (listEl) {
    if (!state.cart.length) {
      listEl.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4 space-y-2">
          <p class="font-extrabold text-stone-800 text-sm">Tu carrito está vacío</p>
          <p class="text-xs text-stone-500">Agrega prendas desde el catálogo para continuar al pago con Yape.</p>
        </div>
      `;
    } else {
      listEl.innerHTML = state.cart
        .map(
          (item, idx) => `
          <div class="flex gap-3 bg-white border border-stone-200 rounded-xl p-3 items-center">
            <img src="${escapeAttr(item.image)}" alt="${escapeAttr(item.name)}" class="w-16 h-20 rounded-lg object-cover bg-stone-100 shrink-0" />
            <div class="flex-1 min-w-0">
              <h4 class="text-xs font-extrabold text-stone-900 truncate">${escapeHTML(item.name)}</h4>
              <p class="text-[11px] text-stone-500">Talla: <strong>${escapeHTML(item.size)}</strong> • ${formatSoles(item.unitPrice)} c/u</p>
              <p class="text-xs font-black text-stone-900 mt-1">${formatSoles(item.unitPrice * item.qty)}</p>
              <div class="flex items-center gap-2 mt-2">
                <button type="button" onclick="updateCartQty(${idx}, -1)" class="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 font-bold text-xs">−</button>
                <span class="text-xs font-extrabold w-5 text-center">${item.qty}</span>
                <button type="button" onclick="updateCartQty(${idx}, 1)" class="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 font-bold text-xs">+</button>
                <button type="button" onclick="removeCartItem(${idx})" class="ml-auto text-[11px] font-semibold text-rose-600 hover:underline">Quitar</button>
              </div>
            </div>
          </div>
        `
        )
        .join('');
    }
  }

  if (proceedBtn) proceedBtn.disabled = state.cart.length === 0;
  const subEl = document.getElementById('cart-subtotal-val');
  const shipEl = document.getElementById('cart-shipping-val');
  const totEl = document.getElementById('cart-total-val');
  if (subEl) subEl.textContent = formatSoles(subtotal);
  if (shipEl) shipEl.textContent = formatSoles(shippingCost);
  if (totEl) totEl.textContent = formatSoles(total);
}

function openCartDrawer() {
  const backdrop = document.getElementById('cart-backdrop');
  const drawer = document.getElementById('cart-drawer');
  if (!backdrop || !drawer) return;
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => {
    backdrop.classList.remove('opacity-0');
    drawer.classList.remove('translate-x-full');
  });
}

function closeCartDrawer() {
  const backdrop = document.getElementById('cart-backdrop');
  const drawer = document.getElementById('cart-drawer');
  if (!backdrop || !drawer) return;
  backdrop.classList.add('opacity-0');
  drawer.classList.add('translate-x-full');
  setTimeout(() => {
    backdrop.classList.add('hidden');
  }, 250);
}

// ==================== CHECKOUT YAPE + WHATSAPP ====================
function buildGeneratedQrSvg(text) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
    <rect width="220" height="220" fill="#ffffff"/>
    <rect x="14" y="14" width="54" height="54" rx="6" fill="none" stroke="#3b0764" stroke-width="8"/>
    <rect x="28" y="28" width="26" height="26" fill="#3b0764"/>
    <rect x="152" y="14" width="54" height="54" rx="6" fill="none" stroke="#3b0764" stroke-width="8"/>
    <rect x="166" y="28" width="26" height="26" fill="#3b0764"/>
    <rect x="14" y="152" width="54" height="54" rx="6" fill="none" stroke="#3b0764" stroke-width="8"/>
    <rect x="28" y="166" width="26" height="26" fill="#3b0764"/>
    <rect x="90" y="90" width="40" height="40" rx="8" fill="#6b21a8"/>
    <text x="110" y="114" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold">YAPE</text>
    <text x="110" y="212" text-anchor="middle" fill="#4c1d95" font-family="monospace" font-size="9">${escapeAttr(text.slice(0, 28))}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function openCheckoutModal() {
  if (!state.cart.length) return;
  closeCartDrawer();

  const { total } = getCartTotals();
  const modal = document.getElementById('checkout-modal');
  const form = document.getElementById('yape-checkout-form');
  const confBox = document.getElementById('order-confirmation-box');

  if (form) form.classList.remove('hidden');
  if (confBox) confBox.classList.add('hidden');

  document.getElementById('yape-holder-display').textContent = state.settings.yapeHolder;
  document.getElementById('yape-phone-display').textContent = state.settings.yapePhone;
  document.getElementById('checkout-total-amount').textContent = formatSoles(total);

  const qrImg = document.getElementById('yape-qr-img');
  if (qrImg) {
    qrImg.src = state.settings.customQrDataUrl || buildGeneratedQrSvg(`YAPE:${state.settings.yapePhone}:${total.toFixed(2)}`);
  }

  modal.classList.remove('hidden');
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.add('hidden');
  const previewBox = document.getElementById('receipt-preview-box');
  if (previewBox) previewBox.classList.add('hidden');
}

function copyYapeNumber() {
  const num = state.settings.yapePhone;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(num).catch(() => {});
  }
  showToast(`Número Yape copiado: ${num}`);
}

async function handleReceiptPreview(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    state.lastReceiptDataUrl = await compressImageFile(file, 700, 0.72);
    const box = document.getElementById('receipt-preview-box');
    const img = document.getElementById('receipt-preview-img');
    if (box && img) {
      img.src = state.lastReceiptDataUrl;
      box.classList.remove('hidden');
    }
  } catch {
    showToast('No se pudo procesar la captura.');
  }
}

async function submitYapeOrder(event) {
  event.preventDefault();
  if (!state.cart.length) return;

  const submitBtn = document.getElementById('submit-order-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registrando pedido...';
  }

  const customerName = document.getElementById('customer-name').value.trim();
  const customerPhone = document.getElementById('customer-phone').value.trim();
  const customerAddress = document.getElementById('customer-address').value.trim();
  const operationCode = document.getElementById('yape-operation-code').value.trim();
  const { subtotal, shippingCost, total, shippingCode } = getCartTotals();

  const orderCode = `UV-${Math.floor(1000 + Math.random() * 9000)}`;
  const createdAt = new Date().toLocaleString('es-PE');

  const itemsLines = state.cart
    .map((item) => `• ${item.qty}x ${item.name} (Talla ${item.size}) - ${formatSoles(item.unitPrice * item.qty)}`)
    .join('
');

  const summaryText = [
    `*NUEVO PEDIDO URBAN VIBE PE*`,
    `Código: *#${orderCode}*`,
    `Fecha: ${createdAt}`,
    `Cliente: ${customerName}`,
    `WhatsApp Cliente: ${customerPhone}`,
    `Entrega (${shippingCode}): ${customerAddress}`,
    `--------------------------------`,
    itemsLines,
    `--------------------------------`,
    `Subtotal: ${formatSoles(subtotal)}`,
    `Envío: ${formatSoles(shippingCost)}`,
    `*TOTAL PAGADO YAPE: ${formatSoles(total)}*`,
    `N° Operación Yape: *${operationCode}*`,
    `_(Recuerda adjuntar tu captura de pantalla Yape en este chat)_`
  ].join('
');

  const orderRecord = {
    code: orderCode,
    createdAt,
    customerName,
    customerPhone,
    customerAddress,
    shippingCode,
    items: [...state.cart],
    subtotal,
    shippingCost,
    total,
    operationCode,
    receiptImage: state.lastReceiptDataUrl,
    summaryText,
    status: 'Pendiente'
  };

  state.orders.unshift(orderRecord);
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  await upsertOrderInSupabase(orderRecord);

  // Descontar stock local y en nube
  for (const cartItem of state.cart) {
    const prod = state.products.find((p) => p.id === cartItem.productId);
    if (prod) {
      prod.stock = Math.max(0, Number(prod.stock) - Number(cartItem.qty));
      await upsertProductInSupabase(prod);
    }
  }
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);

  state.lastOrderData = orderRecord;
  state.cart = [];
  renderCart();
  applyFilters();

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Registrar Pedido e Ir a WhatsApp';
  }

  const cleanWaPhone = String(state.settings.whatsappNumber || '51993942130').replace(/\D/g, '');
  const waUrl = `https://api.whatsapp.com/send?phone=${cleanWaPhone}&text=${encodeURIComponent(summaryText)}`;

  document.getElementById('yape-checkout-form').classList.add('hidden');
  document.getElementById('order-confirmation-box').classList.remove('hidden');
  document.getElementById('confirmed-order-code').textContent = `#${orderCode}`;
  document.getElementById('confirmed-summary-text').textContent = summaryText;

  const waLink = document.getElementById('whatsapp-direct-link');
  waLink.href = waUrl;
  waLink.textContent = `Enviar Pedido a WhatsApp (+${cleanWaPhone})`;

  try {
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // Respaldo mediante clic directo del usuario en #whatsapp-direct-link
  }
}

function copyOrderSummary() {
  if (!state.lastOrderData) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(state.lastOrderData.summaryText).catch(() => {});
  }
  showToast('Detalle del pedido copiado.');
}

function downloadReceiptImage() {
  if (!state.lastReceiptDataUrl) {
    showToast('No hay captura cargada para descargar.');
    return;
  }
  const a = document.createElement('a');
  a.href = state.lastReceiptDataUrl;
  a.download = `comprobante-yape-${state.lastOrderData?.code || 'pedido'}.jpg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// ==================== ACCESO Y PANEL DE ADMINISTRACIÓN ====================
function handleSecretLogoClick() {
  state.logoClicks += 1;
  if (state.logoClicks >= 5) {
    state.logoClicks = 0;
    openAdminLoginModal();
  }
}

function openAdminLoginModal() {
  if (sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === '1') {
    showAdminDashboard();
    return;
  }
  const modal = document.getElementById('admin-login-modal');
  const err = document.getElementById('admin-pin-error');
  const input = document.getElementById('admin-pin-input');
  if (err) err.classList.add('hidden');
  if (input) input.value = '';
  modal.classList.remove('hidden');
  if (input) setTimeout(() => input.focus(), 50);
}

function closeAdminLoginModal() {
  const modal = document.getElementById('admin-login-modal');
  if (modal) modal.classList.add('hidden');
}

function verifyAdminPin(event) {
  event.preventDefault();
  const pin = (document.getElementById('admin-pin-input')?.value || '').trim();
  if (pin === '2026' || pin === 'admin123') {
    sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, '1');
    closeAdminLoginModal();
    showAdminDashboard();
  } else {
    document.getElementById('admin-pin-error').classList.remove('hidden');
  }
}

function showAdminDashboard() {
  document.getElementById('store-view').classList.add('hidden');
  document.getElementById('mobile-cart-bar')?.classList.add('hidden');
  document.getElementById('admin-view').classList.remove('hidden');
  renderAdminKPIs();
  renderAdminOrders();
  renderAdminInventory();
  loadSettingsIntoForm();
  updateCloudStatusUI(state.cloudConnected);
}

function exitAdminToStore() {
  document.getElementById('admin-view').classList.add('hidden');
  document.getElementById('store-view').classList.remove('hidden');
  document.getElementById('mobile-cart-bar')?.classList.remove('hidden');
  if (window.location.hash === '#admin') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  applyFilters();
}

function logoutAdmin() {
  sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  exitAdminToStore();
}

function switchAdminTab(tabName) {
  const tabs = ['orders', 'inventory', 'settings'];
  tabs.forEach((t) => {
    const btn = document.getElementById(`admin-tab-${t}`);
    const panel = document.getElementById(`admin-panel-${t}`);
    if (btn) {
      btn.className =
        t === tabName
          ? 'px-4 py-2 rounded-xl text-xs font-extrabold bg-amber-400 text-slate-950'
          : 'px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-800 text-slate-300 hover:bg-slate-700';
    }
    if (panel) {
      panel.classList.toggle('hidden', t !== tabName);
    }
  });
}

function renderAdminKPIs() {
  const approvedSales = state.orders
    .filter((o) => o.status === 'Aprobado')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingCount = state.orders.filter((o) => o.status === 'Pendiente').length;
  document.getElementById('admin-kpi-approved').textContent = formatSoles(approvedSales);
  document.getElementById('admin-kpi-pending').textContent = String(pendingCount);
  document.getElementById('admin-kpi-products').textContent = String(state.products.length);
}

function renderAdminOrders() {
  const container = document.getElementById('admin-panel-orders');
  if (!container) return;

  if (!state.orders.length) {
    container.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-400">
        Aún no hay pedidos Yape registrados.
      </div>
    `;
    return;
  }

  container.innerHTML = state.orders
    .map((o, idx) => {
      const badgeColor =
        o.status === 'Aprobado'
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
          : o.status === 'Rechazado'
          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
          : 'bg-amber-400/20 text-amber-300 border-amber-400/40';

      return `
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row gap-5 justify-between">
          <div class="space-y-2 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono font-black text-sm text-white">#${escapeHTML(o.code)}</span>
              <span class="text-xs px-2.5 py-0.5 rounded-full border font-bold ${badgeColor}">${escapeHTML(o.status)}</span>
              <span class="text-xs text-slate-400">${escapeHTML(o.createdAt)}</span>
            </div>
            <p class="text-sm font-bold text-slate-200">${escapeHTML(o.customerName)} • <span class="font-mono text-amber-300">${escapeHTML(o.customerPhone)}</span></p>
            <p class="text-xs text-slate-400">Entrega: ${escapeHTML(o.customerAddress)} • Operación Yape: <strong class="font-mono text-white">${escapeHTML(o.operationCode)}</strong></p>
            <div class="text-xs text-slate-300 pt-1">
              ${(o.items || []).map((i) => `<div>• ${i.qty}x ${escapeHTML(i.name)} (${escapeHTML(i.size)}) — ${formatSoles(i.unitPrice * i.qty)}</div>`).join('')}
            </div>
            <p class="text-base font-black text-emerald-400 pt-1">Total: ${formatSoles(o.total)}</p>
          </div>

          <div class="flex flex-col items-start lg:items-end justify-between gap-3">
            ${
              o.receiptImage
                ? `<img src="${o.receiptImage}" alt="Captura Yape" class="w-28 h-28 object-contain rounded-xl bg-slate-950 border border-slate-700 p-1" />`
                : `<span class="text-xs text-slate-500">Sin captura adjunta</span>`
            }
            <div class="flex gap-2">
              <button type="button" onclick="setOrderStatus(${idx}, 'Aprobado')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
                Aprobar
              </button>
              <button type="button" onclick="setOrderStatus(${idx}, 'Rechazado')" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">
                Rechazar
              </button>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

async function setOrderStatus(index, status) {
  if (!state.orders[index]) return;
  state.orders[index].status = status;
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  await upsertOrderInSupabase(state.orders[index]);
  renderAdminKPIs();
  renderAdminOrders();
  showToast(`Pedido #${state.orders[index].code} marcado como ${status}.`);
}

let uploadedNewProductDataUrl = '';

async function handleNewProductImageFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    uploadedNewProductDataUrl = await compressImageFile(file, 720, 0.75);
    document.getElementById('new-prod-image').value = file.name;
    showToast('Foto lista y optimizada.');
  } catch {
    showToast('No se pudo cargar la foto.');
  }
}

async function addNewProduct(event) {
  event.preventDefault();
  const name = document.getElementById('new-prod-name').value.trim();
  const category = document.getElementById('new-prod-category').value;
  const price = Number(document.getElementById('new-prod-price').value);
  const stock = Number(document.getElementById('new-prod-stock').value);
  const sizesRaw = document.getElementById('new-prod-sizes').value || 'S, M, L, XL';
  const sizes = sizesRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const imgInput = document.getElementById('new-prod-image').value.trim();
  const image =
    uploadedNewProductDataUrl ||
    (imgInput.startsWith('http') ? imgInput : 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80');

  const newItem = {
    id: `prod-${Date.now()}`,
    name,
    category,
    price,
    offerPrice: null,
    stock,
    sizes: sizes.length ? sizes : ['M'],
    featured: true,
    description: `${category} — disponible en ${sizes.join(', ')}.`,
    image
  };

  state.products.unshift(newItem);
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  await upsertProductInSupabase(newItem);

  uploadedNewProductDataUrl = '';
  event.target.reset();
  document.getElementById('new-prod-sizes').value = 'S, M, L, XL';
  document.getElementById('new-prod-stock').value = '12';

  renderCategoryTabs();
  applyFilters();
  renderAdminKPIs();
  renderAdminInventory();
  showToast(`Prenda guardada: ${name}`);
}

function renderAdminInventory() {
  const container = document.getElementById('admin-inventory-list');
  if (!container) return;

  container.innerHTML = state.products
    .map(
      (p, idx) => `
      <div class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex gap-3 items-center">
        <img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.name)}" class="w-16 h-20 rounded-xl object-cover bg-slate-800 shrink-0" />
        <div class="flex-1 min-w-0 space-y-1">
          <p class="text-xs font-extrabold text-white truncate">${escapeHTML(p.name)}</p>
          <p class="text-[11px] text-slate-400">${escapeHTML(p.category)} • ${formatSoles(getEffectivePrice(p))}</p>
          <div class="flex items-center gap-2 pt-1">
            <span class="text-[11px] text-slate-400">Stock:</span>
            <button type="button" onclick="adjustProductStock(${idx}, -1)" class="w-6 h-6 rounded bg-slate-800 text-xs font-bold">−</button>
            <span class="text-xs font-mono font-bold text-amber-300">${p.stock}</span>
            <button type="button" onclick="adjustProductStock(${idx}, 1)" class="w-6 h-6 rounded bg-slate-800 text-xs font-bold">+</button>
            <button type="button" onclick="deleteProduct(${idx})" class="ml-auto text-[11px] text-rose-400 hover:underline">Eliminar</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

async function adjustProductStock(index, delta) {
  const p = state.products[index];
  if (!p) return;
  p.stock = Math.max(0, Number(p.stock) + delta);
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  await upsertProductInSupabase(p);
  renderAdminInventory();
  applyFilters();
}

async function deleteProduct(index) {
  const target = state.products[index];
  if (!target) return;
  state.products.splice(index, 1);
  saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
  await deleteProductInSupabase(target.id);
  renderCategoryTabs();
  applyFilters();
  renderAdminKPIs();
  renderAdminInventory();
  showToast('Prenda eliminada del inventario.');
}

function loadSettingsIntoForm() {
  document.getElementById('cfg-whatsapp').value = state.settings.whatsappNumber;
  document.getElementById('cfg-yape-phone').value = state.settings.yapePhone;
  document.getElementById('cfg-yape-holder').value = state.settings.yapeHolder;
  document.getElementById('cfg-supabase-url').value = state.settings.supabaseUrl || '';
  document.getElementById('cfg-supabase-key').value = state.settings.supabaseKey || '';
}

async function handleCustomQrUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    state.settings.customQrDataUrl = await compressImageFile(file, 500, 0.85);
    saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
    showToast('Imagen QR Yape actualizada.');
  } catch {
    showToast('No se pudo cargar el QR.');
  }
}

function resetCustomQr() {
  state.settings.customQrDataUrl = '';
  saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
  showToast('QR automático restaurado.');
}

function saveStoreSettings(event) {
  event.preventDefault();
  state.settings.whatsappNumber = document.getElementById('cfg-whatsapp').value.trim().replace(/\D/g, '') || '51993942130';
  state.settings.yapePhone = document.getElementById('cfg-yape-phone').value.trim();
  state.settings.yapeHolder = document.getElementById('cfg-yape-holder').value.trim();
  saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
  showToast('Configuración de Yape y WhatsApp guardada.');
}

async function saveSupabaseConfig(event) {
  event.preventDefault();
  state.settings.supabaseUrl = document.getElementById('cfg-supabase-url').value.trim();
  state.settings.supabaseKey = document.getElementById('cfg-supabase-key').value.trim();
  saveJSON(STORAGE_KEYS.SETTINGS, state.settings);
  await fetchFromSupabase();
  if (state.cloudConnected) {
    showToast('Conectado a Supabase correctamente.');
  } else {
    showToast('Credenciales guardadas. Verifica las tablas products y orders en Supabase.');
  }
}

// ==================== RESPALDO JSON EXPORTAR / IMPORTAR ====================
function exportBackupJson() {
  const payload = {
    exportedAt: new Date().toISOString(),
    products: state.products,
    orders: state.orders,
    settings: {
      whatsappNumber: state.settings.whatsappNumber,
      yapePhone: state.settings.yapePhone,
      yapeHolder: state.settings.yapeHolder
    }
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `respaldo-urban-vibe-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Archivo de respaldo JSON descargado.');
}

function importBackupJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (Array.isArray(data.products)) {
        state.products = data.products;
        saveJSON(STORAGE_KEYS.PRODUCTS, state.products);
      }
      if (Array.isArray(data.orders)) {
        state.orders = data.orders;
        saveJSON(STORAGE_KEYS.ORDERS, state.orders);
      }
      renderCategoryTabs();
      applyFilters();
      renderAdminKPIs();
      renderAdminOrders();
      renderAdminInventory();
      if (hasSupabaseConfig()) {
        await syncLocalToSupabase();
      }
      showToast('Respaldo JSON restaurado correctamente.');
    } catch {
      showToast('El archivo JSON no tiene un formato válido.');
    }
  };
  reader.readAsText(file);
}

// ==================== UTILIDADES ====================
let toastTimeout = null;
function showToast(message, actionLabel = '', actionCb = null) {
  const toast = document.getElementById('toast-notification');
  const msgEl = document.getElementById('toast-message');
  const btn = document.getElementById('toast-action-btn');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  if (actionLabel && typeof actionCb === 'function') {
    btn.textContent = actionLabel;
    btn.classList.remove('hidden');
    btn.onclick = () => {
      toast.classList.add('hidden');
      actionCb();
    };
  } else {
    btn.classList.add('hidden');
    btn.onclick = null;
  }

  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3600);
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHTML(str);
}

// Atajos y hash #admin
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
    e.preventDefault();
    openAdminLoginModal();
  }
});

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#admin') {
    openAdminLoginModal();
  }
});

// Inicialización
document.addEventListener('DOMContentLoaded', async () => {
  renderCategoryTabs();
  applyFilters();
  renderCart();
  await fetchFromSupabase();
  if (window.location.hash === '#admin') {
    openAdminLoginModal();
  }
});
