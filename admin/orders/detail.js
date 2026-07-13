function getOrderIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

function renderOrderDetail() {
  const container = document.getElementById("order-detail");
  const orderId = getOrderIdFromUrl();
  const order = getOrderById(orderId);

  if (!order) {
    container.innerHTML = `<p class="empty-state">주문을 찾을 수 없습니다.</p>`;
    return;
  }

  const isCancelled = order.status === "주문취소";

  const itemsHtml = order.items
    .map(
      (item) => `
        <div class="item-row glass">
          <div>
            <p class="item-name">${item.name}${item.temperature ? ` (${item.temperature})` : ""}</p>
            <p class="item-option">${formatPrice(item.price)} × ${item.quantity}개</p>
          </div>
          <span class="item-price">${formatPrice(item.price * item.quantity)}</span>
        </div>
      `
    )
    .join("");

  container.innerHTML = `
    <div class="detail-container">
      <section class="detail-summary glass">
        <div class="order-top">
          <span class="order-date">${formatDate(order.orderDate)}</span>
          <span class="status-badge ${isCancelled ? "cancelled" : ""}">${order.status}</span>
        </div>
        <p class="order-id">주문번호 #${order.id}</p>
      </section>

      <div class="item-list">${itemsHtml}</div>

      <div class="total-bar glass">
        <span class="label">총 결제금액</span>
        <span class="amount">${formatPrice(getOrderTotal(order))}</span>
      </div>

      <div class="status-update glass">
        <span class="label">처리 상태</span>
        <select id="status-select">
          ${ORDER_STATUS_OPTIONS.map(
            (status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`
          ).join("")}
        </select>
        <button class="btn btn-primary btn-sm" id="apply-status-btn">적용하기</button>
      </div>
    </div>
  `;

  document.getElementById("apply-status-btn").addEventListener("click", () => {
    const newStatus = document.getElementById("status-select").value;
    updateOrderStatus(order.id, newStatus);
    renderOrderDetail();
  });
}

renderOrderDetail();
