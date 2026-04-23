import { useState } from 'react'
import { useApp, ACTIONS } from '../context/AppContext.jsx'
import StatusBadge  from './StatusBadge.jsx'
import DeleteModal  from './DeleteModal.jsx'
import { formatDate, formatCurrency } from '../utils/helpers.js'

export default function InvoiceDetail({ invoice }) {
  const { dispatch }   = useApp()
  const [showDelete, setShowDelete] = useState(false)

  function goBack() {
    dispatch({ type: ACTIONS.NAVIGATE, payload: { view: 'list' } })
  }

  function openEdit() {
    dispatch({
      type: ACTIONS.NAVIGATE,
      payload: { view: 'form', id: invoice.id, edit: true },
    })
  }

  function markPaid() {
    dispatch({
      type:    ACTIONS.SET_STATUS,
      payload: { id: invoice.id, status: 'paid' },
    })
  }

  function handleDelete() {
    dispatch({ type: ACTIONS.DELETE_INVOICE, payload: invoice.id })
  }

  const ActionButtons = (
    <>
      {invoice.status !== 'paid' && (
        <button className="btn btn-secondary" onClick={openEdit}>
          Edit
        </button>
      )}
      <button className="btn btn-danger" onClick={() => setShowDelete(true)}>
        Delete
      </button>
      {invoice.status === 'pending' && (
        <button className="btn btn-primary" onClick={markPaid}>
          Mark as Paid
        </button>
      )}
    </>
  )

  return (
    <>
      {/* Back Button */}
      <button className="back-btn" onClick={goBack} aria-label="Go back to invoice list">
        <svg width="7" height="10" viewBox="0 0 7 10" fill="none" aria-hidden="true">
          <path d="M6 1L2 5l4 4" stroke="#7C5DFA" strokeWidth="2"/>
        </svg>
        Go back
      </button>

      {/* Status Header */}
      <div className="detail-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <span className="detail-status-label">Status</span>
          <StatusBadge status={invoice.status} />
        </div>
        {/* Desktop action buttons */}
        <div className="detail-actions" style={{ display: 'none' }}
          ref={el => { if (el) el.style.display = window.innerWidth >= 768 ? 'flex' : 'none' }}>
          {ActionButtons}
        </div>
      </div>

      {/* Main Body */}
      <article className="detail-body" aria-label={`Invoice ${invoice.id} details`}>

        {/* Top Info */}
        <div className="detail-top">
          <div>
            <p className="detail-id"><span>#</span>{invoice.id}</p>
            <p className="detail-description">{invoice.description}</p>
          </div>
          <div className="detail-address right">
            <p>{invoice.senderAddress?.street}</p>
            <p>{invoice.senderAddress?.city}</p>
            <p>{invoice.senderAddress?.postCode}</p>
            <p>{invoice.senderAddress?.country}</p>
          </div>
        </div>

        {/* Meta */}
        <div className="detail-meta">
          <div>
            <p className="detail-meta-label">Invoice Date</p>
            <p className="detail-meta-value">{formatDate(invoice.createdAt)}</p>
          </div>
          <div>
            <p className="detail-meta-label">Payment Due</p>
            <p className="detail-meta-value">{formatDate(invoice.paymentDue)}</p>
          </div>
          <div style={{ gridColumn: '1 / 2' }}>
            <p className="detail-meta-label">Bill To</p>
            <p className="detail-meta-value" style={{ marginBottom: '8px' }}>
              {invoice.clientName}
            </p>
            <div className="detail-address">
              <p>{invoice.clientAddress?.street}</p>
              <p>{invoice.clientAddress?.city}</p>
              <p>{invoice.clientAddress?.postCode}</p>
              <p>{invoice.clientAddress?.country}</p>
            </div>
          </div>
          <div>
            <p className="detail-meta-label">Sent To</p>
            <p className="detail-meta-value email">{invoice.clientEmail}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="items-table">
          <div className="items-header" aria-hidden="true">
            <span>Item Name</span>
            <span style={{ textAlign: 'center' }}>QTY.</span>
            <span style={{ textAlign: 'right' }}>Price</span>
            <span style={{ textAlign: 'right' }}>Total</span>
          </div>

          {invoice.items?.map((item, i) => (
            <div key={i} className="item-row">
              <span className="item-name">{item.name}</span>
              <span className="item-qty-price">
                {item.quantity} × {formatCurrency(item.price)}
              </span>
              <span className="item-qty">{item.quantity}</span>
              <span className="item-price">{formatCurrency(item.price)}</span>
              <span className="item-total">{formatCurrency(item.total)}</span>
            </div>
          ))}
        </div>

        <div className="items-total">
          <span className="items-total-label">Amount Due</span>
          <span className="items-total-amount">{formatCurrency(invoice.total)}</span>
        </div>

      </article>

      {/* Mobile footer buttons */}
      <div className="detail-footer">
        {ActionButtons}
      </div>

      {/* Desktop buttons — injected inline via JS approach */}
      <div style={{
        display: window.innerWidth >= 768 ? 'flex' : 'none',
        justifyContent: 'flex-end',
        gap: '8px',
        marginTop: '16px'
      }}>
        {ActionButtons}
      </div>

      {/* Delete Confirmation Modal */}
      {showDelete && (
        <DeleteModal
          invoiceId={invoice.id}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </>
  )
}
