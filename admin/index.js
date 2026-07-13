function buildOrderSummary(order) {
  const firstItem = order.items[0];
  const restCount = order.items.length - 1;
  return restCount > 0
    ? `${firstItem.name} 외 ${restCount}건`
    : firstItem.name;
}

function renderStats() {
  const orders = getOrders();
  const menus = getStoredMenus();
  const cancelledOrders = orders.filter((order) => order.status === "주문취소");
  const revenue = orders
    .filter((order) => order.status !== "주문취소")
    .reduce((sum, order) => sum + getOrderTotal(order), 0);

  document.getElementById("stat-order-count").textContent = `${orders.length}건`;
  document.getElementById("stat-revenue").textContent = formatPrice(revenue);
  document.getElementById("stat-menu-count").textContent = `${menus.length}개`;
  document.getElementById("stat-cancelled-count").textContent = `${cancelledOrders.length}건`;
}

function renderRecentOrders() {
  const listEl = document.getElementById("recent-order-list");
  const orders = getOrders().slice(0, 5);

  if (orders.length === 0) {
    listEl.innerHTML = `<p class="empty-state">아직 접수된 주문이 없습니다.</p>`;
    return;
  }

  listEl.innerHTML = orders
    .map((order) => {
      const isCancelled = order.status === "주문취소";

      return `
        <div class="recent-order-row" data-order-id="${order.id}">
          <span class="recent-order-id">#${order.id}</span>
          <span class="recent-order-summary">${buildOrderSummary(order)}</span>
          <span class="recent-order-date">${formatDate(order.orderDate)}</span>
          <span class="status-badge ${isCancelled ? "cancelled" : ""}">${order.status}</span>
          <span class="recent-order-total">${formatPrice(getOrderTotal(order))}</span>
        </div>
      `;
    })
    .join("");

  listEl.querySelectorAll(".recent-order-row").forEach((row) => {
    row.addEventListener("click", () => {
      window.location.href = `orders/detail.html?id=${row.dataset.orderId}`;
    });
  });
}

renderStats();
renderRecentOrders();
