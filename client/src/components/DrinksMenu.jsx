import { useEffect, useState } from "react";
import OrderForm from "./OrderForm.jsx";
import { API } from "../config.js";

const FALLBACK = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600";

export default function DrinksMenu() {
  const [drinks, setDrinks] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDrinks = () =>
    fetch(`${API}/api/drinks`)
      .then((r) => r.json())
      .then((d) => {
        if (!Array.isArray(d)) throw new Error("bad response");
        setDrinks(d);
        setError("");
      })
      .catch(() => setError("Could not load the menu. Is the server running?"))
      .finally(() => setLoading(false));

  useEffect(() => {
    loadDrinks();
  }, []);

  return (
    <section className="page">
      <h2>Drinks Menu</h2>
      {loading && <p>Loading menu…</p>}
      {error && <p className="error">{error}</p>}

      <div className="grid">
        {drinks.map((d) => (
          <div className="card drink" key={d._id}>
            <img src={d.image || FALLBACK} alt={d.name} onError={(e) => (e.currentTarget.src = FALLBACK)} />
            <div className="drink-body">
              <h3>{d.name}</h3>
              <p>{d.description}</p>
              <div className="row">
                <strong>₹{d.price}</strong>
                {d.stock === 0 && <span className="tag red">Out of stock</span>}
              </div>
              <button className="btn" onClick={() => setSelected(d)}>Order Now</button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <OrderForm
          drinks={drinks}
          initialDrink={selected.name}
          onClose={() => setSelected(null)}
          onPlaced={loadDrinks}
        />
      )}
    </section>
  );
}
