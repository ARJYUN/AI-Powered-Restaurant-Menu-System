const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// Load menu data
const menuPath = path.join(__dirname, "data", "menu.json");
let menu = [];
if (fs.existsSync(menuPath)) {
  menu = JSON.parse(fs.readFileSync(menuPath, "utf8"));
}

// GET all menu items
app.get("/api/menu", (req, res) => {
  res.json(menu);
});

// GET menu item by id
app.get("/api/menu/:id", (req, res) => {
  const item = menu.find(
    item => item.id === parseInt(req.params.id)
  );

  if (!item) {
    return res.status(404).json({
      message: "Item not found"
    });
  }

  res.json(item);
});

// GET filtered menu
app.get("/api/menu/filter", (req, res) => {
  const tag = req.query.tag;
  const dietary = req.query.dietary;

  let results = menu;

  if (tag) {
    results = results.filter(
      item => item.tags && item.tags.includes(tag)
    );
  }

  if (dietary) {
    results = results.filter(
      item => item.dietary && item.dietary.includes(dietary)
    );
  }

  res.json(results);
});

// --- ORDERS API ---
app.use(express.json());

let orders = [];
let nextOrderId = 1;

// POST a new order
app.post("/api/orders", (req, res) => {
  const { tableNumber, itemId, itemName, price } = req.body;
  if (!tableNumber || !itemId || !itemName) {
    return res.status(400).json({ message: "Missing order details" });
  }

  const newOrder = {
    id: nextOrderId++,
    tableNumber,
    itemId,
    itemName,
    price,
    status: "pending", // pending, preparing, ready, completed
    timestamp: new Date().toISOString()
  };

  orders.push(newOrder);
  res.status(201).json(newOrder);
});

// GET all orders
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// UPDATE order status
app.put("/api/orders/:id/status", (req, res) => {
  const orderId = parseInt(req.params.id);
  const { status } = req.body;
  
  const order = orders.find(o => o.id === orderId);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = status;
  res.json(order);
});

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
