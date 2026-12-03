import { useState } from "react";
import { API } from "../config.js";
import { Link } from "react-router-dom";

export default function OrderForm({ drinks, initialDrink, onClose, onPlaced }) {
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    drink: initialDrink,
    size: "Medium",
    quantity: 1,
    address: "",
  });
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const drink = drinks.find((d) => d.name === form.drink);
  const total = drink ? drink.price * (Number(form.quantity) || 0) : 0;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      localStorage.setItem("js-mobile", form.mobile);
      setPlaced(data);
      onPlaced?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>

        {placed ? (
          <div className="success">
            <h2>Order placed! 🎉</h2>
            <p>Order ID: <strong>{placed.orderId}</strong></p>
            <p>Status: <span className="tag blue">{placed.status}</span></p>
            <p>Total: <strong>₹{placed.totalAmount}</strong></p>
            <Link to="/status" className="btn" onClick={onClose}>Track my order</Link>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h2>Place Your Order</h2>

            <label>Customer Name
              <input name="customerName" value={form.customerName} onChange={change} required />
            </label>

            <label>Mobile Number
              <input name="mobile" value={form.mobile} onChange={change} pattern="\d{10}"
                     title="Enter a 10-digit mobile number" inputMode="numeric" required />
            </label>

            <label>Drink
              <select name="drink" value={form.drink} onChange={change}>
                {drinks.map((d) => (
                  <option key={d._id} value={d.name}>{d.name} – ₹{d.price}</option>
                ))}
              </select>
            </label>

            <div className="two">
              <label>Size
                <select name="size" value={form.size} onChange={change}>
                  <option>Small</option><option>Medium</option><option>Large</option>
                </select>
              </label>
              <label>Quantity
                <input type="number" name="quantity" min="1" value={form.quantity} onChange={change} required />
              </label>
            </div>

            <label>Delivery Address
              <textarea name="address" rows="2" value={form.address} onChange={change} required />
            </label>

            <p className="total">Total Amount: <strong>₹{total}</strong></p>
            {error && <p className="error">{error}</p>}

            <button className="btn" disabled={submitting}>
              {submitting ? "Placing…" : "Place Order"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
