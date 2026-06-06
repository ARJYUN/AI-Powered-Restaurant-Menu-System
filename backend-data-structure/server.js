const express = require("express");

const app = express();
const PORT = 3000;

const menu = require("./menu.json");

// GET all menu items
app.get("/menu", (req, res) => {
  res.json(menu);
});

// GET menu item by id
app.get("/menu/:id", (req, res) => {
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
app.get("/filter", (req, res) => {
  const tag = req.query.tag;
  const dietary = req.query.dietary;

  let results = menu;

  if (tag) {
    results = results.filter(
      item => item.tags.includes(tag)
    );
  }

  if (dietary) {
    results = results.filter(
      item => item.dietary.includes(dietary)
    );
  }

  res.json(results);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});