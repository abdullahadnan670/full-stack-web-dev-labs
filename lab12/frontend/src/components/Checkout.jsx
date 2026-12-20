import { useState } from "react";
import Modal from "./Modal.jsx";
import { API_URL } from "../config.js";

export default function Checkout({ cart, totalPrice, token, onSuccess, onClose }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    shippingAddress: "",
    paymentMethod: "card",
    cardNumber: "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        shippingAddress: form.shippingAddress,
        paymentMethod: form.paymentMethod,
        items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
        total: totalPrice,
      }),
    });
    const json = await res.json();
    const payload = json.data ?? json;
    alert(payload.message || json.message);
    if (res.ok) {
      onSuccess();
      onClose();
    }
  }

  return (
    <Modal title="Checkout" icon="bi-credit-card" size="modal-lg" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold">First Name</label>
            <input name="firstName" value={form.firstName} onChange={handleChange} type="text" className="form-control" required placeholder="John" />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">Last Name</label>
            <input name="lastName" value={form.lastName} onChange={handleChange} type="text" className="form-control" required placeholder="Doe" />
          </div>
          <div className="col-12">
            <label className="form-label fw-semibold">Email Address</label>
            <input name="email" value={form.email} onChange={handleChange} type="email" className="form-control" required placeholder="john@example.com" />
          </div>
          <div className="col-12">
            <label className="form-label fw-semibold">Shipping Address</label>
            <input name="shippingAddress" value={form.shippingAddress} onChange={handleChange} type="text" className="form-control" required placeholder="123 Main Street, Suite 4" />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">Payment Method</label>
            <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange} className="form-select" required>
              <option value="card">Credit / Debit Card</option>
              <option value="cod">Cash on Delivery</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold">Card Number</label>
            <input name="cardNumber" value={form.cardNumber} onChange={handleChange} type="text" className="form-control" placeholder="**** **** **** 1234" />
          </div>
        </div>

        <div className="bg-light p-3 rounded-3 mt-4">
          <div className="d-flex justify-content-between fw-bold">
            <span>Order Total:</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-4 text-end">
          <button type="button" className="btn btn-secondary me-2" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-success px-4 fw-semibold">Place Order</button>
        </div>
      </form>
    </Modal>
  );
}
