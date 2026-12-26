export default function Hero() {
  return (
    <section className="hero-banner">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="badge bg-primary-subtle text-primary mb-3 px-3 py-2 rounded-pill fw-semibold">
              New Arrival 2026
            </span>
            <h1 className="display-4 fw-bold mb-3">Next-Gen Wireless Noise-Canceling Audio</h1>
            <p className="lead text-light-50 mb-4">
              Immerse yourself in crystal-clear sound with our flagship spatial audio headphones
              engineered for everyday comfort and acoustic precision.
            </p>
            <a href="#products" className="btn btn-primary btn-lg px-4 me-2">
              <i className="bi bi-bag-fill me-2"></i>Shop Now
            </a>
            <a href="#reviews" className="btn btn-outline-light btn-lg px-4">Read Reviews</a>
          </div>
          <div className="col-lg-6 text-center">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop"
              className="img-fluid rounded-4 shadow-lg"
              alt="Hero Product"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
