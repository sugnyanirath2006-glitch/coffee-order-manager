// CRUD demonstration for the report / viva.
// Run:  docker exec -i coffee-mongo mongosh < mongo/crud-demo.js
use("coffeeDB");

print("\n===== CREATE =====");
db.customers.insertOne({ name: "Asha Das", mobile: "9876543210", address: "Patia, Bhubaneswar" });
db.drinks.insertOne({ name: "Flat White", description: "Silky microfoam over a double ristretto.", price: 175, stock: 20, image: "" });
db.orders.insertOne({
  orderId: "JS-DEMO1", customerName: "Asha Das", mobile: "9876543210",
  drink: "Latte", size: "Medium", quantity: 2, address: "Patia, Bhubaneswar",
  totalAmount: 340, status: "Received", createdAt: new Date()
});
db.drinks.updateOne({ name: "Latte" }, { $inc: { stock: -2 } });   // stock reduced on order

print("\n===== READ =====");
printjson(db.drinks.find({}, { _id: 0, name: 1, price: 1, stock: 1 }).toArray());
printjson(db.orders.findOne({ orderId: "JS-DEMO1" }));
printjson(db.orders.find({ status: "Received" }).toArray());
printjson(db.customers.find({ mobile: "9876543210" }).toArray());

print("\n===== UPDATE =====");
db.orders.updateOne({ orderId: "JS-DEMO1" }, { $set: { status: "Being Prepared" } });
db.orders.updateOne({ orderId: "JS-DEMO1" }, { $set: { status: "Delivered" } });
db.drinks.updateOne({ name: "Espresso" }, { $set: { price: 130 } });
db.drinks.updateMany({ stock: { $lt: 30 } }, { $inc: { stock: 10 } });   // restock
printjson(db.orders.findOne({ orderId: "JS-DEMO1" }));

print("\n===== Out-of-stock check (as the API does it) =====");
db.drinks.updateOne({ name: "Mocha" }, { $set: { stock: 0 } });
const mocha = db.drinks.findOne({ name: "Mocha" });
print(mocha.stock === 0 ? "Out of stock" : "Available");
db.drinks.updateOne({ name: "Mocha" }, { $set: { stock: 25 } });

print("\n===== Cancel (delete) + restore stock =====");
db.orders.insertOne({ orderId: "JS-DEMO2", customerName: "Ravi", mobile: "9000000001", drink: "Mocha", size: "Small", quantity: 3, address: "KIIT Road", totalAmount: 570, status: "Received", createdAt: new Date() });
db.drinks.updateOne({ name: "Mocha" }, { $inc: { stock: -3 } });
const o = db.orders.findOne({ orderId: "JS-DEMO2" });
if (o.status === "Received") {
  db.orders.deleteOne({ orderId: "JS-DEMO2" });
  db.drinks.updateOne({ name: o.drink }, { $inc: { stock: o.quantity } });
  print("Order cancelled, stock restored.");
}

print("\n===== Analytics aggregation =====");
printjson(db.orders.aggregate([
  { $group: { _id: "$drink", orders: { $sum: 1 }, sales: { $sum: "$totalAmount" } } },
  { $sort: { orders: -1 } }
]).toArray());
printjson(db.orders.aggregate([
  { $group: { _id: null, totalOrders: { $sum: 1 }, totalSales: { $sum: "$totalAmount" } } }
]).toArray());

print("\n===== DELETE =====");
db.orders.deleteOne({ orderId: "JS-DEMO1" });
db.customers.deleteOne({ mobile: "9876543210" });
db.drinks.deleteOne({ name: "Flat White" });
print("Demo documents removed.");
