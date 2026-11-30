import { useEffect, useRef } from "react";
import { CloseIcon } from "./Icons.jsx";

export default function Modal({ open, onClose, title, className = "info", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dlg = ref.current;
    if (open && !dlg.open) {
      dlg.showModal();
      dlg.focus();
    }
    if (!open && dlg.open) dlg.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className={className}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="info-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><CloseIcon /></button>
      </div>
      <div className="info-body">{children}</div>
    </dialog>
  );
}
