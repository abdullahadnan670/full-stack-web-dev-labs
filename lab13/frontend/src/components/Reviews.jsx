const badgeColors = ["bg-primary", "bg-success", "bg-dark"];

export default function Reviews({ reviews = [] }) {
  return (
    <section id="reviews" className="py-5 bg-white border-top border-bottom">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold">Customer Reviews</h2>
          <p className="text-muted">See what verified buyers have to say about their experience.</p>
        </div>

        <div className="row g-4">
          {reviews.map((review, index) => (
            <div className="col-md-4" key={review.id ?? review.author}>
              <div className="card h-100 border-0 shadow-sm p-4">
                <div className="text-warning mb-2">
                  {Array.from({ length: Math.floor(review.rating) }, (_, i) => (
                    <i key={i} className="bi bi-star-fill"></i>
                  ))}
                  {review.rating % 1 !== 0 && <i className="bi bi-star-half"></i>}
                </div>
                <p className="card-text text-secondary">"{review.comment}"</p>
                <div className="d-flex align-items-center gap-3 mt-auto pt-3 border-top">
                  <div
                    className={`${badgeColors[index % badgeColors.length]} text-white rounded-circle d-flex align-items-center justify-content-center fw-bold`}
                    style={{ width: 40, height: 40 }}
                  >
                    {review.author[0]}
                  </div>
                  <div>
                    <h6 className="mb-0 fw-bold">{review.author}</h6>
                    <small className="text-muted">Verified Buyer</small>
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
