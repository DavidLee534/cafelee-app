let activeStatus = "all";

function buildOrderSummary(order) {
  const firstItem = order.items[0];
  const restCount = order.items.length - 1;
  return restCount > 0
    ? `${firstItem.name} 외 ${restCount}건`
    : firstItem.name;
}

function renderStatusFilters() {
  const containerEl = document.getElementById("statusFilters");
  const allFilters = ["all", ...ORDER_STATUS_OPTIONS];

  containerEl.innerHTML = allFilters
    .map(
      (status) => `
        <button
          class="filter-btn ${status === activeStatus ? "active" : ""}"
          data-status="${status}"
        >${status === "all" ? "전체" : status}</button>
      `
    )
    .join("");

  containerEl.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStatus = btn.dataset.status;
      renderStatusFilters();
      renderOrderList();
    });
  });
}

function renderOrderList() {
  const listEl = document.getElementById("orderList");
  const emptyEl = document.getElementById("emptyState");
  const keyword = document.getElementById("searchInput").value.trim().toLowerCase();

  const orders = getOrders().filter((order) => {
    const matchesStatus = activeStatus === "all" || order.status === activeStatus;
    const matchesKeyword =
      !keyword ||
      String(order.id).includes(keyword) ||
      order.items.some((item) => item.name.toLowerCase().includes(keyword));
    return matchesStatus && matchesKeyword;
  });

  if (orders.length === 0) {
    listEl.innerHTML = "";
    emptyEl.style.display = "block";
    return;
  }
  emptyEl.style.display = "none";

  listEl.innerHTML = orders
    .map((order) => {
      const isCancelled = order.status === "주문취소";

      return `
        <div class="order-row">
          <span class="order-id"><a href="detail.html?id=${order.id}">#${order.id}</a></span>
          <a class="order-summary" href="detail.html?id=${order.id}">${buildOrderSummary(order)}</a>
          <span class="order-date">${formatDate(order.orderDate)}</span>
          <span class="order-total">${formatPrice(getOrderTotal(order))}</span>
          <select class="status-select ${isCancelled ? "cancelled" : ""}" data-order-id="${order.id}">
            ${ORDER_STATUS_OPTIONS.map(
              (status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`
            ).join("")}
          </select>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("click", (e) => e.stopPropagation());
    select.addEventListener("change", () => {
      updateOrderStatus(select.dataset.orderId, select.value);
      renderOrderList();
    });
  });
}

document.getElementById("searchInput").addEventListener("input", renderOrderList);

renderStatusFilters();
renderOrderList();
