import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/coffeeDB";
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

// async wrapper so errors reach the common error-handling middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// JWT verification middleware (protects Kitchen APIs)
const requireAuth = (req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Login required." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please login again." });
  }
};
const PORT = process.env.PORT || 5000;
const STATUSES = ["Received", "Being Prepared", "Delivered"];

// ---------- Schemas (collections: drinks, customers, orders) ----------
const Drink = mongoose.model(
  "Drink",
  new mongoose.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    description: String,
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    image: String,
  })
);

const Customer = mongoose.model(
  "Customer",
  new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, match: /^\d{10}$/ },
    address: { type: String, required: true },
  })
);

const Staff = mongoose.model(
  "Staff",
  new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
  }),
  "staff"
);

const Order = mongoose.model(
  "Order",
  new mongoose.Schema({
    orderId: { type: String, unique: true },
    customerName: String,
    mobile: String,
    drink: String,
    size: { type: String, enum: ["Small", "Medium", "Large"] },
    quantity: { type: Number, required: true, min: 1 },
    address: String,
    totalAmount: { type: Number, required: true },
    status: { type: String, enum: STATUSES, default: "Received" },
    createdAt: { type: Date, default: Date.now },
  })
);

// ---------- Drinks ----------
// ---------- Auth (kitchen staff) ----------
app.post("/api/auth/register", wrap(async (req, res) => {
  const { username, password } = req.body;
  if (!username?.trim() || !password || password.length < 6)
    return res.status(400).json({ message: "Username and a password of at least 6 characters are required." });
  if (await Staff.findOne({ username: username.trim() }))
    return res.status(409).json({ message: "Username already exists." });
  await Staff.create({ username: username.trim(), password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: "Registered successfully. Please login." });
}));

app.post("/api/auth/login", wrap(async (req, res) => {
  const { username, password } = req.body;
  const user = await Staff.findOne({ username: (username || "").trim() });
  if (!user || !(await bcrypt.compare(password || "", user.password)))
    return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token, username: user.username });
}));

// ---------- Drinks ----------
app.get("/api/drinks", wrap(async (_req, res) => {
  res.json(await Drink.find().sort({ price: 1 }));
}));

// ---------- Orders ----------
app.post("/api/orders", wrap(async (req, res) => {
  {
    const { customerName, mobile, drink, size, quantity, address } = req.body;
    const qty = Number(quantity);

    if (!customerName?.trim() || !/^\d{10}$/.test(mobile || "") || !drink || !address?.trim())
      return res.status(400).json({ message: "Please fill all fields (mobile must be 10 digits)." });
    if (!["Small", "Medium", "Large"].includes(size))
      return res.status(400).json({ message: "Invalid size." });
    if (!Number.isInteger(qty) || qty < 1)
      return res.status(400).json({ message: "Quantity must be at least 1." });

    const drinkDoc = await Drink.findOne({ name: drink });
    if (!drinkDoc) return res.status(404).json({ message: "Drink not found." });
    if (drinkDoc.stock === 0) return res.status(409).json({ message: "Out of stock" });
    if (drinkDoc.stock < qty)
      return res.status(409).json({ message: `Only ${drinkDoc.stock} left in stock` });

    // Atomic stock reduction (prevents two simultaneous orders overselling)
    const updated = await Drink.findOneAndUpdate(
      { _id: drinkDoc._id, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { new: true }
    );
    if (!updated) return res.status(409).json({ message: "Out of stock" });

    const orderId = "JS-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 90 + 10);
    const order = await Order.create({
      orderId,
      customerName: customerName.trim(),
      mobile,
      drink: drinkDoc.name,
      size,
      quantity: qty,
      address: address.trim(),
      totalAmount: drinkDoc.price * qty,
      status: "Received",
    });

    await Customer.findOneAndUpdate(
      { mobile },
      { name: customerName.trim(), mobile, address: address.trim() },
      { upsert: true }
    );

    res.status(201).json(order);
  }
}));

// All orders (Kitchen) – staff only
app.get("/api/orders", requireAuth, wrap(async (_req, res) => {
  res.json(await Order.find().sort({ createdAt: -1 }));
}));

// A customer's orders
app.get("/api/orders/customer/:mobile", wrap(async (req, res) => {
  if (!/^\d{10}$/.test(req.params.mobile))
    return res.status(400).json({ message: "Mobile number must be 10 digits." });
  res.json(await Order.find({ mobile: req.params.mobile }).sort({ createdAt: -1 }));
}));

// Kitchen: move status forward one step
app.patch("/api/orders/:orderId/status", requireAuth, wrap(async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ message: "Order not found." });
  const { status } = req.body;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: "Invalid status." });
  if (STATUSES.indexOf(status) !== STATUSES.indexOf(order.status) + 1)
    return res.status(400).json({ message: `Cannot move from ${order.status} to ${status}.` });
  order.status = status;
  await order.save();
  res.json(order);
}));

// Customer cancel: only while "Received"; deletes order and restores stock
app.delete("/api/orders/:orderId", wrap(async (req, res) => {
  const order = await Order.findOneAndDelete({ orderId: req.params.orderId, status: "Received" });
  if (!order) {
    const exists = await Order.findOne({ orderId: req.params.orderId });
    return res
      .status(exists ? 400 : 404)
      .json({ message: exists ? "Order can only be cancelled while status is Received." : "Order not found." });
  }
  await Drink.updateOne({ name: order.drink }, { $inc: { stock: order.quantity } });
  res.json({ message: "Order cancelled and stock restored." });
}));

// ---------- Analytics (MongoDB aggregation) ----------
app.get("/api/analytics", wrap(async (_req, res) => {
  const [totals] = await Order.aggregate([
    { $group: { _id: null, totalOrders: { $sum: 1 }, totalSales: { $sum: "$totalAmount" } } },
  ]);
  const grouped = await Order.aggregate([{ $group: { _id: "$drink", orders: { $sum: 1 } } }]);
  const counts = Object.fromEntries(grouped.map((g) => [g._id, g.orders]));
  const totalOrders = totals?.totalOrders || 0;
  const totalSales = totals?.totalSales || 0;
  const drinks = await Drink.find();
  const perDrink = drinks.map((d) => ({
    drink: d.name,
    orders: counts[d.name] || 0,
    percentage: totalOrders ? +(((counts[d.name] || 0) / totalOrders) * 100).toFixed(1) : 0,
  }));
  res.json({ totalOrders, totalSales, perDrink });
}));

// ---------- 404 + common error-handling middleware ----------
app.use((_req, res) => res.status(404).json({ message: "Route not found." }));
app.use((err, _req, res, _next) => {
  if (err.name === "ValidationError") err.status = 400;
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((e) => {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  });
