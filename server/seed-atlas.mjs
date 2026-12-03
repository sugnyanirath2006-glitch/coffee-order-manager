// Seeds the 6 drinks into the database given by MONGODB_URI (e.g. MongoDB Atlas). Safe to run twice.
import "dotenv/config";
import mongoose from "mongoose";

const uri = process.env.MONGODB_URI;
if (!uri) { console.error("Set MONGODB_URI first."); process.exit(1); }

const Drink = mongoose.model("Drink", new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String, price: { type: Number, required: true, min: 0 },
  stock: { type: Number, default: 0, min: 0 }, image: String,
}));

const drinks = [
  { name: "Espresso", description: "A bold, concentrated shot with a rich golden crema.", price: 120, stock: 50, image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600" },
  { name: "Cappuccino", description: "Equal parts espresso, steamed milk and velvety foam.", price: 160, stock: 40, image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600" },
  { name: "Latte", description: "Smooth espresso blended with creamy steamed milk.", price: 170, stock: 40, image: "https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=600" },
  { name: "Cold Coffee", description: "Chilled coffee shaken with ice, milk and a hint of sugar.", price: 180, stock: 30, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600" },
  { name: "Mocha", description: "Espresso meets dark chocolate and steamed milk.", price: 190, stock: 25, image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600" },
  { name: "Americano", description: "Espresso topped with hot water for a clean, long cup.", price: 140, stock: 35, image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600" },
];

await mongoose.connect(uri);
for (const d of drinks) await Drink.updateOne({ name: d.name }, { $setOnInsert: d }, { upsert: true });
console.log("Database:", mongoose.connection.name, "| Drinks:", await Drink.countDocuments());
await mongoose.disconnect();
