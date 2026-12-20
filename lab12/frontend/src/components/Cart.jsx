export default function Cart({ cart, totalPrice, updateQty, removeItem, onCheckout, onClose }) {
  return (
    <>
      <div className="offcanvas offcanvas-end show" tabIndex="-1">
        <div className="offcanvas-header border-bottom">
          <h5 className="offcanvas-title fw-bold">
            <i className="bi bi-cart-check me-2"></i> Your Shopping Cart
          </h5>
          <button type="button" className="btn-close" onClick={onClose}></button>
        </div>

        <div className="offcanvas-body d-flex flex-column">
          <div className="flex-grow-1 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-cart-x display-1"></i>
                <p className="mt-3">Your cart is currently empty.</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="d-flex align-items-center gap-3 mb-3 p-2 border rounded-3 bg-white">
                  <img src={item.image} className="cart-img" alt={item.name} />
                  <div className="flex-grow-1">
                    <h6 className="mb-0 fw-bold small">{item.name}</h6>
                    <small className="text-muted">${item.price.toFixed(2)} each</small>
                    <div className="d-flex align-items-center gap-2 mt-1">
                      <button className="btn btn-light btn-sm border py-0 px-2" onClick={() => updateQty(item.id, -1)}>-</button>
                      <span className="small fw-bold">{item.qty}</span>
                      <button className="btn btn-light btn-sm border py-0 px-2" onClick={() => updateQty(item.id, 1)}>+</button>
                    </div>
                  </div>
                  <button className="btn btn-link text-danger p-1" onClick={() => removeItem(item.id)}>
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-top pt-3 mt-3">
            <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
              <span>Total:</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={cart.length === 0}
              onClick={onCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
      <div className="offcanvas-backdrop fade show" onClick={onClose}></div>
    </>
  );
}
