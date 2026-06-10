const fs = require('fs');
const path = require('path');

const dishNames = [
  "Butter Chicken", "Palak Paneer", "Dal Makhani", "Chole Bhature", "Aloo Gobi",
  "Mutton Rogan Josh", "Chicken Tikka Masala", "Malai Kofta", "Kadai Paneer", "Fish Curry",
  "Prawn Masala", "Mushroom Risotto", "Spaghetti Carbonara", "Margherita Pizza", "Pepperoni Pizza",
  "Caesar Salad", "Greek Salad", "Minestrone Soup", "French Onion Soup", "Garlic Bread",
  "Bruschetta", "Spring Rolls", "Hakka Noodles", "Veg Manchurian", "Chicken Fried Rice",
  "Dim Sum", "Pad Thai", "Sushi Platter", "Tacos", "Chicken Burrito",
  "Cheese Nachos", "Veg Quesadilla", "Chicken Fajitas", "Beef Steak", "BBQ Pork Ribs",
  "Roast Chicken", "Blueberry Pancakes", "Belgian Waffles", "New York Cheesecake", "Tiramisu",
  "Ice Cream Sundae", "Fresh Fruit Platter", "Virgin Mojito", "Pina Colada", "Lemon Iced Tea",
  "Cold Coffee", "Cappuccino", "Caramel Latte", "Espresso", "Green Tea", "Masala Chai"
];

const categories = ["starter", "mainCourse", "salad", "dessert", "beverage", "breakfast"];
const dietaries = [["vegetarian"], ["vegan", "vegetarian"], ["highProtein"], ["glutenFree"], ["highProtein", "glutenFree"], []];
const allergenLists = [[], ["dairy"], ["nuts"], ["gluten"], ["dairy", "gluten"], ["seeds"]];
const tagsList = ["comfort", "spicy", "healthy", "fresh", "sweet", "light", "protein", "grilled", "crispy", "rice"];

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const newItems = dishNames.map((name, index) => {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  
  // Try to be somewhat realistic
  let cat = getRandom(categories);
  if (name.includes("Pizza") || name.includes("Steak") || name.includes("Chicken") || name.includes("Paneer") || name.includes("Curry") || name.includes("Makhani")) cat = "mainCourse";
  if (name.includes("Salad")) cat = "salad";
  if (name.includes("Soup") || name.includes("Bread") || name.includes("Rolls") || name.includes("Nachos") || name.includes("Bruschetta")) cat = "starter";
  if (name.includes("Pancakes") || name.includes("Waffles")) cat = "breakfast";
  if (name.includes("Cake") || name.includes("Tiramisu") || name.includes("Ice Cream")) cat = "dessert";
  if (name.includes("Mojito") || name.includes("Tea") || name.includes("Coffee") || name.includes("Colada") || name.includes("Latte") || name.includes("Espresso")) cat = "beverage";

  let dietary = getRandom(dietaries);
  if (name.includes("Chicken") || name.includes("Mutton") || name.includes("Beef") || name.includes("Pork") || name.includes("Fish") || name.includes("Prawn")) dietary = ["highProtein"];
  if (name.includes("Veg") || name.includes("Paneer") || name.includes("Dal") || name.includes("Gobi")) dietary = ["vegetarian"];

  const allergens = getRandom(allergenLists);
  let spice = Math.floor(Math.random() * 4);
  if (name.includes("Spicy") || name.includes("Tikka") || name.includes("Chai")) spice += 2;
  if (cat === "dessert" || cat === "beverage") spice = 0;

  const pop = Math.floor(Math.random() * 30) + 70;
  
  const tags = [];
  for(let i=0; i<2; i++) {
    const t = getRandom(tagsList);
    if (!tags.includes(t)) tags.push(t);
  }

  return {
    id,
    name: {
      en: name,
      hi: name,
      ml: name
    },
    description: {
      en: `A highly requested and freshly prepared portion of ${name}.`,
      hi: `Swadisht aur taja ${name}.`,
      ml: `Ruchikaramaya ${name}.`
    },
    category: cat,
    price: Math.floor(Math.random() * 30) * 10 + 150,
    dietary,
    allergens,
    spiceLevel: spice,
    popularity: pop,
    tags,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
  };
});

const menuPath = path.join(__dirname, 'data', 'menu.json');
const current = JSON.parse(fs.readFileSync(menuPath, 'utf-8'));

// Filter out duplicates just in case
const existingIds = current.map(i => i.id);
const itemsToAdd = newItems.filter(i => !existingIds.includes(i.id));

const allItems = [...current, ...itemsToAdd].slice(0, 50);

fs.writeFileSync(menuPath, JSON.stringify(allItems, null, 2));
console.log(`Saved ${allItems.length} items to menu.json`);
