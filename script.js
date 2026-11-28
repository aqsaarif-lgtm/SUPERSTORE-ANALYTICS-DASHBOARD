
// ==========================================
// SUPERSTORE ANALYTICS DASHBOARD
// PREMIUM PURPLE EDITION
// ==========================================

const regions = ["Central", "East", "South", "West"];

const categories = [
  "Furniture",
  "Office Supplies",
  "Technology"
];

const segments = [
  "Consumer",
  "Corporate",
  "Home Office"
];

const products = [
  ["Ergonomic Office Chair", "Furniture"],
  ["Modern Desk Lamp", "Furniture"],
  ["Executive Desk", "Furniture"],
  ["Wireless Keyboard", "Technology"],
  ["Laptop Stand", "Technology"],
  ["HD Monitor", "Technology"],
  ["Premium Notebook Set", "Office Supplies"],
  ["Gel Pen Pack", "Office Supplies"],
  ["File Organizer", "Office Supplies"],
  ["Bluetooth Headphones", "Technology"],
  ["Conference Table", "Furniture"],
  ["Printer Paper Box", "Office Supplies"]
];

// ==========================================
// PURPLE CHART THEME
// ==========================================

const PURPLE = {
  dark: "#392052",
  primary: "#7952C8",
  secondary: "#9875DC",
  light: "#B69AE9",
  pale: "#D8C9F4",
  soft: "#EEE7FA",
  green: "#29A982"
};

const purplePalette = [
  "#7952C8",
  "#9875DC",
  "#B69AE9",
  "#4D347D"
];

Chart.defaults.font.family = "DM Sans, sans-serif";
Chart.defaults.color = "#9387A4";

Chart.defaults.plugins.tooltip.backgroundColor = "#28183F";
Chart.defaults.plugins.tooltip.titleColor = "#FFFFFF";
Chart.defaults.plugins.tooltip.bodyColor = "#EEE7FA";
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.cornerRadius = 9;
Chart.defaults.plugins.tooltip.displayColors = true;
Chart.defaults.plugins.tooltip.boxPadding = 5;

// ==========================================
// GENERATE SAMPLE BUSINESS DATA
// ==========================================

const data = [];

for (let i = 0; i < 240; i++) {

  const date = new Date(2025, 0, 1 + ((i * 3) % 365));

  const product =
    products[(i * 7 + Math.floor(i / 5)) % products.length];

  const region =
    regions[(i * 3 + Math.floor(i / 8)) % 4];

  const segment =
    segments[(i * 5 + Math.floor(i / 11)) % 3];

  const units = 1 + ((i * 7) % 14);

  const sales = Math.round(
    (35 + ((i * 37) % 420) + units * 18) * 100
  ) / 100;

  const profit = Math.round(
    sales * (0.08 + ((i * 13) % 19) / 100) * 100
  ) / 100;

  data.push({
    id: `ORD-${1001 + i}`,
    date,
    product: product[0],
    category: product[1],
    region,
    segment,
    units,
    sales,
    profit,
    customer: `Customer ${String(
      1 + (i * 11) % 86
    ).padStart(3, "0")}`
  });
}

// ==========================================
// HELPERS
// ==========================================

const money = value =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);

const number = value =>
  new Intl.NumberFormat("en-US").format(value);

const $ = id => document.getElementById(id);

let revenueChart;
let regionChart;
let categoryChart;

// ==========================================
// FILTER DATA
// ==========================================

function getFilteredData() {

  const period = $("dateFilter").value;
  const region = $("regionFilter").value;
  const category = $("categoryFilter").value;

  let filtered = [...data];

  if (period !== "all") {

    const latest = new Date(
      Math.max(...data.map(item => item.date.getTime()))
    );

    const cutoff = new Date(latest);

    cutoff.setDate(
      cutoff.getDate() - Number(period)
    );

    filtered = filtered.filter(
      item => item.date >= cutoff
    );
  }

  if (region !== "all") {
    filtered = filtered.filter(
      item => item.region === region
    );
  }

  if (category !== "all") {
    filtered = filtered.filter(
      item => item.category === category
    );
  }

  return filtered;
}

// ==========================================
// GROUP DATA
// ==========================================

function groupSum(rows, key, value) {

  return rows.reduce((result, row) => {

    result[row[key]] =
      (result[row[key]] || 0) + row[value];

    return result;

  }, {});
}

// ==========================================
// KPI CARDS
// ==========================================

function updateKPIs(rows) {

  const totalSales = rows.reduce(
    (sum, item) => sum + item.sales, 0
  );

  const totalProfit = rows.reduce(
    (sum, item) => sum + item.profit, 0
  );

  const totalOrders = rows.length;

  const customers = new Set(
    rows.map(item => item.customer)
  ).size;

  $("salesKpi").textContent = money(totalSales);
  $("profitKpi").textContent = money(totalProfit);
  $("ordersKpi").textContent = number(totalOrders);
  $("customersKpi").textContent = number(customers);
}

// ==========================================
// REVENUE CHART - ROYAL PURPLE
// ==========================================

function updateRevenue(rows) {

  const totals = {};

  rows.forEach(item => {

    const key =
      `${item.date.getFullYear()}-${String(
        item.date.getMonth() + 1
      ).padStart(2, "0")}`;

    totals[key] = (totals[key] || 0) + item.sales;

  });

  const labels = Object.keys(totals).sort();

  const values = labels.map(key => totals[key]);

  const prettyLabels = labels.map(key =>
    new Date(
      Number(key.slice(0, 4)),
      Number(key.slice(5)) - 1,
      1
    ).toLocaleString("en-US", {
      month: "short"
    })
  );

  if (revenueChart) revenueChart.destroy();

  const ctx = $("revenueChart").getContext("2d");

  const gradient = ctx.createLinearGradient(
    0, 0, 0, 300
  );

  gradient.addColorStop(
    0, "rgba(121,82,200,0.35)"
  );

  gradient.addColorStop(
    0.55, "rgba(152,117,220,0.14)"
  );

  gradient.addColorStop(
    1, "rgba(182,154,233,0.01)"
  );

  revenueChart = new Chart(ctx, {

    type: "line",

    data: {
      labels: prettyLabels,

      datasets: [{
        label: "Revenue",
        data: values,

        borderColor: PURPLE.primary,
        backgroundColor: gradient,

        fill: true,
        tension: 0.42,

        borderWidth: 3,

        pointRadius: 3,
        pointHoverRadius: 7,

        pointBackgroundColor: "#FFFFFF",
        pointBorderColor: PURPLE.primary,
        pointBorderWidth: 2,

        pointHoverBackgroundColor: PURPLE.primary,
        pointHoverBorderColor: "#FFFFFF",
        pointHoverBorderWidth: 3
      }]
    },

    options: {

      responsive: true,
      maintainAspectRatio: false,

      animation: {
        duration: 1000,
        easing: "easeOutQuart"
      },

      interaction: {
        intersect: false,
        mode: "index"
      },

      plugins: {

        legend: {
          display: false
        },

        tooltip: {
          callbacks: {
            label: context => money(context.raw)
          }
        }
      },

      scales: {

        x: {
          grid: {
            display: false
          },

          ticks: {
            color: "#9B8CAC",
            font: { size: 9 }
          }
        },

        y: {
          beginAtZero: true,

          grid: {
            color: "rgba(121,82,200,0.10)",
            drawBorder: false
          },

          ticks: {
            color: "#9586A8",

            callback: value =>
              "$" + (value / 1000).toFixed(0) + "k"
          }
        }
      }
    }
  });
}

// ==========================================
// REGIONAL SALES - PURPLE DOUGHNUT
// ==========================================

function updateRegions(rows) {

  const totals = groupSum(
    rows, "region", "sales"
  );

  const labels = regions.filter(
    region => totals[region]
  );

  const values = labels.map(
    region => totals[region]
  );

  if (regionChart) regionChart.destroy();

  regionChart = new Chart(
    $("regionChart"), {

      type: "doughnut",

      data: {

        labels,

        datasets: [{

          data: values,

          backgroundColor: purplePalette,

          borderColor: "#FFFFFF",
          borderWidth: 4,

          hoverOffset: 10,
          hoverBorderWidth: 5
        }]
      },

      options: {

        responsive: true,
        maintainAspectRatio: false,

        cutout: "68%",

        animation: {
          animateRotate: true,
          duration: 1000
        },

        plugins: {

          legend: {
            display: false
          },

          tooltip: {

            callbacks: {

              label: context =>
                `${context.label}: ${money(context.raw)}`
            }
          }
        }
      }
    }
  );

  const total = values.reduce(
    (a, b) => a + b, 0
  ) || 1;

  $("regionLegend").innerHTML = labels.map(
    (region, i) => `

      <div class="legend-item">

        <i class="legend-dot"
          style="background:${purplePalette[i]}">
        </i>

        ${region}

        <strong>
          ${Math.round(values[i] / total * 100)}%
        </strong>

      </div>

    `
  ).join("");
}

// ==========================================
// CATEGORY PERFORMANCE - VIOLET BARS
// ==========================================

function updateCategories(rows) {

  const totals = groupSum(
    rows, "category", "sales"
  );

  const labels = categories.filter(
    category => totals[category]
  );

  const categoryColors = [
    "#7952C8",
    "#B69AE9",
    "#4D347D"
  ];

  if (categoryChart) categoryChart.destroy();

  categoryChart = new Chart(
    $("categoryChart"), {

      type: "bar",

      data: {

        labels,

        datasets: [{

          label: "Sales",

          data: labels.map(
            category => totals[category]
          ),

          backgroundColor: categoryColors,

          borderRadius: 8,
          borderSkipped: false,

          maxBarThickness: 35,

          hoverBackgroundColor: [
            "#6742AE",
            "#9875DC",
            "#392052"
          ]
        }]
      },

      options: {

        indexAxis: "y",

        responsive: true,
        maintainAspectRatio: false,

        animation: {
          duration: 850,
          easing: "easeOutQuart"
        },

        plugins: {

          legend: {
            display: false
          },

          tooltip: {

            callbacks: {
              label: context => money(context.raw)
            }
          }
        },

        scales: {

          x: {

            beginAtZero: true,

            grid: {
              color: "rgba(121,82,200,0.10)",
              drawBorder: false
            },

            ticks: {

              color: "#9586A8",

              callback: value =>
                "$" + (value / 1000).toFixed(0) + "k"
            }
          },

          y: {

            grid: {
              display: false
            },

            ticks: {
              color: "#766987",
              font: {
                size: 10,
                weight: "600"
              }
            }
          }
        }
      }
    }
  );
}

// ==========================================
// CUSTOMER SEGMENTS - PURPLE PROGRESS
// ==========================================

function updateSegments(rows) {

  const totals = groupSum(
    rows, "segment", "sales"
  );

  const total = Object.values(totals).reduce(
    (a, b) => a + b, 0
  ) || 1;

  const colors = [
    ["#7952C8", "#B69AE9"],
    ["#9875DC", "#D8C9F4"],
    ["#4D347D", "#9875DC"]
  ];

  $("segmentContent").innerHTML = segments.map(
    (segment, i) => {

      const percentage = Math.round(
        (totals[segment] || 0) / total * 100
      );

      return `

        <div class="segment-item">

          <div class="segment-row">

            <span>${segment}</span>

            <div class="segment-track">

              <div class="segment-fill"

                style="
                  width:${percentage}%;
                  background:linear-gradient(
                    90deg,
                    ${colors[i][0]},
                    ${colors[i][1]}
                  );
                ">
              </div>

            </div>

            <span class="segment-value">
              ${percentage}%
            </span>

          </div>

          <div class="segment-caption">
            ${money(totals[segment] || 0)} in sales
          </div>

        </div>

      `;

    }
  ).join("");
}

// ==========================================
// PRODUCT PERFORMANCE TABLE
// ==========================================

function updateTable(rows) {

  const totals = {};

  rows.forEach(item => {

    const key = item.product;

    if (!totals[key]) {

      totals[key] = {

        product: item.product,
        category: item.category,
        region: item.region,
        units: 0,
        sales: 0,
        profit: 0

      };
    }

    totals[key].units += item.units;
    totals[key].sales += item.sales;
    totals[key].profit += item.profit;

  });

  const list = Object.values(totals)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 8);

  const max = Math.max(
    ...list.map(item => item.sales),
    1
  );

  $("productTable").innerHTML = list.map(
    item => `

      <tr>

        <td>${item.product}</td>

        <td>
          <span class="category-chip">
            ${item.category}
          </span>
        </td>

        <td>${item.region}</td>

        <td>${number(item.units)}</td>

        <td>${money(item.sales)}</td>

        <td class="profit">
          ${money(item.profit)}
        </td>

        <td>

          <div class="performance">

            <span style="
              width:${item.sales / max * 100}%;
              background:linear-gradient(
                90deg,
                #7952C8,
                #B69AE9
              );
            "></span>

          </div>

        </td>

      </tr>

    `
  ).join("") || `
    <tr>
      <td colspan="7">No data found.</td>
    </tr>
  `;

  $("tableCount").textContent =
    `${list.length} products`;

  $("tableSummary").textContent =
    `Showing ${list.length} top products`;
}

// ==========================================
// REFRESH DASHBOARD
// ==========================================

function renderDashboard() {

  const rows = getFilteredData();

  updateKPIs(rows);
  updateRevenue(rows);
  updateRegions(rows);
  updateCategories(rows);
  updateSegments(rows);
  updateTable(rows);
}

// ==========================================
// CSV REPORT EXPORT
// ==========================================

function exportCSV() {

  const rows = getFilteredData();

  const headers = [
    "Order ID",
    "Order Date",
    "Product",
    "Category",
    "Region",
    "Customer Segment",
    "Units",
    "Sales USD",
    "Profit USD",
    "Customer"
  ];

  const csv = [

    headers.join(","),

    ...rows.map(item => [

      item.id,
      item.date.toISOString().slice(0, 10),
      item.product,
      item.category,
      item.region,
      item.segment,
      item.units,
      item.sales.toFixed(2),
      item.profit.toFixed(2),
      item.customer

    ].map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(","))

  ].join("\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "superstore-analytics-report.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// ==========================================
// EVENT LISTENERS
// ==========================================

["dateFilter", "regionFilter", "categoryFilter"]
  .forEach(id => {

    $(id).addEventListener(
      "change",
      renderDashboard
    );

  });

// RESET FILTERS

$("resetBtn").addEventListener("click", () => {

  $("dateFilter").value = "all";
  $("regionFilter").value = "all";
  $("categoryFilter").value = "all";

  renderDashboard();

});

// EXPORT BUTTONS

$("exportBtn").addEventListener(
  "click",
  exportCSV
);

$("sidebarExport").addEventListener(
  "click",
  exportCSV
);

// MOBILE SIDEBAR

$("menuBtn").addEventListener("click", () => {

  $("sidebar").classList.toggle("open");

});

document.addEventListener("click", event => {

  if (
    window.innerWidth <= 800 &&
    !$("sidebar").contains(event.target) &&
    !$("menuBtn").contains(event.target)
  ) {

    $("sidebar").classList.remove("open");

  }

});

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

renderDashboard();

// END

