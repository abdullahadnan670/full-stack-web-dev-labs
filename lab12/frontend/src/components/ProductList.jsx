export default function ProductList({ products, error, addToCart }) {
  return (
    <section id="products" className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold">Featured Products</h2>
          <p className="text-muted">Explore our handpicked collection of high-performance tech essentials.</p>
        </div>

        {error && <p className="text-center text-danger">{error}</p>}

        <div className="row g-4">
          {products.map((product) => (
            <div className="col-sm-6 col-lg-3" key={product.id}>
              <div className="card h-100 border-0 shadow-sm product-card">
                <img
                  src={product.image}
                  className="card-img-top"
                  alt={product.name}
                  style={{ height: 200, objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <div className="text-warning mb-1">
                    {Array.from({ length: product.rating }, (_, i) => (
                      <i key={i} className="bi bi-star-fill"></i>
                    ))}
                  </div>
                  <h5 className="card-title fw-bold fs-6 mb-2">{product.name}</h5>
                  <div className="mt-auto d-flex align-items-center justify-content-between pt-2">
                    <span className="fs-5 fw-bold text-primary">${product.price.toFixed(2)}</span>
                    <button
                      className="btn btn-outline-primary btn-sm rounded-circle p-2"
                      onClick={() => addToCart(product)}
                    >
                      <i className="bi bi-plus-lg"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
