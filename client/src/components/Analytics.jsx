import { useEffect, useState } from "react";
import { API } from "../config.js";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () =>
      fetch(`${API}/api/analytics`).then((r) => r.json()).then(setData).catch(() => setError("Server unreachable."));
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);

  if (error) return <p className="error page">{error}</p>;
  if (!data) return <p className="page">Loading…</p>;

  return (
    <section className="page">
      <h2>Analytics Dashboard</h2>

      <div className="stats">
        <div className="card stat"><span>Total Orders</span><strong>{data.totalOrders}</strong></div>
        <div className="card stat"><span>Total Sales</span><strong>₹{data.totalSales}</strong></div>
      </div>

      <div className="card">
        <h3>Orders per drink</h3>
        {data.perDrink.map((d) => (
          <div className="bar-row" key={d.drink}>
            <span className="bar-label">{d.drink}</span>
            <div className="bar"><div className="fill" style={{ width: `${d.percentage}%` }} /></div>
            <span className="bar-val">{d.orders} orders · {d.percentage}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
