const STORAGE_KEY = "abarrotes_inventory_v1";

const state = loadState();

const els = {
  setupScreen: document.querySelector("#setupScreen"),
  setupForm: document.querySelector("#setupForm"),
  ownerName: document.querySelector("#ownerName"),
  storeName: document.querySelector("#storeName"),
  appShell: document.querySelector("#appShell"),
  brandStoreName: document.querySelector("#brandStoreName"),
  topStoreName: document.querySelector("#topStoreName"),
  topOwnerName: document.querySelector("#topOwnerName"),
  editProfile: document.querySelector("#editProfile"),
  navTabs: document.querySelectorAll(".nav-tab"),
  panels: document.querySelectorAll(".tab-panel"),
  productForm: document.querySelector("#productForm"),
  productFormTitle: document.querySelector("#productFormTitle"),
  productId: document.querySelector("#productId"),
  productName: document.querySelector("#productName"),
  productSku: document.querySelector("#productSku"),
  productCategory: document.querySelector("#productCategory"),
  productCost: document.querySelector("#productCost"),
  productPrice: document.querySelector("#productPrice"),
  productStock: document.querySelector("#productStock"),
  productMinStock: document.querySelector("#productMinStock"),
  productExpiry: document.querySelector("#productExpiry"),
  cancelEditProduct: document.querySelector("#cancelEditProduct"),
  productSearch: document.querySelector("#productSearch"),
  productsTable: document.querySelector("#productsTable"),
  movementForm: document.querySelector("#movementForm"),
  movementProduct: document.querySelector("#movementProduct"),
  movementQuantity: document.querySelector("#movementQuantity"),
  movementNote: document.querySelector("#movementNote"),
  movementsTable: document.querySelector("#movementsTable"),
  saleForm: document.querySelector("#saleForm"),
  saleProduct: document.querySelector("#saleProduct"),
  saleQuantity: document.querySelector("#saleQuantity"),
  salePreview: document.querySelector("#salePreview"),
  salesTable: document.querySelector("#salesTable"),
  metricProducts: document.querySelector("#metricProducts"),
  metricInventoryValue: document.querySelector("#metricInventoryValue"),
  metricTodaySales: document.querySelector("#metricTodaySales"),
  metricAlerts: document.querySelector("#metricAlerts"),
  lowStockList: document.querySelector("#lowStockList"),
  recentMovements: document.querySelector("#recentMovements"),
  financialReport: document.querySelector("#financialReport"),
  topProducts: document.querySelector("#topProducts"),
  exportData: document.querySelector("#exportData"),
  importData: document.querySelector("#importData"),
  toast: document.querySelector("#toast"),
};

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    return {
      profile: parsed.profile || null,
      products: parsed.products || [],
      movements: parsed.movements || [],
      sales: parsed.sales || [],
    };
  }

  return {
    profile: null,
    products: [
      {
        id: crypto.randomUUID(),
        name: "Arroz 500g",
        sku: "ARR-500",
        category: "Granos",
        cost: 1800,
        price: 2400,
        stock: 24,
        minStock: 8,
        expiry: "",
      },
      {
        id: crypto.randomUUID(),
        name: "Aceite 900ml",
        sku: "ACE-900",
        category: "Despensa",
        cost: 8200,
        price: 9900,
        stock: 7,
        minStock: 10,
        expiry: "",
      },
      {
        id: crypto.randomUUID(),
        name: "Leche entera 1L",
        sku: "LEC-1L",
        category: "Lacteos",
        cost: 3600,
        price: 4500,
        stock: 12,
        minStock: 6,
        expiry: getDateOffset(12),
      },
    ],
    movements: [],
    sales: [],
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function money(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), 2600);
}

function productStatus(product) {
  if (product.stock <= 0) return ["Agotado", "danger"];
  if (product.stock <= product.minStock) return ["Stock bajo", "warn"];
  return ["OK", ""];
}

function getProduct(id) {
  return state.products.find((product) => product.id === id);
}

function render() {
  renderProfile();
  renderProductOptions();
  renderProducts();
  renderMovements();
  renderSales();
  renderDashboard();
  renderReports();
  updateSalePreview();
  saveState();
}

function renderProfile() {
  const hasProfile = Boolean(state.profile?.ownerName && state.profile?.storeName);
  els.setupScreen.classList.toggle("is-hidden", hasProfile);
  els.appShell.classList.toggle("is-hidden", !hasProfile);

  if (!hasProfile) return;

  els.brandStoreName.textContent = state.profile.storeName;
  els.topStoreName.textContent = state.profile.storeName;
  els.topOwnerName.textContent = `Inventario administrado por ${state.profile.ownerName}.`;
}

function renderProductOptions() {
  const options = state.products
    .map((product) => `<option value="${product.id}">${product.name} (${product.stock})</option>`)
    .join("");

  els.movementProduct.innerHTML = options || `<option value="">Sin productos</option>`;
  els.saleProduct.innerHTML = options || `<option value="">Sin productos</option>`;
}

function renderProducts() {
  const query = els.productSearch.value.trim().toLowerCase();
  const products = state.products.filter((product) => {
    const haystack = `${product.name} ${product.sku} ${product.category}`.toLowerCase();
    return haystack.includes(query);
  });

  els.productsTable.innerHTML =
    products
      .map((product) => {
        const [label, tone] = productStatus(product);
        return `
          <tr>
            <td>
              <strong>${escapeHtml(product.name)}</strong><br />
              <small>${escapeHtml(product.sku)}</small>
            </td>
            <td>${escapeHtml(product.category)}</td>
            <td>${product.stock} <span class="badge ${tone}">${label}</span></td>
            <td>${money(product.price)}</td>
            <td>
              <div class="row-actions">
                <button class="ghost-button" type="button" data-action="edit" data-id="${product.id}">Editar</button>
                <button class="danger-button" type="button" data-action="delete" data-id="${product.id}">Eliminar</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("") || `<tr><td colspan="5">No hay productos para mostrar.</td></tr>`;
}

function renderMovements() {
  const rows = [...state.movements]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((movement) => {
      const product = getProduct(movement.productId);
      return `
        <tr>
          <td>${formatDate(movement.date)}</td>
          <td>${escapeHtml(product?.name || "Producto eliminado")}</td>
          <td><span class="badge">${movement.type}</span></td>
          <td>${movement.quantity}</td>
          <td>${escapeHtml(movement.note || "-")}</td>
        </tr>
      `;
    })
    .join("");

  els.movementsTable.innerHTML = rows || `<tr><td colspan="5">Aun no hay movimientos.</td></tr>`;
}

function renderSales() {
  const rows = [...state.sales]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map((sale) => `
      <tr>
        <td>${formatDate(sale.date)}</td>
        <td>${escapeHtml(sale.productName)}</td>
        <td>${sale.quantity}</td>
        <td>${money(sale.total)}</td>
        <td>${money(sale.profit)}</td>
      </tr>
    `)
    .join("");

  els.salesTable.innerHTML = rows || `<tr><td colspan="5">Aun no hay ventas registradas.</td></tr>`;
}

function renderDashboard() {
  const inventoryValue = state.products.reduce((sum, product) => sum + product.stock * product.cost, 0);
  const todaySales = state.sales
    .filter((sale) => sale.date.slice(0, 10) === todayKey())
    .reduce((sum, sale) => sum + sale.total, 0);
  const alertProducts = state.products.filter((product) => product.stock <= product.minStock);

  els.metricProducts.textContent = state.products.length;
  els.metricInventoryValue.textContent = money(inventoryValue);
  els.metricTodaySales.textContent = money(todaySales);
  els.metricAlerts.textContent = alertProducts.length;

  els.lowStockList.innerHTML =
    alertProducts
      .map((product) => `
        <div class="list-item">
          <div>
            <strong>${escapeHtml(product.name)}</strong><br />
            <small>Stock: ${product.stock} / Minimo: ${product.minStock}</small>
          </div>
          <span class="badge ${product.stock <= 0 ? "danger" : "warn"}">${product.stock <= 0 ? "Agotado" : "Reponer"}</span>
        </div>
      `)
      .join("") || `<p class="empty-state">Todo esta por encima del stock minimo.</p>`;

  els.recentMovements.innerHTML =
    [...state.movements]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6)
      .map((movement) => {
        const product = getProduct(movement.productId);
        return `
          <div class="list-item">
            <div>
              <strong>${escapeHtml(product?.name || "Producto eliminado")}</strong><br />
              <small>${formatDate(movement.date)}</small>
            </div>
            <span class="badge">${movement.type} ${movement.quantity}</span>
          </div>
        `;
      })
      .join("") || `<p class="empty-state">Los movimientos apareceran aqui.</p>`;
}

function renderReports() {
  const totalSales = state.sales.reduce((sum, sale) => sum + sale.total, 0);
  const totalProfit = state.sales.reduce((sum, sale) => sum + sale.profit, 0);
  const totalCost = state.products.reduce((sum, product) => sum + product.stock * product.cost, 0);
  const potentialRevenue = state.products.reduce((sum, product) => sum + product.stock * product.price, 0);

  els.financialReport.innerHTML = [
    ["Ventas acumuladas", money(totalSales)],
    ["Ganancia acumulada", money(totalProfit)],
    ["Costo del inventario", money(totalCost)],
    ["Venta potencial", money(potentialRevenue)],
  ]
    .map(([label, value]) => `
      <div class="report-item">
        <small>${label}</small>
        <strong>${value}</strong>
      </div>
    `)
    .join("");

  const salesByProduct = state.sales.reduce((map, sale) => {
    const current = map.get(sale.productName) || { quantity: 0, total: 0 };
    current.quantity += sale.quantity;
    current.total += sale.total;
    map.set(sale.productName, current);
    return map;
  }, new Map());

  els.topProducts.innerHTML =
    [...salesByProduct.entries()]
      .sort((a, b) => b[1].quantity - a[1].quantity)
      .slice(0, 8)
      .map(([name, data]) => `
        <div class="list-item">
          <div>
            <strong>${escapeHtml(name)}</strong><br />
            <small>${data.quantity} unidades</small>
          </div>
          <strong>${money(data.total)}</strong>
        </div>
      `)
      .join("") || `<p class="empty-state">Registra ventas para ver el ranking.</p>`;
}

function resetProductForm() {
  els.productForm.reset();
  els.productId.value = "";
  els.productFormTitle.textContent = "Nuevo producto";
  els.cancelEditProduct.style.display = "none";
}

function updateSalePreview() {
  const product = getProduct(els.saleProduct.value);
  const quantity = Number(els.saleQuantity.value || 0);
  els.salePreview.textContent = money(product ? product.price * quantity : 0);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

els.navTabs.forEach((button) => {
  button.addEventListener("click", () => {
    els.navTabs.forEach((tab) => tab.classList.remove("active"));
    els.panels.forEach((panel) => panel.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.tab}`).classList.add("active");
  });
});

els.setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.profile = {
    ownerName: els.ownerName.value.trim(),
    storeName: els.storeName.value.trim(),
    createdAt: state.profile?.createdAt || new Date().toISOString(),
  };
  els.setupForm.reset();
  showToast("Inventario creado.");
  render();
});

els.editProfile.addEventListener("click", () => {
  els.ownerName.value = state.profile?.ownerName || "";
  els.storeName.value = state.profile?.storeName || "";
  els.setupScreen.classList.remove("is-hidden");
  els.appShell.classList.add("is-hidden");
  els.storeName.focus();
});

els.productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = els.productId.value || crypto.randomUUID();
  const product = {
    id,
    name: els.productName.value.trim(),
    sku: els.productSku.value.trim(),
    category: els.productCategory.value.trim(),
    cost: Number(els.productCost.value),
    price: Number(els.productPrice.value),
    stock: Number(els.productStock.value),
    minStock: Number(els.productMinStock.value),
    expiry: els.productExpiry.value,
  };

  const index = state.products.findIndex((item) => item.id === id);
  if (index >= 0) {
    state.products[index] = product;
    showToast("Producto actualizado.");
  } else {
    state.products.push(product);
    state.movements.push({
      id: crypto.randomUUID(),
      productId: product.id,
      type: "entrada",
      quantity: product.stock,
      note: "Stock inicial",
      date: new Date().toISOString(),
    });
    showToast("Producto creado.");
  }

  resetProductForm();
  render();
});

els.productsTable.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const product = getProduct(button.dataset.id);
  if (!product) return;

  if (button.dataset.action === "edit") {
    els.productId.value = product.id;
    els.productName.value = product.name;
    els.productSku.value = product.sku;
    els.productCategory.value = product.category;
    els.productCost.value = product.cost;
    els.productPrice.value = product.price;
    els.productStock.value = product.stock;
    els.productMinStock.value = product.minStock;
    els.productExpiry.value = product.expiry;
    els.productFormTitle.textContent = "Editar producto";
    els.cancelEditProduct.style.display = "inline-flex";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (button.dataset.action === "delete") {
    if (!confirm(`Eliminar ${product.name}?`)) return;
    state.products = state.products.filter((item) => item.id !== product.id);
    showToast("Producto eliminado.");
    render();
  }
});

els.cancelEditProduct.addEventListener("click", resetProductForm);

els.productSearch.addEventListener("input", renderProducts);

els.movementForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const product = getProduct(els.movementProduct.value);
  const quantity = Number(els.movementQuantity.value);

  if (!product || quantity <= 0) return;

  product.stock += quantity;
  state.movements.push({
    id: crypto.randomUUID(),
    productId: product.id,
    type: "entrada",
    quantity,
    note: els.movementNote.value.trim(),
    date: new Date().toISOString(),
  });

  els.movementForm.reset();
  showToast("Entrada registrada.");
  render();
});

els.saleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const product = getProduct(els.saleProduct.value);
  const quantity = Number(els.saleQuantity.value);

  if (!product || quantity <= 0) return;
  if (quantity > product.stock) {
    showToast("No hay stock suficiente para esa venta.");
    return;
  }

  product.stock -= quantity;
  const total = product.price * quantity;
  const profit = (product.price - product.cost) * quantity;

  state.sales.push({
    id: crypto.randomUUID(),
    productId: product.id,
    productName: product.name,
    quantity,
    total,
    profit,
    date: new Date().toISOString(),
  });

  state.movements.push({
    id: crypto.randomUUID(),
    productId: product.id,
    type: "salida",
    quantity,
    note: "Venta",
    date: new Date().toISOString(),
  });

  els.saleForm.reset();
  showToast("Venta registrada.");
  render();
});

els.saleProduct.addEventListener("change", updateSalePreview);
els.saleQuantity.addEventListener("input", updateSalePreview);

els.exportData.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `inventario-abarrotes-${todayKey()}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

els.importData.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;

  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.products) || !Array.isArray(data.movements) || !Array.isArray(data.sales)) {
      throw new Error("Formato invalido");
    }

    state.profile = data.profile || state.profile;
    state.products = data.products;
    state.movements = data.movements;
    state.sales = data.sales;
    showToast("Datos importados.");
    render();
  } catch {
    showToast("No se pudo importar el archivo.");
  } finally {
    event.target.value = "";
  }
});

resetProductForm();
render();
