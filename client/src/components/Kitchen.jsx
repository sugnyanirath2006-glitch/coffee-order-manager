import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { STATUS_COLOR } from "./OrderStatus.jsx";
import { API, authHeaders } from "../config.js";

const NEXT = { Received: "Being Prepared", "Being Prepared": "Delivered" };

export default function Kitchen() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback(() => {
    localStorage.removeItem("js-token");
    navigate("/login");
  }, [navigate]);

  const load = useCallback(() => {
    fetch(`${API}/api/orders`, { headers: authHeaders() })
      .then(async (r) => {
        if (r.status === 401) return logout();
        const d = await r.json();
        if (!Array.isArray(d)) throw new Error("bad response");
        setOrders(d);
        setError("");
      })
      .catch(() => setError("Server unreachable."))
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [load]);

  const advance = async (o) => {
    const res = await fetch(`${API}/api/orders/${o.orderId}/status`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status: NEXT[o.status] }),
    });
    if (res.status === 401) return logout();
    if (!res.ok) setError((await res.json()).message);
    else setError("");
    load();
  };

  return (
    <section className="page">
      <div className="row"><h2>Kitchen (Admin)</h2><button className="btn small" onClick={logout}>Logout</button></div>
      {loading && <p>Loading orders…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && orders.length === 0 && <p>No orders yet.</p>}

      <div className="table-wrap">
        {orders.length > 0 && (
          <table>
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Drink</th><th>Qty</th><th>Address</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderId}>
                  <td>{o.orderId}</td>
                  <td>{o.customerName}<br /><small>{o.mobile}</small></td>
                  <td>{o.drink} ({o.size})</td>
                  <td>{o.quantity}</td>
                  <td>{o.address}</td>
                  <td><span className={`tag ${STATUS_COLOR[o.status]}`}>{o.status}</span></td>
                  <td>
                    {NEXT[o.status] ? (
                      <button className="btn small" onClick={() => advance(o)}>
                        Mark {NEXT[o.status]}
                      </button>
                    ) : "✔ Done"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
