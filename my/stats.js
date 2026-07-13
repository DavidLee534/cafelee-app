if (!isLoggedIn()) {
  const redirect = encodeURIComponent(location.pathname + location.search);
  window.location.href = `../auth/login.html?redirect=${redirect}`;
  throw new Error("로그인이 필요합니다.");
}

const FALLBACK_CATEGORY = { id: "etc", name: "기타", icon: "📦", color: "#9c8f80" };

let chartView = "donut";

function getPaidOrders() {
  return getOrdersByUser(getCurrentUser().id).filter((order) => order.status !== "주문취소");
}

function getItemCategory(item) {
  const menu = getMenuById(item.menuId);
  if (!menu) return FALLBACK_CATEGORY;
  return CATEGORIES.find((c) => c.id === menu.categoryId) || FALLBACK_CATEGORY;
}

function getMonthlyCategoryStats(year, month) {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  const orders = getPaidOrders().filter((order) => order.orderDate.startsWith(prefix));

  const totals = new Map();
  let total = 0;

  orders.forEach((order) => {
    order.items.forEach((item) => {
      const category = getItemCategory(item);
      const amount = item.price * item.quantity;
      totals.set(category.id, (totals.get(category.id) || 0) + amount);
      total += amount;
    });
  });

  const byCategory = [...totals.entries()]
    .map(([categoryId, amount]) => {
      const category = [...CATEGORIES, FALLBACK_CATEGORY].find((c) => c.id === categoryId);
      return {
        categoryId,
        name: category.name,
        icon: category.icon,
        color: category.color,
        amount,
        percent: total ? amount / total : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  return { total, byCategory };
}

function getYearlyTrend(year) {
  const orders = getPaidOrders().filter((order) => order.orderDate.startsWith(String(year)));

  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const prefix = `${year}-${String(month).padStart(2, "0")}`;
    const amount = orders
      .filter((order) => order.orderDate.startsWith(prefix))
      .reduce((sum, order) => sum + getOrderTotal(order), 0);
    return { month, amount };
  });

  return byMonth;
}

/* ── 월/연 선택기 초기화 ── */
const now = new Date();
const monthInput = document.getElementById("month-input");
monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

const yearSelect = document.getElementById("year-select");
const thisYear = now.getFullYear();
for (let y = thisYear; y >= thisYear - 4; y--) {
  const opt = document.createElement("option");
  opt.value = y;
  opt.textContent = `${y}년`;
  yearSelect.appendChild(opt);
}

/* ── 카테고리 비중 렌더링 ── */
function renderCategoryPanel() {
  const [year, month] = monthInput.value.split("-").map(Number);
  const { total, byCategory } = getMonthlyCategoryStats(year, month);

  const wrapEl = document.getElementById("donut-wrap");
  const rankEl = document.getElementById("rank-list");

  if (!byCategory.length) {
    wrapEl.innerHTML = `<p class="empty-state">해당 월의 주문 내역이 없습니다.</p>`;
    rankEl.innerHTML = "";
    return;
  }

  if (chartView === "donut") {
    let cursor = 0;
    const stops = byCategory
      .map((c) => {
        const start = cursor;
        cursor += c.percent * 100;
        return `${c.color} ${start}% ${cursor}%`;
      })
      .join(", ");

    wrapEl.innerHTML = `
      <div class="donut" style="background: conic-gradient(${stops})">
        <div class="donut-center">
          <span class="donut-center-label">합계</span>
          <span class="donut-center-value">${formatPrice(total)}</span>
        </div>
      </div>`;
  } else {
    wrapEl.innerHTML = `<div class="bar-chart">${byCategory
      .map(
        (c) => `
        <div class="cat-bar-row">
          <span class="cat-bar-label">${c.icon} ${c.name}</span>
          <span class="cat-bar-track"><span class="cat-bar-fill" style="width:${(c.percent * 100).toFixed(1)}%; background:${c.color}"></span></span>
          <span class="cat-bar-amount">${formatPrice(c.amount)}</span>
        </div>`
      )
      .join("")}</div>`;
  }

  rankEl.innerHTML = byCategory
    .map(
      (c) => `
      <li class="rank-item">
        <span class="rank-dot" style="background:${c.color}"></span>
        <span class="rank-name">${c.icon} ${c.name}</span>
        <span class="rank-percent">${Math.round(c.percent * 100)}%</span>
        <span class="rank-amount">${formatPrice(c.amount)}</span>
      </li>`
    )
    .join("");
}

/* ── 월별 지출 추이 렌더링 ── */
function renderTrendPanel() {
  const year = Number(yearSelect.value);
  const byMonth = getYearlyTrend(year);
  const max = Math.max(...byMonth.map((m) => m.amount), 1);

  document.getElementById("trend-chart").innerHTML = byMonth
    .map(
      (m) => `
      <div class="trend-col" title="${m.month}월 ${formatPrice(m.amount)}">
        <div class="trend-bar-track">
          <div class="trend-bar" style="height:${(m.amount / max) * 100}%"></div>
        </div>
        <span class="trend-label">${m.month}월</span>
      </div>`
    )
    .join("");
}

/* ── 이벤트 ── */
monthInput.addEventListener("change", renderCategoryPanel);
yearSelect.addEventListener("change", renderTrendPanel);
document.getElementById("chart-toggle").addEventListener("click", (e) => {
  const btn = e.target.closest(".chart-toggle-btn");
  if (!btn) return;
  document.querySelectorAll(".chart-toggle-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  chartView = btn.dataset.view;
  renderCategoryPanel();
});

/* ── Init ── */
renderCategoryPanel();
renderTrendPanel();
