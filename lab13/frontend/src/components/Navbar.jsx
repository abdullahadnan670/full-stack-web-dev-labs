import { useState } from "react";

export default function Navbar({ totalItems, user, onLogout, openModal }) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        <a className="navbar-brand fw-bold text-primary fs-3 d-flex align-items-center gap-2" href="#">
          <i className="bi bi-lightning-charge-fill"></i> TechVault
        </a>

        <button className="navbar-toggler" type="button" onClick={() => setOpen(!open)}>
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><a className="nav-link active" href="#">Home</a></li>
            <li className="nav-item"><a className="nav-link" href="#products">Products</a></li>
            <li className="nav-item"><a className="nav-link" href="#reviews">Reviews</a></li>
          </ul>

          <div className="d-flex align-items-center gap-3">
            <button className="btn btn-outline-light position-relative" onClick={() => openModal("cart")}>
              <i className="bi bi-cart3 fs-5"></i>
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary">
                {totalItems}
              </span>
            </button>
            {user ? (
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-primary-subtle text-primary px-3 py-2">{user.fullName}</span>
                <button className="btn btn-outline-light btn-sm" onClick={onLogout}>Logout</button>
              </div>
            ) : (
              <>
                <button className="btn btn-outline-primary btn-sm px-3" onClick={() => openModal("login")}>Login</button>
                <button className="btn btn-primary btn-sm px-3" onClick={() => openModal("signup")}>Sign Up</button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
