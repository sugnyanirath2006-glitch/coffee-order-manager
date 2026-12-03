import { useCallback, useEffect, useState } from "react";
import { API } from "../config.js";

export const STATUS_COLOR = {
  Received: "blue",
  "Being Prepared": "orange",
  Delivered: "green",
};

export default function OrderStatus() {
  const [mobile, setMobile] = useState(localStorage.getItem("js-mobile") || "");
  const [query, setQuery] = useState(localStorage.getItem("js-mobile") || "");
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    if (!query) return;
    fetch(`${API}/api/orders/customer/${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((d) => (Array.isArray(d) ? setOrders(d) : setMessage(d.message)))
      .catch(() => setMessage("Could not reach the server."));
  }, [query]);

  // Refresh the list every 5 seconds
  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [load]);

  const search = (e) => {
    e.preventDefault();
    localStorage.setItem("js-mobile", mobile);
    setMessage("");
    setQuery(mobile);
  };

  const cancel = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;
    const res = await fetch(`${API}/api/orders/${orderId}`, { method: "DELETE" });
    const data = await res.json();
    setMessage(data.message);
    load();
  };

  return (
    <section className="page">
      <h2>My Orders</h2>
      <form className="inline" onSubmit={search}>
        <input placeholder="Enter your mobile number" value={mobile}
               onChange={(e) => setMobile(e.target.value)} pattern="\d{10}" required />
        <button className="btn">Show Orders</button>
      </form>
      {message && <p className="info">{message}</p>}

      {query && orders.length === 0 && <p>No orders found for {query}.</p>}

      <div className="list">
        {orders.map((o) => (
          <div className="card order" key={o.orderId}>
            <div>
              <strong>{o.orderId}</strong>
              <p>{o.quantity} × {o.drink} ({o.size}) · ₹{o.totalAmount}</p>
              <small>{new Date(o.createdAt).toLocaleString()}</small>
            </div>
            <div className="actions">
              <span className={`tag ${STATUS_COLOR[o.status]}`}>{o.status}</span>
              {o.status === "Received" && (
                <button className="btn danger" onClick={() => cancel(o.orderId)}>Cancel</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
