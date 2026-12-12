
import { AlertTriangle, X } from 'lucide-react'

function ConfirmModal({
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Delete'
}) {
  return (
    <div className="custom-modal-overlay" onClick={onCancel}>
      <div className="custom-modal confirm-modal"
        onClick={(e) => e.stopPropagation()}>

        <div className="custom-modal-header">
          <div className="modal-warning-icon">
            <AlertTriangle size={21} />
          </div>

          <button className="modal-close" onClick={onCancel}>
            <X size={18} />
          </button>
        </div>

        <h2>{title}</h2>

        <p className="modal-description">
          {message}
        </p>

        <div className="custom-modal-actions">
          <button className="modal-secondary" onClick={onCancel}>
            Cancel
          </button>

          <button className="modal-danger" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  )
}

export default ConfirmModal
