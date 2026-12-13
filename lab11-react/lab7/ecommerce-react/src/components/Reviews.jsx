// Static review data (same 3 reviews as the original page)
const reviews = [
  {
    name: "Sarah Jenkins",
    color: "bg-primary",
    stars: 5,
    text: "The build quality of the wireless headphones exceeded my expectations. Fast delivery and exceptional noise cancellation!",
  },
  {
    name: "Michael Chen",
    color: "bg-success",
    stars: 5,
    text: "Ordered the mechanical keyboard for work and gaming. The keys feel incredibly smooth and responsive.",
  },
  {
    name: "Ali Adnan",
    color: "bg-dark",
    stars: 4.5,
    text: "Awesome customer support and seamless checkout experience. Will definitely be shopping here again.",
  },
];

export default function Reviews() {
  return (
    <section id="reviews" className="py-5 bg-white border-top border-bottom">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold">Customer Reviews</h2>
          <p className="text-muted">See what verified buyers have to say about their experience.</p>
        </div>

        <div className="row g-4">
          {reviews.map((review) => (
            <div className="col-md-4" key={review.name}>
              <div className="card h-100 border-0 shadow-sm p-4">
                <div className="text-warning mb-2">
                  {Array.from({ length: Math.floor(review.stars) }, (_, i) => (
                    <i key={i} className="bi bi-star-fill"></i>
                  ))}
                  {review.stars % 1 !== 0 && <i className="bi bi-star-half"></i>}
                </div>
                <p className="card-text text-secondary">"{review.text}"</p>
                <div className="d-flex align-items-center gap-3 mt-auto pt-3 border-top">
                  <div
                    className={`${review.color} text-white rounded-circle d-flex align-items-center justify-content-center fw-bold`}
                    style={{ width: 40, height: 40 }}
                  >
                    {review.name[0]}
                  </div>
                  <div>
                    <h6 className="mb-0 fw-bold">{review.name}</h6>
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
