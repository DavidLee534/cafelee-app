function buildOrderSummary(order) {
  const firstItem = order.items[0];
  const restCount = order.items.length - 1;
  return restCount > 0
    ? `${firstItem.name} 외 ${restCount}건`
    : firstItem.name;
}

function getOrderItemQuantity(order) {
  return order.items.reduce((total, item) => total + item.quantity, 0);
}

function renderStats() {
  const orders = getOrders();
  const paidOrders = orders.filter((order) => order.status !== "주문취소");
  const totalAmount = paidOrders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0
  );

  document.getElementById("stat-order-count").textContent = `${orders.length}회`;
  document.getElementById("stat-total-amount").textContent = formatPrice(totalAmount);
}

function renderRecentOrders() {
  const listEl = document.getElementById("recent-orders");
  const orders = getOrders().slice(0, 3);

  if (orders.length === 0) {
    listEl.innerHTML = `<p class="empty-state">아직 주문 내역이 없습니다.</p>`;
    return;
  }

  listEl.innerHTML = orders
    .map((order) => {
      const isCancelled = order.status === "주문취소";

      return `
        <article class="order-card glass" data-order-id="${order.id}">
          <div class="order-card-header">
            <span class="order-date">${formatDate(order.orderDate)}</span>
            <span class="status-badge ${isCancelled ? "cancelled" : ""}">${order.status}</span>
          </div>
          <p class="order-id">주문번호 #${order.id}</p>
          <p class="order-summary">${buildOrderSummary(order)}</p>
          <div class="order-footer">
            <span class="item-count">${order.items.length}종 ${getOrderItemQuantity(order)}개</span>
            <span class="order-total">${formatPrice(getOrderTotal(order))}</span>
          </div>
        </article>
      `;
    })
    .join("");

  listEl.querySelectorAll(".order-card").forEach((card) => {
    card.addEventListener("click", () => {
      window.location.href = `../orders/detail.html?id=${card.dataset.orderId}`;
    });
  });
}

renderStats();
renderRecentOrders();
