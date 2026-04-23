import { useEffect, useRef } from 'react'

/**
 * DeleteModal — Confirmation dialog before destructive action.
 *
 * ACCESSIBILITY FEATURES:
 * 1. Focus trap — keyboard users can't tab out of the modal while it's open
 * 2. ESC key closes the modal
 * 3. role="dialog" and aria-modal tell screen readers this is a modal
 * 4. aria-labelledby points to the heading for screen reader context
 * 5. Focus moves to the Cancel button on open (safe default)
 */
export default function DeleteModal({ invoiceId, onConfirm, onCancel }) {
  const cancelRef = useRef(null)
  const modalRef  = useRef(null)

  // Move focus to Cancel button when modal opens
  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  // Close on ESC key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onCancel()

      // Focus trap — keep Tab inside the modal
      if (e.key === 'Tab') {
        const focusable = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        if (!focusable || focusable.length === 0) return

        const first = focusable[0]
        const last  = focusable[focusable.length - 1]

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onCancel])

  return (
    <div
      className="modal-overlay"
      onClick={e => { if (e.target === e.currentTarget) onCancel() }}
      aria-hidden="false"
    >
      <div
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
      >
        <h2 id="delete-modal-title">Confirm Deletion</h2>
        <p>
          Are you sure you want to delete invoice #{invoiceId}?
          This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button
            ref={cancelRef}
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
