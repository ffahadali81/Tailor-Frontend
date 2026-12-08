const API = "https://tailor-backend-sjcf.vercel.app";
const money = value => "Rs. " + Number(value || 0).toLocaleString("en-PK", {maximumFractionDigits: 2});
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[ch]));
async function api(path, options = {}) {
  const response = await fetch(API + path, {
    headers: {"Content-Type":"application/json", ...(options.headers || {})},
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Something went wrong.");
  return payload;
}
function statusClass(status) { return String(status || "").toLowerCase().replaceAll(" ", "-"); }

async function loadDashboard() {
  const customerCount = document.getElementById("customerCount");
  if (!customerCount) return;
  try {
    const [customers, orders] = await Promise.all([api("/api/customers"), api("/api/orders")]);
    document.getElementById("customerCount").textContent = customers.length;
    document.getElementById("orderCount").textContent = orders.length;
    document.getElementById("completedCount").textContent =
      orders.filter(o => ["Completed","Delivered"].includes(o.status)).length;
    document.getElementById("salesTotal").textContent =
      money(orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0));
    const body = document.getElementById("recentOrders");
    body.innerHTML = orders.slice(0, 6).map(o => `<tr>
      <td>#${o.order_id}</td><td>${escapeHtml(o.customer_name)}</td>
      <td>${escapeHtml(o.order_date)}</td>
      <td><span class="status ${statusClass(o.status)}">${escapeHtml(o.status)}</span></td>
      <td>${money(o.total_amount)}</td></tr>`).join("") || `<tr><td colspan="5" class="empty">No orders yet.</td></tr>`;
  } catch (error) {
    document.getElementById("notice").textContent = error.message;
  }
}

let customerCache = [];
async function loadCustomers() {
  const rows = document.getElementById("customerRows");
  if (!rows) return;
  try {
    customerCache = await api("/api/customers");
    renderCustomers(customerCache);
    const select = document.getElementById("orderCustomer");
    if (select) select.innerHTML = `<option value="">Choose customer</option>` +
      customerCache.map(c => `<option value="${c.customer_id}">${escapeHtml(c.name)} (${escapeHtml(c.phone)})</option>`).join("");
  } catch (error) { rows.innerHTML = `<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`; }
}
function renderCustomers(customers) {
  const rows = document.getElementById("customerRows");
  if (!rows) return;
  rows.innerHTML = customers.map(c => `<tr>
    <td>#${c.customer_id}</td><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.phone)}</td>
    <td>${escapeHtml(c.email || "—")}</td><td>${c.order_count}</td>
    <td><button class="button danger" data-delete-customer="${c.customer_id}">Delete</button></td>
    </tr>`).join("") || `<tr><td colspan="6" class="empty">No customers found.</td></tr>`;
}
function setupCustomerForm() {
  const form = document.getElementById("customerForm");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.getElementById("formMessage");
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await api("/api/customers", {method:"POST", body:JSON.stringify(data)});
      form.reset(); message.textContent = "Customer saved successfully.";
      await loadCustomers();
    } catch (error) { message.textContent = error.message; }
  });
  document.getElementById("customerRows").addEventListener("click", async event => {
    const button = event.target.closest("[data-delete-customer]");
    if (!button) return;
    if (!confirm("Delete this customer? Related orders may prevent deletion.")) return;
    try { await api(`/api/customers/${button.dataset.deleteCustomer}`, {method:"DELETE"}); await loadCustomers(); }
    catch (error) { alert(error.message); }
  });
  document.getElementById("customerSearch").addEventListener("input", event => {
    const q = event.target.value.toLowerCase();
    renderCustomers(customerCache.filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(q)));
  });
}

async function loadOrders() {
  const rows = document.getElementById("orderRows");
  if (!rows) return;
  try {
    const orders = await api("/api/orders");
    rows.innerHTML = orders.map(o => `<tr>
      <td>#${o.order_id}</td><td>${escapeHtml(o.customer_name)}</td>
      <td>${escapeHtml(o.order_date)}</td><td>${escapeHtml(o.delivery_date || "—")}</td>
      <td>${money(o.total_amount)}</td><td>${money(o.paid_amount)}</td>
      <td><select class="status-select" data-order-status="${o.order_id}">
        ${["Pending","In Progress","Completed","Delivered","Cancelled"].map(s => `<option ${s===o.status?"selected":""}>${s}</option>`).join("")}
      </select></td></tr>`).join("") || `<tr><td colspan="7" class="empty">No orders yet.</td></tr>`;
    rows.addEventListener("change", async event => {
      const select = event.target.closest("[data-order-status]");
      if (!select) return;
      try { await api(`/api/orders/${select.dataset.orderStatus}/status`, {
        method:"PATCH", body:JSON.stringify({status:select.value})
      }); } catch (error) { alert(error.message); }
    }, {once:true});
  } catch (error) { rows.innerHTML = `<tr><td colspan="7">${escapeHtml(error.message)}</td></tr>`; }
}
function setupOrderForm() {
  const form = document.getElementById("orderForm");
  if (!form) return;
  form.elements.order_date.value = new Date().toISOString().slice(0,10);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const f = form.elements;
    const message = document.getElementById("orderMessage");
    const data = {
      customer_id:f.customer_id.value, order_date:f.order_date.value,
      delivery_date:f.delivery_date.value, notes:f.notes.value,
      items:[{dress_type:f.dress_type.value, quantity:f.quantity.value,
              price_per_dress:f.price_per_dress.value}]
    };
    try {
      await api("/api/orders", {method:"POST", body:JSON.stringify(data)});
      message.textContent = "Order created successfully."; form.reset();
      f.order_date.value = new Date().toISOString().slice(0,10);
      await loadOrders(); await loadDashboard();
    } catch (error) { message.textContent = error.message; }
  });
}
document.addEventListener("DOMContentLoaded", () => {
  loadDashboard(); loadCustomers(); loadOrders();
  setupCustomerForm(); setupOrderForm();
});
