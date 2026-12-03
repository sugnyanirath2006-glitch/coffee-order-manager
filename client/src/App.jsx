import { NavLink, Route, Routes } from "react-router-dom";
import Landing from "./components/Landing.jsx";
import DrinksMenu from "./components/DrinksMenu.jsx";
import OrderStatus from "./components/OrderStatus.jsx";
import Analytics from "./components/Analytics.jsx";
import Kitchen from "./components/Kitchen.jsx";
import Login from "./components/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <>
      <header className="nav">
        <NavLink to="/" className="brand">☕ JavaShipped</NavLink>
        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>
          <NavLink to="/status">My Orders</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/kitchen">Kitchen</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/menu" element={<DrinksMenu />} />
          <Route path="/status" element={<OrderStatus />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/login" element={<Login />} />
          <Route path="/kitchen" element={<ProtectedRoute><Kitchen /></ProtectedRoute>} />
          <Route path="*" element={<p className="center">Page not found.</p>} />
        </Routes>
      </main>
      <footer className="footer">© 2026 JavaShipped · Freshly brewed, swiftly shipped.</footer>
    </>
  );
}
