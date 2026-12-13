import { useState, useEffect } from "react";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import ProductList from "./components/ProductList.jsx";
import Reviews from "./components/Reviews.jsx";
import Cart from "./components/Cart.jsx";
import Checkout from "./components/Checkout.jsx";
import Login from "./components/Login.jsx";
import Signup from "./components/Signup.jsx";
import { API_URL } from "./config.js"; // backend URL (same as the original ecommerce.html)

export default function App() {
  // ---------- STATE ----------
  const [products, setProducts] = useState([]); // products from the backend
  const [cart, setCart] = useState([]);         // items added to the cart
  const [error, setError] = useState("");       // fetch error message
  const [modal, setModal] = useState(null);     // "cart" | "checkout" | "login" | "signup" | null

  // ---------- LOAD PRODUCTS (runs once when the page opens) ----------
  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch(() => setError("Could not load products. Is the backend running?"));
  }, []);

  // ---------- CART FUNCTIONS ----------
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
        .filter((item) => item.qty > 0) // remove item when qty reaches 0
    );
  }

  function removeItem(id) {
    setCart(cart.filter((item) => item.id !== id));
  }

  // ---------- DERIVED VALUES ----------
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      <Navbar totalItems={totalItems} openModal={setModal} />
      <Hero />
      <ProductList products={products} error={error} addToCart={addToCart} />
      <Reviews />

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
          onSuccess={() => setCart([])}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "login" && <Login onClose={() => setModal(null)} />}
      {modal === "signup" && <Signup onClose={() => setModal(null)} />}

      <footer className="bg-dark text-light py-4 border-top border-secondary">
        <div className="container text-center">
          <p className="mb-0 text-muted">&copy; 2026 TechVault Inc. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
