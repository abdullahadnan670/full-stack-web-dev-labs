// Reusable popup. Whatever is written between <Modal> ... </Modal> arrives as "children".
export default function Modal({ title, icon, size = "", onClose, children }) {
  return (
    <>
      <div className="modal d-block" tabIndex="-1">
        <div className={`modal-dialog modal-dialog-centered ${size}`}>
          <div className="modal-content">
            <div className="modal-header border-bottom">
              <h5 className="modal-title fw-bold">
                <i className={`bi ${icon} me-2`}></i> {title}
              </h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body p-4">{children}</div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"></div>
    </>
  );
}
