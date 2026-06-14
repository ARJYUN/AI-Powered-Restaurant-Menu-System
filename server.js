const express = require("express");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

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

// --- CHAT API ---
const { GoogleGenAI } = require("@google/genai");
require('dotenv').config();

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "Message is required" });

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ reply: "API Key missing. Please add GEMINI_API_KEY to your .env file." });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `
You are a helpful, polite restaurant menu assistant for SmartMenu.
Here is the restaurant's current menu in JSON format:
${JSON.stringify(menu, null, 2)}

A customer says: "${message}"

Answer their question accurately using ONLY the menu data provided. 
If they ask for recommendations, suggest items from the menu.
If they ask about allergens or vegan options, check the dietary and allergens fields.
Keep your response concise, friendly, and format it cleanly using plain text (avoid heavy markdown like ** or #).`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    const text = response.text;
    res.json({ reply: text });

  } catch (error) {
    console.warn("Gemini API failed, using robust fallback logic...", error);
    
    // --- ROBUST FALLBACK LOGIC ---
    const q = message.toLowerCase();
    let reply = "I'm a little confused. You can ask me about vegan options, allergens, popular dishes, or cheap items!";
    
    if (q.includes("vegan")) {
      const items = menu.filter((item) => item.dietary && item.dietary.includes("vegan")).map(i => i.name && i.name.en ? i.name.en : "Item").join(", ");
      reply = items ? `Our vegan choices include: ${items}.` : "We don't have vegan options right now.";
    } else if (q.includes("nut") || q.includes("allergen") || q.includes("allergy")) {
      const items = menu.filter((item) => !item.allergens.includes("nuts")).map(i => i.name && i.name.en ? i.name.en : "Item").join(", ");
      reply = `Dishes safe from nuts include: ${items}.`;
    } else if (q.includes("recommend") || q.includes("popular")) {
      const items = [...menu].sort((a, b) => b.popularity - a.popularity).slice(0, 3).map(i => i.name && i.name.en ? i.name.en : "Item").join(", ");
      reply = `Our most popular dishes are: ${items}.`;
    } else if (q.includes("under") || q.includes("cheap") || q.includes("budget")) {
      const items = [...menu].sort((a, b) => a.price - b.price).slice(0, 3).map(i => `${i.name && i.name.en ? i.name.en : "Item"} (Rs ${i.price})`).join(", ");
      reply = `Our most budget-friendly options are: ${items}.`;
    } else {
      const match = menu.find((item) => item.name && item.name.en && q.includes(item.name.en.toLowerCase()));
      if (match) {
        reply = `${match.name.en} costs Rs ${match.price}. ${match.description ? match.description.en : ""}`;
      }
    }
    
    res.json({ reply: reply });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});

module.exports = app;
