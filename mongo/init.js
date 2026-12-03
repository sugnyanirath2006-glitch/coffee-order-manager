// Run:  docker exec -i coffee-mongo mongosh < mongo/init.js
// or:   docker exec -it coffee-mongo mongosh --file /scripts/init.js
use("coffeeDB");

db.drinks.drop();
db.customers.drop();
db.orders.drop();

db.createCollection("drinks");
db.createCollection("customers");
db.createCollection("orders");

db.drinks.insertMany([
  { name: "Espresso", description: "A bold, concentrated shot with a rich golden crema.", price: 120, stock: 50, image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600" },
  { name: "Cappuccino", description: "Equal parts espresso, steamed milk and velvety foam.", price: 160, stock: 40, image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600" },
  { name: "Latte", description: "Smooth espresso blended with creamy steamed milk.", price: 170, stock: 40, image: "https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=600" },
  { name: "Cold Coffee", description: "Chilled coffee shaken with ice, milk and a hint of sugar.", price: 180, stock: 30, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600" },
  { name: "Mocha", description: "Espresso meets dark chocolate and steamed milk.", price: 190, stock: 25, image: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600" },
  { name: "Americano", description: "Espresso topped with hot water for a clean, long cup.", price: 140, stock: 35, image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600" }
]);

db.drinks.createIndex({ name: 1 }, { unique: true });
db.customers.createIndex({ mobile: 1 }, { unique: true });
db.orders.createIndex({ orderId: 1 }, { unique: true });
db.orders.createIndex({ mobile: 1 });

print("coffeeDB seeded. Drinks: " + db.drinks.countDocuments());
