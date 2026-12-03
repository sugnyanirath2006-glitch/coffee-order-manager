import { Link } from "react-router-dom";

const features = [
  { icon: "☕", title: "Our Drinks", text: "Espresso, lattes, cold coffee and more — brewed fresh and delivered hot.", to: "/menu", cta: "Browse menu" },
  { icon: "📍", title: "Track Your Order", text: "Watch your order move from Received to Being Prepared to Delivered.", to: "/status", cta: "Track order" },
  { icon: "📊", title: "Live Analytics", text: "See total orders, sales and which drinks everyone is loving.", to: "/analytics", cta: "View analytics" },
];

export default function Landing() {
  return (
    <>
      <section className="hero">
        <div className="hero-overlay">
          <h1>JavaShipped</h1>
          <p>
            JavaShipped is an online coffee delivery company that brings café-quality drinks
            to your door. Pick your favourite, place your order in seconds and follow it
            all the way from our kitchen to you.
          </p>
          <Link to="/menu" className="btn">Order Now</Link>
        </div>
      </section>

      <section className="features">
        {features.map((f) => (
          <div className="card feature" key={f.title}>
            <div className="icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
            <Link to={f.to} className="link">{f.cta} →</Link>
          </div>
        ))}
      </section>
    </>
  );
}
