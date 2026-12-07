
// ==================================
// SHAH MANAGER - MAIN APP
// ==================================

let selectedMenu = [];

// Dashboard buttons

function openPage(pageName) {
  const homeElements = [
    document.querySelector(".welcome"),
    document.querySelector(".stats"),
    document.querySelector(".section-title"),
    document.querySelector(".menu-grid"),
    document.querySelector(".footer")
  ];

  const sections = [
    "newOrderSection",
    "ordersHistorySection",
    "menuSection",
    "stockSection",
    "leftoversSection",
    "expensesSection",
    "expensesHistorySection",
    "reportsSection",
    "cookingSection",
    "shamiCookingSection",
    "settingsSection"
  ];

  // Hide all feature sections
  sections.forEach(id => {
    const section = document.getElementById(id);
    if (section) section.style.display = "none";
  });

  // Home page
  if (pageName.toLowerCase() === "home") {
    homeElements.forEach(element => {
      if (element) element.style.display = "";
    });
    return;
  }

  // Hide dashboard
  homeElements.forEach(element => {
    if (element) element.style.display = "none";
  });

  // Show selected section
  
const show = id => {
  const section = document.getElementById(id);

  if (section) {
    section.style.display = "block";

    if (!section.querySelector(".sectionHomeButton")) {
      const homeButton = document.createElement("button");

      homeButton.className = "sectionHomeButton";
      homeButton.textContent = "🏠 Home";

      homeButton.style.cssText =
        "padding:10px 20px;margin-bottom:15px;background:#14532d;color:white;border:0;border-radius:8px;font-size:15px;";

      homeButton.onclick = () => openPage("Home");

      section.prepend(homeButton);
    }
  }
};


  switch (pageName.toLowerCase()) {
    case "new order":
      show("newOrderSection");
      break;

    case "orders":
      show("ordersHistorySection");
      break;

    case "menu":
      show("menuSection");
      break;

    case "stock":
      show("stockSection");
      break;

    case "leftovers":
      show("leftoversSection");
      break;

    case "expenses":
      show("expensesSection");
      show("expensesHistorySection");
      break;

    case "reports":
      show("reportsSection");
      break;
case "settings":
  show("settingsSection");
  break;
    case "cooking":
  show("cookingSection");
  show("shamiCookingSection");
  break;
  }

  window.scrollTo(0, 0);
}

window.openPage = openPage;

// Hide feature sections when app starts
window.addEventListener("load", () => {
  openPage("Home");
});



// Initial menu
const DEFAULT_MENU = [
  { name: "Chicken Biryani", price: 250 },
  { name: "Shami Kabab", price: 80 },
  { name: "Extra Rice", price: 100 },
  { name: "Raita", price: 40 },
  { name: "Salad", price: 30 },
  { name: "Cold Drinks", price: 80 },
  { name: "Tea", price: 80 }
];


// Save initial menu if database is empty

async function setupMenu() {
  const existing = await ShahDB.getAll("menu");

  for (const item of DEFAULT_MENU) {
    const alreadyExists = existing.some(
      savedItem =>
        savedItem.name.toLowerCase() === item.name.toLowerCase()
    );

    if (!alreadyExists) {
      await ShahDB.add("menu", item);
    }
  }
}

// Show menu in Menu & Prices

async function displayMenu() {
  const items = await ShahDB.getAll("menu");
  const list = document.getElementById("menuList");

  if (!list) return;

  list.innerHTML = "";

  items.forEach(item => {
    const row = document.createElement("div");

    row.style.cssText =
      "display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 0;border-bottom:1px solid #ccc;";

    const name = document.createElement("strong");
    name.textContent = item.name;
    name.style.flex = "1";

    const priceInput = document.createElement("input");
    priceInput.type = "number";
    priceInput.min = "1";
    priceInput.step = "1";
    priceInput.value = item.price;
    priceInput.style.width = "85px";
    priceInput.style.padding = "8px";

    const editButton = document.createElement("button");
    editButton.textContent = "Update";
    editButton.style.cssText =
      "padding:9px;background:#14532d;color:white;border:0;border-radius:5px;";

    editButton.addEventListener("click", async () => {
      const newPrice = Number(priceInput.value);
      const message = document.getElementById("menuMessage");

      if (!Number.isFinite(newPrice) || newPrice <= 0) {
        message.textContent = "Enter a valid price.";
        return;
      }

      try {
        await ShahDB.update("menu", {
          ...item,
          price: newPrice
        });

        message.textContent = item.name + " price updated!";
        await displayMenu();
        await loadOrderMenu();

      } catch (error) {
        message.textContent = "Update error: " + error.message;
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.style.cssText =
      "padding:9px;background:#b91c1c;color:white;border:0;border-radius:5px;";

    deleteButton.addEventListener("click", async () => {
      const message = document.getElementById("menuMessage");

      if (!confirm("Delete " + item.name + " from menu?")) {
        return;
      }

      try {
        await ShahDB.delete("menu", item.id);

        message.textContent = item.name + " deleted!";
        await displayMenu();
        await loadOrderMenu();

      } catch (error) {
        message.textContent = "Delete error: " + error.message;
      }
    });

    row.append(name, priceInput, editButton, deleteButton);
    list.appendChild(row);
  });
}

// Add a new menu item
async function addMenuItem() {
  const name = document.getElementById("newItemName").value.trim();
  const price = Number(document.getElementById("newItemPrice").value);
  const message = document.getElementById("menuMessage");

  if (!name || !Number.isFinite(price) || price <= 0) {
    message.textContent = "Enter valid item name and price.";
    return;
  }

  try {
    await ShahDB.add("menu", { name, price });

    document.getElementById("newItemName").value = "";
    document.getElementById("newItemPrice").value = "";

    message.textContent = "Menu item added successfully!";

    await displayMenu();
    await loadOrderMenu();

  } catch (error) {
    message.textContent = "Error: " + error.message;
  }
}


// Load items for billing

async function loadOrderMenu() {
  selectedMenu = await ShahDB.getAll("menu");

  const container = document.getElementById("menuItems");
  if (!container) return;

  container.innerHTML = "";

  selectedMenu.forEach(item => {
    const row = document.createElement("div");

    row.className = "menu-row";
    row.dataset.id = item.id;
    row.dataset.quantity = "0";

    row.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid #ccc;gap:8px;";

    const name = document.createElement("span");
    name.textContent = item.name + " - Rs. " + item.price;
    name.style.flex = "1";

    const controls = document.createElement("div");
    controls.style.cssText =
      "display:flex;align-items:center;gap:12px;";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.style.cssText =
      "width:38px;height:38px;font-size:22px;background:#b91c1c;color:white;border:0;border-radius:8px;";

    const quantity = document.createElement("strong");
    quantity.textContent = "0";
    quantity.style.minWidth = "18px";
    quantity.style.textAlign = "center";

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.style.cssText =
      "width:38px;height:38px;font-size:22px;background:#14532d;color:white;border:0;border-radius:8px;";

    plus.addEventListener("click", () => {
      let qty = Number(row.dataset.quantity);
      qty++;
      row.dataset.quantity = qty;
      quantity.textContent = qty;
      calculateBill();
    });

    minus.addEventListener("click", () => {
      let qty = Number(row.dataset.quantity);

      if (qty > 0) {
        qty--;
        row.dataset.quantity = qty;
        quantity.textContent = qty;
        calculateBill();
      }
    });

    controls.append(minus, quantity, plus);
    row.append(name, controls);
    container.appendChild(row);
  });
}

// Calculate total bill

function calculateBill() {
  let total = 0;

  document.querySelectorAll("#menuItems .menu-row").forEach(row => {
    const quantity = Number(row.dataset.quantity);

    const item = selectedMenu.find(
      product => product.id === Number(row.dataset.id)
    );

    if (item) {
      total += quantity * item.price;
    }
  });

  document.getElementById("billTotal").textContent = total;

  return total;
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function showReceipt(order, orderId) {
  const receiptArea = document.getElementById("receiptArea");
  const receiptContent = document.getElementById("receiptContent");

  const allSettings = await ShahDB.getAll("settings");
  const settings = allSettings[0] || {};

  const businessName =
    escapeHTML(settings.businessName || "Shah di Biryani");

  const tagline =
    escapeHTML(settings.businessTagline || "Apna Andaaz. Apni Pehchaan.");

  const address =
    escapeHTML(settings.businessAddress || "Haripur, KPK, Pakistan");

  const phone =
    escapeHTML(settings.businessPhone || "");

  const orderDate = new Date(order.date).toLocaleString();

  const itemsHTML = order.items.map(item => `
    <tr>
      <td>${escapeHTML(item.name)}</td>
      <td>${item.quantity}</td>
      <td>Rs. ${item.price}</td>
      <td>Rs. ${item.subtotal}</td>
    </tr>
  `).join("");

  receiptContent.innerHTML = `
    <div style="text-align:center;">
      <h2>${businessName}</h2>
      <p><em>${tagline}</em></p>
      <p>${address}</p>
      ${phone ? `<p>Phone: ${phone}</p>` : ""}
    </div>

    <hr>

    <p><strong>Order Number:</strong> ${orderId}</p>
    <p><strong>Date:</strong> ${orderDate}</p>
    <p><strong>Customer:</strong> ${escapeHTML(order.customer)}</p>
    <p><strong>Order Type:</strong> ${escapeHTML(order.type)}</p>

    <table style="width:100%;border-collapse:collapse;text-align:left;">
      <tr>
        <th>Item</th>
        <th>Qty</th>
        <th>Price</th>
        <th>Total</th>
      </tr>
      ${itemsHTML}
    </table>

    <hr>

    <h3 style="text-align:right;">Grand Total: Rs. ${order.total}</h3>

    <hr>
    <p style="text-align:center;">Thank You! Visit Again.</p>
  `;

  receiptArea.style.display = "block";
  receiptArea.scrollIntoView({ behavior: "smooth" });
}


// Save customer order
async function saveNewOrder() {
  const customer = document.getElementById("customerName").value.trim();
  const type = document.getElementById("orderType").value;
  const message = document.getElementById("orderMessage");

  const items = [];

  document.querySelectorAll("#menuItems .menu-row").forEach(row => {
    const quantity = Number(row.dataset.quantity);

    if (quantity > 0) {
      const item = selectedMenu.find(
        product => product.id === Number(row.dataset.id)
      );

      if (item) {
        items.push({
          name: item.name,
          price: item.price,
          quantity: quantity,
          subtotal: item.price * quantity
        });
      }
    }
  });

  if (items.length === 0) {
    message.textContent = "Please select at least one item.";
    return;
  }

  const total = items.reduce(
    (sum, item) => sum + item.subtotal, 0
  );

  const order = {
    customer: customer || "Walk-in Customer",
    type: type,
    items: items,
    total: total,
    date: new Date().toISOString(),
    status: "Completed"
  };

  try {
    const orderId = await ShahDB.add("orders", order);
await showReceipt(order, orderId);
await displayOrdersHistory();
    await updateDashboard();
    message.textContent =
      "Order saved successfully! Rs. " + total;

    document.getElementById("customerName").value = "";

    document.querySelectorAll("#menuItems .menu-row").forEach(row => {
      row.dataset.quantity = "0";
      row.querySelector("strong").textContent = "0";
    });

    calculateBill();

  } catch (error) {
    message.textContent = "Error: " + error.message;
  }
}
function isToday(dateValue) {
  const date = new Date(dateValue);
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}


async function displayExpenses() {
  const expenses = await ShahDB.getAll("expenses");

  const todayExpenses = expenses.filter(expense =>
    isToday(expense.date)
  );

  const total = todayExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  document.getElementById("todayExpenseTotal").textContent = total;

  document.getElementById("todayExpenseList").innerHTML =
    todayExpenses.map(expense => `
      <div style="padding:10px;margin:8px 0;background:white;border-radius:8px;">
        <strong>Rs. ${Number(expense.amount)}</strong>
        <p>${expense.description || "General Expense"}</p>
      </div>
    `).join("") || "No expenses added today.";
}


async function addExpense() {
  const amountInput = document.getElementById("expenseAmount");
  const descriptionInput = document.getElementById("expenseDescription");
  const message = document.getElementById("expenseMessage");

  const amount = Number(amountInput.value);
  const description = descriptionInput.value.trim();

  if (!amount || amount <= 0) {
    message.textContent = "Please enter a valid amount.";
    return;
  }

  await ShahDB.add("expenses", {
    amount: amount,
    description: description,
    date: new Date().toISOString()
  });

  amountInput.value = "";
  descriptionInput.value = "";

  message.textContent = "Expense successfully added!";

  await displayExpenses();
  await updateDashboard();
  await displayExpensesHistory();
}

async function displayExpensesHistory() {
  const expenses = await ShahDB.getAll("expenses");

  const now = new Date();

  const monthlyExpenses = expenses.filter(expense => {
    const date = new Date(expense.date);

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const monthlyTotal = monthlyExpenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  document.getElementById("monthlyExpenseTotal").textContent =
    monthlyTotal;

  expenses.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const safeText = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  document.getElementById("allExpensesList").innerHTML =
    expenses.map(expense => {
      const date = new Date(expense.date);
      const dateText = date.toLocaleDateString("en-PK");

      return `
        <div style="padding:12px;margin:8px 0;background:white;border-radius:8px;">
          <strong>Rs. ${Number(expense.amount)}</strong>
          <p>${safeText(expense.description || "General Expense")}</p>
          <small>${dateText}</small>
        </div>
      `;
    }).join("") || "No expense records found.";
}

async function displayLeftovers() {
  const leftovers = await ShahDB.getAll("leftovers");

  const todayLeftovers = leftovers.filter(item =>
    isToday(item.date)
  );

  const totalPlates = todayLeftovers.reduce(
    (sum, item) => sum + Number(item.plates || 0),
    0
  );

  document.getElementById("todayLeftoverTotal").textContent =
    totalPlates;

  document.getElementById("todayLeftoverList").innerHTML =
    todayLeftovers.map(item => `
      <div style="padding:12px;margin:8px 0;background:white;border-radius:8px;">
        <strong>${item.food}</strong>
        <p>${Number(item.plates)} Plates</p>
      </div>
    `).join("") || "No leftovers recorded today.";
}


async function addLeftover() {
  const food = document.getElementById("leftoverFood").value;
  const platesInput = document.getElementById("leftoverPlates");
  const message = document.getElementById("leftoverMessage");

  const plates = Number(platesInput.value);

  if (!Number.isInteger(plates) || plates <= 0) {
    message.textContent = "Please enter valid number of plates.";
    return;
  }

  await ShahDB.add("leftovers", {
    food: food,
    plates: plates,
    date: new Date().toISOString()
  });

  platesInput.value = "";
  message.textContent = "Leftovers successfully saved!";

  await displayLeftovers();
  await updateDashboard();
}

async function generateReport() {
  console.log("GENERATE REPORT FUNCTION STARTED");
  const period = document.getElementById("reportPeriod").value;

  const orders = await ShahDB.getAll("orders");
  const expenses = await ShahDB.getAll("expenses");
  const leftovers = await ShahDB.getAll("leftovers");
  const cookingCosts = await ShahDB.getAll("cookingCosts");

  const now = new Date();
  let startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);

  if (period === "weekly") {
    const day = startDate.getDay();
    const difference = day === 0 ? 6 : day - 1;
    startDate.setDate(startDate.getDate() - difference);
  }

  if (period === "monthly") {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  function isInPeriod(item) {
    const date = new Date(item.date);
    return !isNaN(date.getTime()) &&
      date >= startDate && date <= now;
  }

  const periodOrders = orders.filter(isInPeriod);
  const periodExpenses = expenses.filter(isInPeriod);
  const periodLeftovers = leftovers.filter(isInPeriod);
  const periodCookingCosts = cookingCosts.filter(isInPeriod);

  const totalSales = periodOrders.reduce(
    (sum, item) => sum + Number(item.total || 0), 0
  );

  const totalExpenses = periodExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalIngredientCost = periodCookingCosts.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const totalProfit =
    totalSales - totalExpenses - totalIngredientCost;

  const totalLeftoverPlates = periodLeftovers.reduce(
    (sum, item) => sum + Number(item.plates || 0), 0
  );

  const periodName = {
    daily: "Today's Report",
    weekly: "This Week's Report",
    monthly: "This Month's Report"
  };

  document.getElementById("reportResults").innerHTML = `
    <h3>${periodName[period]}</h3>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Total Sales</p>
      <h2>Rs. ${totalSales.toFixed(2)}</h2>
    </div>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Total Orders</p>
      <h2>${periodOrders.length}</h2>
    </div>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Other Expenses</p>
      <h2>Rs. ${totalExpenses.toFixed(2)}</h2>
    </div>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Ingredient Cost</p>
      <h2>Rs. ${totalIngredientCost.toFixed(2)}</h2>
    </div>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Net Profit</p>
      <h2>Rs. ${totalProfit.toFixed(2)}</h2>
    </div>

    <div style="padding:12px;background:white;border-radius:8px;margin:8px 0;">
      <p>Leftover Plates</p>
      <h2>${totalLeftoverPlates}</h2>
    </div>
  `;

  // Prepare graph labels
const labels = [];
  const salesData = [];
  const profitData = [];
  const bucketKeys = [];
  
  

  if (period === "daily") {
    for (let hour = 0; hour < 24; hour++) {
      labels.push(String(hour).padStart(2, "0") + ":00");
      bucketKeys.push(String(hour));
    }
  } else {
    const days = period === "weekly"
      ? 7
      : now.getDate();

    for (let i = 0; i < days; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      labels.push(
        date.toLocaleDateString("en", {
          day: "numeric",
          month: "short"
        })
      );

      bucketKeys.push(
        date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0")
      );
    }
  }

  function getBucket(date) {
    if (period === "daily") {
      return String(date.getHours());
    }

    return (
      date.getFullYear() + "-" +
      String(date.getMonth() + 1).padStart(2, "0") + "-" +
      String(date.getDate()).padStart(2, "0")
    );
  }

  for (const key of bucketKeys) {
    const bucketOrders = periodOrders.filter(item =>
      getBucket(new Date(item.date)) === key
    );

    const bucketExpenses = periodExpenses.filter(item =>
      getBucket(new Date(item.date)) === key
    );

    const bucketCosts = periodCookingCosts.filter(item =>
      getBucket(new Date(item.date)) === key
    );

    const sales = bucketOrders.reduce(
      (sum, item) => sum + Number(item.total || 0), 0
    );

    const expensesTotal = bucketExpenses.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );

    const ingredientsTotal = bucketCosts.reduce(
      (sum, item) => sum + Number(item.amount || 0), 0
    );

    salesData.push(sales);
    profitData.push(sales - expensesTotal - ingredientsTotal);
  }
  console.log("REACHED FINAL LABELS");
console.log("Final Labels:", labels);
console.log("Final Sales Data:", salesData);
console.log("Final Profit Data:", profitData);
  // Draw graph
  const canvas = document.getElementById("salesProfitChart");
  if (!canvas) {
  console.error("ERROR: Chart canvas not found!");
  return;
  }
console.log("REACHED CHART SECTION");
  console.log("Chart canvas:", canvas);
console.log("Canvas context:", canvas?.getContext("2d"));
  console.log("Canvas ID:", canvas?.id);
console.log("Canvas is HTML element:", canvas instanceof HTMLCanvasElement);
  if (typeof Chart === "undefined") {
    console.error("Chart.js library not loaded.");
    return;
  }
  console.log("CHART LIBRARY AVAILABLE");
  // Destroy previous chart if it exists
  /*if (window.salesProfitChart) {
    window.salesProfitChart.destroy();
  }*/
console.log("Graph Labels:", labels);
console.log("Sales Data:", salesData);
console.log("Profit Data:", profitData);
  const ctx = canvas.getContext("2d");
  alert("Canvas context successfully created!");
  console.log("CONTEXT READY");
console.log("CHART CONSTRUCTOR:", Chart);
  console.log("BEFORE NEW CHART");
  window.salesProfitChart = new Chart(ctx, {
    type: "line",

    data: {
      labels: labels,

      datasets: [
        {
          label: "Sales (Rs.)",
          data: salesData,
          borderWidth: 2,
          tension: 0.3,
          fill: false
        },
        {
          label: "Net Profit (Rs.)",
          data: profitData,
          borderWidth: 2,
          tension: 0.3,
          fill: false
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: true
        }
      },

      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: "Amount (Rs.)"
          }
        }
      }
    }
  });
  console.log("AFTER NEW CHART");
}


async function displayStock() {
  const stock = await ShahDB.getAll("stock");
  const stockList = document.getElementById("stockList");

  if (!stockList) return;

  if (stock.length === 0) {
    stockList.innerHTML = "No stock records yet.";
    return;
  }

  stockList.innerHTML = stock.map(item => `
    <div style="padding:12px;margin:8px 0;background:white;border-radius:8px;border:1px solid #ddd;">

      <strong>${escapeHTML(item.name)}</strong>

      <p>Quantity: ${item.quantity} ${escapeHTML(item.unit)}</p>

      <p>Purchase Cost: Rs. ${Number(item.cost).toFixed(2)}</p>

      <button onclick="editStock(${item.id})"
        style="padding:8px;background:#14532d;color:white;border:0;border-radius:5px;">
        Edit
      </button>

      <button onclick="deleteStock(${item.id})"
        style="padding:8px;background:#b91c1c;color:white;border:0;border-radius:5px;">
        Delete
      </button>

    </div>
  `).join("");
}

async function editStock(id) {
  try {
    const item = await ShahDB.get("stock", id);

    if (!item) {
      alert("Stock item not found.");
      return;
    }

    const newQuantity = prompt(
      "Enter new quantity (" + item.unit + "):",
      item.quantity
    );

    if (newQuantity === null) return;

    const quantity = Number(newQuantity);

    if (!Number.isFinite(quantity) || quantity < 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    const newCost = prompt(
      "Enter total purchase cost (Rs.):",
      item.cost
    );

    if (newCost === null) return;

    const cost = Number(newCost);

    if (!Number.isFinite(cost) || cost < 0) {
      alert("Please enter a valid cost.");
      return;
    }

    item.quantity = quantity;
    item.cost = cost;
    item.date = new Date().toISOString();

    await ShahDB.update("stock", item);

    await displayStock();

    alert("Stock updated successfully!");

  } catch (error) {
    alert("Edit Error: " + error.message);
  }
}

async function deleteStock(id) {
  const confirmDelete = confirm(
    "Are you sure you want to delete this stock item?"
  );

  if (!confirmDelete) return;

  try {
    await ShahDB.delete("stock", id);

    await displayStock();

    alert("Stock item deleted successfully!");

  } catch (error) {
    alert("Delete Error: " + error.message);
  }
}

async function addStock() {
  const nameInput = document.getElementById("stockName");
  const customNameInput =
    document.getElementById("customStockName");
  const quantityInput =
    document.getElementById("stockQuantity");
  const unitInput =
    document.getElementById("stockUnit");
  const costInput =
    document.getElementById("stockCost");
  const message =
    document.getElementById("stockMessage");

  const selectedName = nameInput.value;
  const name = selectedName === "Other"
    ? customNameInput.value.trim()
    : selectedName;

  const quantity = Number(quantityInput.value);
  const unit = unitInput.value.trim();
  const cost = Number(costInput.value);

  if (!name || !unit ||
      !Number.isFinite(quantity) || quantity <= 0 ||
      !Number.isFinite(cost) || cost < 0) {
    message.textContent =
      "Please enter valid stock details.";
    return;
  }

  try {
    const allStock = await ShahDB.getAll("stock");

    const existing = allStock.find(item =>
      item.name.trim().toLowerCase() ===
      name.toLowerCase()
    );

    if (existing && existing.unit !== unit) {
      message.textContent =
        "This item already exists with unit " +
        existing.unit + ". Please use the same unit.";
      return;
    }

    if (existing) {
      existing.quantity =
        Number(existing.quantity) + quantity;

      existing.cost =
        Number(existing.cost) + cost;

      existing.date = new Date().toISOString();

      await ShahDB.update("stock", existing);

      message.textContent =
        "Stock updated! New total: " +
        existing.quantity + " " + unit;

    } else {
      await ShahDB.add("stock", {
        name: name,
        quantity: quantity,
        unit: unit,
        cost: cost,
        date: new Date().toISOString()
      });

      message.textContent = "New stock item saved!";
    }

    nameInput.value = "";
    customNameInput.value = "";
    customNameInput.style.display = "none";
    unitInput.value = "kg";
    unitInput.readOnly = true;
    quantityInput.value = "";
    costInput.value = "";

    await displayStock();

  } catch (error) {
    message.textContent =
      "Error: " + error.message;
  }
}

const BASE_RECIPE = [
  { name: "Rice", quantity: 5, unit: "kg" },
  { name: "Chicken", quantity: 6, unit: "kg" },
  { name: "Cooking Oil", quantity: 1, unit: "litre" },
  { name: "Dahi", quantity: 0.25, unit: "kg" },
  { name: "Piyaz", quantity: 1.5, unit: "kg" },
  { name: "Tomato", quantity: 2, unit: "kg" },
  { name: "Adrak-Lehsan Paste", quantity: 0.25, unit: "kg" },
  { name: "Biryani Masala", quantity: 0.5, unit: "kg" },
  { name: "Whole Spices", quantity: 0.2, unit: "kg" }
];
const SHAMI_BASE_RECIPE = [
  { name: "Chicken", quantity: 1, unit: "kg" },
  { name: "Dal Channa", quantity: 1, unit: "kg" },
  { name: "Shami Kabab Masala", quantity: 0.1, unit: "kg" }
];

let calculatedShamiRecipe = null;
let shamiCookingInProgress = false;

async function calculateRecipe() {
  const rice = Number(
    document.getElementById("cookingRice").value
  );

  const results = document.getElementById("recipeResults");
  const confirmButton =
    document.getElementById("confirmCookingBtn");
  const message =
    document.getElementById("cookingMessage");

  confirmButton.disabled = true;
  message.textContent = "";

  if (!Number.isFinite(rice) || rice <= 0) {
    results.textContent = "Please enter valid rice quantity.";
    return;
  }

  try {
    const factor = rice / 5;

    const calculated = BASE_RECIPE.map(item => ({
      name: item.name,
      quantity: item.quantity * factor,
      unit: item.unit
    }));

    const allStock = await ShahDB.getAll("stock");

    let shortageFound = false;

    const stockCheck = calculated.map(item => {
      const stockItem = allStock.find(stock =>
        stock.name.trim().toLowerCase() ===
          item.name.toLowerCase() &&
        stock.unit === item.unit
      );

      const available = stockItem
        ? Number(stockItem.quantity)
        : 0;

      const shortage = available < item.quantity;

      if (shortage) {
        shortageFound = true;
      }

      return {
        ...item,
        available: available,
        shortage: shortage
      };
    });

    results.innerHTML = `
      <h3>Recipe & Stock Availability</h3>

      ${stockCheck.map(item => `
        <p>
          <strong>${item.name}:</strong><br>
          Required: ${Number(item.quantity.toFixed(3))}
          ${item.unit}<br>
          Available: ${Number(item.available.toFixed(3))}
          ${item.unit}<br>
          <strong style="color:${item.shortage ? 'red' : 'green'}">
            ${item.shortage ? 'Stock Shortage!' : 'Available'}
          </strong>
        </p>
        <hr>
      `).join("")}
    `;

    window.calculatedRecipe = calculated;

    if (shortageFound) {
      confirmButton.disabled = true;
      message.textContent =
        "Cooking cannot be confirmed. Please purchase missing stock.";
    } else {
      confirmButton.disabled = false;
      message.textContent =
        "All ingredients are available. You can confirm cooking.";
    }

  } catch (error) {
    results.textContent = "Error checking stock: " + error.message;
    confirmButton.disabled = true;
  }
}

const INGREDIENT_UNITS = {
  "Rice": "kg",
  "Chicken": "kg",
  "Cooking Oil": "litre",
  "Dahi": "kg",
  "Piyaz": "kg",
  "Tomato": "kg",
  "Adrak-Lehsan Paste": "kg",
  "Biryani Masala": "kg",
  "Whole Spices": "kg",
  "Dal Channa": "kg",
  "Sugar": "kg",
  "Shami Kabab Masala": "kg"
};


function updateStockUnit() {
  const name = document.getElementById("stockName").value;
  const unit = document.getElementById("stockUnit");
  const customName =
    document.getElementById("customStockName");

  if (name === "Other") {
    customName.style.display = "block";
    customName.value = "";
    unit.readOnly = false;
    unit.value = "";
    unit.placeholder = "Enter unit (kg, litre, pieces, packet)";
  } else {
    customName.style.display = "none";
    customName.value = "";
    unit.readOnly = true;
    unit.value = INGREDIENT_UNITS[name] || "kg";
    unit.placeholder = "";
  }
}

let cookingInProgress = false;
async function calculateShamiRecipe() {
  const count = Number(
    document.getElementById("shamiKababCount").value
  );

  const results =
    document.getElementById("shamiRecipeResults");

  const confirmButton =
    document.getElementById("confirmShamiCookingBtn");

  const message =
    document.getElementById("shamiCookingMessage");

  confirmButton.disabled = true;
  calculatedShamiRecipe = null;
  message.textContent = "";

  if (!Number.isInteger(count) || count <= 0) {
    results.textContent =
      "Please enter a valid whole number of kabab.";
    return;
  }

  try {
    const factor = count / 50;

    const calculated = SHAMI_BASE_RECIPE.map(item => ({
      name: item.name,
      quantity: item.quantity * factor,
      unit: item.unit
    }));

    const allStock = await ShahDB.getAll("stock");

    let shortageFound = false;

    const stockCheck = calculated.map(item => {
      const stockItem = allStock.find(stock =>
        stock.name.trim().toLowerCase() ===
          item.name.toLowerCase() &&
        stock.unit === item.unit
      );

      const available = stockItem
        ? Number(stockItem.quantity)
        : 0;

      const shortage = available < item.quantity;

      if (shortage) shortageFound = true;

      return {
        ...item,
        available: available,
        shortage: shortage
      };
    });

    results.innerHTML = `
      <h3>Shami Kabab Recipe & Stock</h3>

      ${stockCheck.map(item => `
        <p>
          <strong>${item.name}:</strong><br>
          Required: ${Number(item.quantity.toFixed(3))}
          ${item.unit}<br>
          Available: ${Number(item.available.toFixed(3))}
          ${item.unit}<br>
          <strong style="color:${item.shortage ? 'red' : 'green'}">
            ${item.shortage ? 'Stock Shortage!' : 'Available'}
          </strong>
        </p>
        <hr>
      `).join("")}
    `;

    calculatedShamiRecipe = calculated;

    if (shortageFound) {
      message.textContent =
        "Cooking cannot be confirmed. Please purchase missing stock.";
    } else {
      confirmButton.disabled = false;
      message.textContent =
        "All ingredients are available. You can confirm cooking.";
    }

  } catch (error) {
    results.textContent =
      "Error checking stock: " + error.message;
  }
}

async function deductCookingStock(recipe, message, button) {
  const allStock = await ShahDB.getAll("stock");
  const updates = [];
  let totalIngredientCost = 0;

  // First check all ingredients and calculate costs
  for (const item of recipe) {
    const stockItem = allStock.find(stock =>
      stock.name.trim().toLowerCase() ===
        item.name.trim().toLowerCase() &&
      stock.unit === item.unit
    );

    if (!stockItem ||
        Number(stockItem.quantity) < item.quantity) {
      throw new Error("Insufficient stock for " + item.name);
    }

    const oldQuantity = Number(stockItem.quantity);
    const oldCost = Number(stockItem.cost || 0);

    const unitCost = oldQuantity > 0
      ? oldCost / oldQuantity
      : 0;

    const usedCost = unitCost * item.quantity;

    totalIngredientCost += usedCost;

    updates.push({
      ...stockItem,
      quantity: oldQuantity - item.quantity,
      cost: Math.max(0, oldCost - usedCost)
    });
  }

  // Deduct stock
  for (const item of updates) {
    await ShahDB.update("stock", item);
  }

  await displayStock();

  return totalIngredientCost;
}


async function confirmCooking() {
  if (cookingInProgress) return;

  const button = document.getElementById("confirmCookingBtn");
  const message = document.getElementById("cookingMessage");
  const recipe = window.calculatedRecipe;

  if (!recipe || recipe.length === 0) {
    message.textContent = "Please calculate the recipe first.";
    return;
  }

  cookingInProgress = true;
  if (button) button.disabled = true;

  try {
    const ingredientCost = await deductCookingStock(
      recipe,
      message,
      button
    );

    await ShahDB.add("cookingCosts", {
      type: "Biryani",
      amount: ingredientCost,
      date: new Date().toISOString()
    });

    message.textContent =
      "Biryani cooking confirmed! Stock deducted. Ingredient cost saved: Rs. " +
      ingredientCost.toFixed(2);

    document.getElementById("recipeResults").innerHTML = "";
    document.getElementById("cookingRice").value = "";
    window.calculatedRecipe = null;

  } catch (error) {
    message.textContent =
      "Cooking not completed: " + error.message;
  } finally {
    cookingInProgress = false;
    if (button) button.disabled = false;
  }
}

async function confirmShamiCooking() {
  if (shamiCookingInProgress) return;

  const button =
    document.getElementById("confirmShamiCookingBtn");
  const message =
    document.getElementById("shamiCookingMessage");

  if (!calculatedShamiRecipe ||
      calculatedShamiRecipe.length === 0) {
    message.textContent = "Please calculate the recipe first.";
    return;
  }

  shamiCookingInProgress = true;
  if (button) button.disabled = true;

  try {
    const ingredientCost = await deductCookingStock(
      calculatedShamiRecipe,
      message,
      button
    );

    await ShahDB.add("cookingCosts", {
      type: "Shami Kabab",
      amount: ingredientCost,
      date: new Date().toISOString()
    });

    message.textContent =
      "Shami Kabab cooking confirmed! Stock deducted. Ingredient cost saved: Rs. " +
      ingredientCost.toFixed(2);

    document.getElementById("shamiRecipeResults").innerHTML = "";
    document.getElementById("shamiKababCount").value = "";
    calculatedShamiRecipe = null;

  } catch (error) {
    message.textContent =
      "Cooking not completed: " + error.message;
  } finally {
    shamiCookingInProgress = false;
    if (button) button.disabled = false;
  }
}

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
}

async function loadTheme() {
  const allSettings = await ShahDB.getAll("settings");
  const saved = allSettings[0] || {};

  const theme = saved.theme || "light";

  const themeSelect = document.getElementById("appTheme");

  if (themeSelect) {
    themeSelect.value = theme;
  }

  applyTheme(theme);
}

async function loadSettings() {
  const allSettings = await ShahDB.getAll("settings");
  const saved = allSettings[0] || {};

  document.getElementById("businessName").value =
    saved.businessName || "Shah di Biryani";

  document.getElementById("businessTagline").value =
    saved.businessTagline || "Apna Andaaz. Apni Pehchaan.";
const headerName = document.getElementById("headerBusinessName");
const headerTagline = document.getElementById("headerTagline");

if (headerName) {
  headerName.textContent =
    saved.businessName || "Shah di Biryani";
}

if (headerTagline) {
  headerTagline.textContent =
    saved.businessTagline || "Apna Andaaz. Apni Pehchaan.";
}
  document.getElementById("businessAddress").value =
    saved.businessAddress || "";

  document.getElementById("businessPhone").value =
    saved.businessPhone || "";
}
async function createBackup() {
  const stores = [
    "orders",
    "menu",
    "expenses",
    "stock",
    "leftovers",
    "settings",
    "cookingCosts"
  ];

  try {
    const backup = {
      app: "SHAH MANAGER",
      version: 1,
      date: new Date().toISOString(),
      data: {}
    };

    for (const store of stores) {
      backup.data[store] = await ShahDB.getAll(store);
    }

    const file = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SHAH_MANAGER_BACKUP.json";
    link.click();

    URL.revokeObjectURL(url);

    document.getElementById("backupMessage").textContent =
      "Backup downloaded successfully!";

  } catch (error) {
    document.getElementById("backupMessage").textContent =
      "Backup Error: " + error.message;
  }
}
async function restoreBackup(file) {
  const message =
    document.getElementById("backupMessage");

  try {
    const text = await file.text();
    const backup = JSON.parse(text);

    if (
      backup.app !== "SHAH MANAGER" ||
      !backup.data
    ) {
      throw new Error("Invalid backup file.");
    }

    const stores = [
      "orders",
      "menu",
      "expenses",
      "stock",
      "leftovers",
      "settings",
      "cookingCosts"
    ];

    for (const store of stores) {
      if (!Array.isArray(backup.data[store])) {
        throw new Error("Backup data is incomplete.");
      }
    }

    const confirmed = confirm(
      "Restore backup? Current app data will be replaced."
    );

    if (!confirmed) return;

    for (const store of stores) {
      const records = backup.data[store];

      await ShahDB.run(
        store,
        "readwrite",
        (objectStore) => {
          objectStore.clear();

          records.forEach((record) => {
            objectStore.put(record);
          });

          return objectStore.getAll();
        }
      );
    }

    message.textContent =
      "Backup restored successfully! Please refresh the app.";

  } catch (error) {
    message.textContent =
      "Restore Error: " + error.message;
  }
}
async function savePin() {
  const pinInput = document.getElementById("appPin");
  const message = document.getElementById("pinMessage");

  const pin = pinInput.value.trim();

  if (!/^\d{4}$/.test(pin)) {
    message.textContent = "Please enter exactly 4 digits.";
    message.style.color = "red";
    return;
  }

  try {
    const allSettings = await ShahDB.getAll("settings");
    const existing = allSettings[0];

    const newSettings = {
      ...(existing || {}),
      appPin: pin
    };

    if (existing) {
      await ShahDB.update("settings", newSettings);
    } else {
      await ShahDB.add("settings", newSettings);
    }

    pinInput.value = "";
    message.textContent = "PIN saved successfully!";
    message.style.color = "green";

  } catch (error) {
    message.textContent = "Error: " + error.message;
    message.style.color = "red";
  }
}
async function removePin() {
  const message =
    document.getElementById("pinMessage");

  const confirmed = confirm(
    "Are you sure you want to remove PIN security?"
  );

  if (!confirmed) return;

  try {
    const allSettings =
      await ShahDB.getAll("settings");

    const existing = allSettings[0];

    if (!existing || !existing.appPin) {
      message.textContent = "No PIN is currently set.";
      return;
    }

    const updatedSettings = { ...existing };

    delete updatedSettings.appPin;

    await ShahDB.update("settings", updatedSettings);

    message.textContent =
      "PIN removed successfully!";

    message.style.color = "green";

  } catch (error) {
    message.textContent =
      "Error: " + error.message;

    message.style.color = "red";
  }
}
async function saveSettings() {
  const message = document.getElementById("settingsMessage");

  const newSettings = {
    businessName: document.getElementById("businessName").value.trim(),
    businessTagline: document.getElementById("businessTagline").value.trim(),
    businessAddress: document.getElementById("businessAddress").value.trim(),
    businessPhone: document.getElementById("businessPhone").value.trim(),
    theme: document.getElementById("appTheme").value
  };

  try {
    const allSettings = await ShahDB.getAll("settings");
    const existing = allSettings[0];

    if (existing) {
      await ShahDB.update("settings", {
        ...existing,
        ...newSettings
      });
    } else {
      await ShahDB.add("settings", newSettings);
    }

    applyTheme(newSettings.theme);

    message.textContent = "Settings saved successfully!";
    message.style.color = "green";

  } catch (error) {
    message.textContent = "Error: " + error.message;
    message.style.color = "red";
  }
}
async function initializePinLock() {
  const allSettings = await ShahDB.getAll("settings");
  const saved = allSettings[0] || {};

  const lockScreen =
    document.getElementById("pinLockScreen");

  const unlockBtn =
    document.getElementById("unlockBtn");

  const loginPin =
    document.getElementById("loginPin");

  const message =
    document.getElementById("loginMessage");

  if (!saved.appPin) {
    lockScreen.style.display = "none";
    return;
  }

  lockScreen.style.display = "flex";

  unlockBtn.addEventListener("click", () => {
    if (loginPin.value === saved.appPin) {
      lockScreen.style.display = "none";
      loginPin.value = "";
    } else {
      message.textContent = "Incorrect PIN! Try again.";
      loginPin.value = "";
    }
  });
}
// Start application

async function startApp() {
  try {
    await ShahDB.init();
    await initializePinLock();
    const savePinBtn =
  document.getElementById("savePinBtn");

if (savePinBtn) {
  savePinBtn.addEventListener(
    "click",
    savePin
  );
}
    const removePinBtn =
  document.getElementById("removePinBtn");

if (removePinBtn) {
  removePinBtn.addEventListener(
    "click",
    removePin
  );
}
    await loadSettings();
    await loadTheme();

    const saveSettingsBtn =
      document.getElementById("saveSettingsBtn");

    if (saveSettingsBtn) {
      saveSettingsBtn.addEventListener("click", saveSettings);
    }
const backupBtn =
  document.getElementById("backupBtn");

if (backupBtn) {
  backupBtn.addEventListener(
    "click",
    createBackup
  );
}
    const restoreBtn =
  document.getElementById("restoreBtn");

const restoreFile =
  document.getElementById("restoreFile");

if (restoreBtn && restoreFile) {
  restoreBtn.addEventListener("click", () => {
    restoreFile.click();
  });

  restoreFile.addEventListener("change", async () => {
    const file = restoreFile.files[0];

    if (file) {
      await restoreBackup(file);
      restoreFile.value = "";
    }
  });
}
    await setupMenu();
    await displayMenu();
    await loadOrderMenu();
    await displayOrdersHistory();
    await updateDashboard();

    const addButton = document.getElementById("addMenuBtn");

    if (addButton) {
      addButton.addEventListener("click", addMenuItem);
    }

    const saveButton = document.getElementById("saveOrderBtn");

    if (saveButton) {
      saveButton.addEventListener("click", saveNewOrder);
    }

    const expenseButton = document.getElementById("addExpenseBtn");

    if (expenseButton) {
      expenseButton.addEventListener("click", addExpense);
    }

    await displayExpenses();
    await displayExpensesHistory();
    await displayLeftovers();
    await displayStock();

    const reportButton =
      document.getElementById("generateReportBtn");

    if (reportButton) {
      reportButton.addEventListener("click", generateReport);
    }

    const leftoverButton =
      document.getElementById("saveLeftoverBtn");

    if (leftoverButton) {
      leftoverButton.addEventListener("click", addLeftover);
    }

    const stockButton =
      document.getElementById("addStockBtn");

    if (stockButton) {
      stockButton.addEventListener("click", addStock);
    }

    const calculateRecipeBtn =
      document.getElementById("calculateRecipeBtn");

    const calculateShamiRecipeBtn =
      document.getElementById("calculateShamiRecipeBtn");

    if (calculateShamiRecipeBtn) {
      calculateShamiRecipeBtn.addEventListener(
        "click",
        calculateShamiRecipe
      );
    }

    const confirmShamiCookingBtn =
      document.getElementById("confirmShamiCookingBtn");

    if (confirmShamiCookingBtn) {
      confirmShamiCookingBtn.addEventListener(
        "click",
        confirmShamiCooking
      );
    }

    if (calculateRecipeBtn) {
      calculateRecipeBtn.addEventListener(
        "click",
        calculateRecipe
      );
    }

    const confirmCookingBtn =
      document.getElementById("confirmCookingBtn");

    if (confirmCookingBtn) {
      confirmCookingBtn.addEventListener(
        "click",
        confirmCooking
      );
    }

    const stockNameInput =
      document.getElementById("stockName");

    if (stockNameInput) {
      stockNameInput.addEventListener(
        "change",
        updateStockUnit
      );
    }

    const printButton =
      document.getElementById("printReceiptBtn");

    if (printButton) {
      printButton.addEventListener("click", () => {
        const receipt =
          document.getElementById("receiptContent").innerHTML;

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
          alert("Please allow pop-ups to print the receipt.");
          return;
        }

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>SHAH DI BIRYANI Receipt</title>
            <style>
              @page {
                size: 80mm auto;
                margin: 3mm;
              }

              body {
                width: 74mm;
                margin: 0 auto;
                padding: 0;
                font-family: Arial, sans-serif;
                font-size: 12px;
                color: black;
              }

              table {
                width: 100%;
                border-collapse: collapse;
                font-size: 10px;
              }

              th, td {
                padding: 4px 2px;
                text-align: left;
                border-bottom: 1px solid #ccc;
              }

              h2, h3, p {
                margin: 7px 0;
              }

              @media print {
                body {
                  width: 74mm;
                }
              }
            </style>
          </head>
          <body>
            ${receipt}
            <script>
              window.onload = function() {
                window.print();
              };
            <\/script>
          </body>
          </html>
        `);

        printWindow.document.close();
      });
    }

    const refreshHistoryButton =
      document.getElementById("refreshExpensesBtn");

    if (refreshHistoryButton) {
      refreshHistoryButton.addEventListener(
        "click",
        displayExpensesHistory
      );
    }

    console.log("SHAH MANAGER is ready!");

  } catch (error) {
    console.error("Application Error:", error);
    alert("SHAH MANAGER Error: " + error.message);
  }
}

async function displayOrdersHistory() {
  const todayContainer = document.getElementById("todayOrders");
  const previousContainer = document.getElementById("previousOrders");
  const message = document.getElementById("historyMessage");

  if (!todayContainer || !previousContainer) return;

  todayContainer.innerHTML = "";
  previousContainer.innerHTML = "";

  const orders = await ShahDB.getAll("orders");

  const today = new Date().toLocaleDateString("en-CA");

  const todayOrders = [];
  const previousOrders = [];

  orders.forEach(order => {
    const orderDate = new Date(order.date);

    if (!isNaN(orderDate.getTime()) &&
        orderDate.toLocaleDateString("en-CA") === today) {
      todayOrders.push(order);
    } else {
      previousOrders.push(order);
    }
  });

  todayOrders.sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  );

  previousOrders.sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  );

  function showOrders(list, container) {
    if (list.length === 0) {
      container.textContent = "No orders found.";
      return;
    }

    list.forEach(order => {
      const card = document.createElement("div");

      card.style.cssText =
        "background:white;padding:12px;margin:10px 0;border-radius:8px;border:1px solid #ddd;";

      const heading = document.createElement("h3");
      heading.textContent =
        "Order #" + order.id + " - " + order.customer;

      const type = document.createElement("p");
      type.textContent = "Type: " + order.type;

      const date = document.createElement("p");
      date.textContent =
        "Date: " + new Date(order.date).toLocaleString();

      const total = document.createElement("strong");
      total.textContent = "Total: Rs. " + order.total;

      const detailsButton = document.createElement("button");
      detailsButton.textContent = "View Details";
      detailsButton.style.cssText =
        "padding:9px;background:#14532d;color:white;border:0;border-radius:5px;";

      const details = document.createElement("div");
      details.style.display = "none";

      order.items.forEach(item => {
        const line = document.createElement("p");
        line.textContent =
          item.name + " x " + item.quantity +
          " = Rs. " + item.subtotal;

        details.appendChild(line);
      });

      detailsButton.addEventListener("click", () => {
        const isHidden = details.style.display === "none";
        details.style.display = isHidden ? "block" : "none";
        detailsButton.textContent =
          isHidden ? "Hide Details" : "View Details";
      });

      card.append(heading, type, date, total, detailsButton, details);
      container.appendChild(card);
    });
  }

  showOrders(todayOrders, todayContainer);
  showOrders(previousOrders, previousContainer);

  message.textContent =
    "Total orders: " + orders.length;
}

document.getElementById("refreshOrdersBtn")
  ?.addEventListener("click", displayOrdersHistory);

async function updateDashboard() {
  try {
    const orders = await ShahDB.getAll("orders");
    const expenses = await ShahDB.getAll("expenses");

    const today = new Date();

    const todayOrders = orders.filter(order => {
      const d = new Date(order.date);
      return (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    });

    const todayExpenses = expenses.filter(expense => {
      const d = new Date(expense.date);
      return (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    });

    const totalSales = todayOrders.reduce(
      (sum, order) => sum + Number(order.total || 0), 0
    );

    const totalExpense = todayExpenses.reduce(
      (sum, expense) => sum + Number(expense.amount || 0), 0
    );

    document.getElementById("sales").textContent =
      "Rs. " + totalSales;

    document.getElementById("orders").textContent =
      todayOrders.length;

    document.getElementById("expenses").textContent =
      "Rs. " + totalExpense;
const leftovers = await ShahDB.getAll("leftovers");

const todayLeftovers = leftovers.filter(item =>
  isToday(item.date)
);

const totalLeftoverPlates = todayLeftovers.reduce(
  (sum, item) => sum + Number(item.plates || 0),
  0
);

document.getElementById("leftovers").textContent =
  totalLeftoverPlates + " Plates";
  } catch (error) {
    console.error("Dashboard Error:", error);
  }
}
console.log("SHAH MANAGER JavaScript loaded");
startApp();
