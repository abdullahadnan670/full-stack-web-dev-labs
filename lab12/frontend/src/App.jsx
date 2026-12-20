import { useState, useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import ProductList from "./components/ProductList.jsx";
import Reviews from "./components/Reviews.jsx";
import Cart from "./components/Cart.jsx";
import Checkout from "./components/Checkout.jsx";
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import { API_URL } from "./config.js";

export default function App() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("authToken") || "");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((json) => setProducts(json.data ?? json))
      .catch(() => setError("Could not load products. Is the backend running?"));

    fetch(`${API_URL}/reviews`)
      .then((res) => res.json())
      .then((json) => setReviews(json.data ?? json))
      .catch(() => {});
  }, []);

  function handleLoginSuccess(loggedInUser, accessToken) {
    setUser(loggedInUser);
    setToken(accessToken);
    localStorage.setItem("authToken", accessToken);
    localStorage.setItem("currentUser", JSON.stringify(loggedInUser));
  }

  function handleLogout() {
    setUser(null);
    setToken("");
    localStorage.removeItem("authToken");
    localStorage.removeItem("currentUser");
  }

  function addToCart(product) {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      setCart(cart.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  }

  function updateQty(id, change) {
    setCart(
      cart
        .map((item) => (item.id === id ? { ...item, qty: item.qty + change } : item))
        .filter((item) => item.qty > 0),
    );
  }

  function removeItem(id) {
    setCart(cart.filter((item) => item.id !== id));
  }

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <Navbar totalItems={totalItems} user={user} onLogout={handleLogout} openModal={setModal} />
      <Hero />
      <ProductList products={products} error={error} addToCart={addToCart} />
      <Reviews reviews={reviews} />

      {modal === "cart" && (
        <Cart
          cart={cart}
          totalPrice={totalPrice}
          updateQty={updateQty}
          removeItem={removeItem}
          onCheckout={() => setModal("checkout")}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "checkout" && (
        <Checkout
          cart={cart}
          totalPrice={totalPrice}
          token={token}
          onSuccess={() => setCart([])}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "login" && (
        <Login onLoginSuccess={handleLoginSuccess} onClose={() => setModal(null)} />
      )}
      {modal === "signup" && <Signup onClose={() => setModal(null)} />}

      <footer className="bg-dark text-light py-4 border-top border-secondary">
        <div className="container text-center">
          <p className="mb-0 text-muted">&copy; 2026 TechVault Inc. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
