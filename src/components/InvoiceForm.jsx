import { useState, useEffect, useRef } from 'react'
import { useApp, ACTIONS } from '../context/AppContext.jsx'
import {
  generateInvoiceId,
  calcPaymentDue,
  calcItemTotal,
  calcInvoiceTotal,
  validateInvoice,
  formatCurrency,
} from '../utils/helpers.js'

/**
 * InvoiceForm — Create or Edit an invoice.
 *
 * WHY ONE COMPONENT FOR BOTH CREATE AND EDIT?
 * The form structure is identical. We control behavior with the
 * `editMode` prop. This is called "controlled forms" — React
 * owns all form values via state, not the DOM.
 *
 * TRADE-OFF:
 * Pro: One component to maintain, no duplication.
 * Con: The component is larger and has two code paths.
 * For this app size, the tradeoff is worth it.
 */

// Default empty invoice shape — single source of truth for form reset
const emptyInvoice = {
  senderAddress: { street: '', city: '', postCode: '', country: '' },
  clientName:    '',
  clientEmail:   '',
  clientAddress: { street: '', city: '', postCode: '', country: '' },
  createdAt:     new Date().toISOString().split('T')[0],
  paymentTerms:  30,
  description:   '',
  items:         [{ name: '', quantity: 1, price: 0, total: 0 }],
}

export default function InvoiceForm({ invoice, editMode }) {
  const { dispatch } = useApp()

  // Initialize form state from existing invoice (edit) or empty (create)
  const [form, setForm]     = useState(editMode && invoice ? invoice : emptyInvoice)
  const [errors, setErrors] = useState({})
  const firstInputRef = useRef(null)

  // Move focus to first input when form opens (accessibility)
  useEffect(() => {
    firstInputRef.current?.focus()
  }, [])

  // Close form on ESC key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') handleCancel()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  // ─── Field Updaters ──────────────────────────────────────────
  // Nested state update helper — avoids repeating spread patterns
  function updateField(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function updateAddress(type, field, value) {
    setForm(prev => ({
      ...prev,
      [`${type}Address`]: { ...prev[`${type}Address`], [field]: value },
    }))
  }

  function updateItem(index, field, value) {
    setForm(prev => {
      const items = [...prev.items]
      items[index] = { ...items[index], [field]: value }
      // Recalculate item total automatically
      items[index].total = calcItemTotal(items[index].quantity, items[index].price)
      return { ...prev, items }
    })
  }

  function addItem() {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: 1, price: 0, total: 0 }],
    }))
  }

  function removeItem(index) {
    setForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }))
  }

  // ─── Submit Handlers ─────────────────────────────────────────
  function buildInvoice(status) {
    const paymentDue = calcPaymentDue(form.createdAt, form.paymentTerms)
    const total      = calcInvoiceTotal(form.items)
    return {
      ...form,
      id:         editMode ? invoice.id : generateInvoiceId(),
      status,
      paymentDue,
      total,
    }
  }

  function handleSave(asDraft = false) {
    if (!asDraft) {
      const errs = validateInvoice(form)
      if (Object.keys(errs).length > 0) {
        setErrors(errs)
        return
      }
    }

    const newInvoice = buildInvoice(asDraft ? 'draft' : 'pending')

    if (editMode) {
      dispatch({ type: ACTIONS.UPDATE_INVOICE, payload: newInvoice })
    } else {
      dispatch({ type: ACTIONS.CREATE_INVOICE, payload: newInvoice })
    }
  }

  function handleCancel() {
    dispatch({ type: ACTIONS.NAVIGATE, payload: { view: editMode ? 'detail' : 'list' } })
  }

  // Helper — show field error
  const err = key => errors[key]
    ? <span style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>{errors[key]}</span>
    : null

  return (
    <>
      {/* Semi-transparent overlay — clicking it cancels */}
      <div className="form-overlay" onClick={handleCancel} aria-hidden="true" />

      <section
        className="form-panel"
        role="dialog"
        aria-modal="true"
        aria-label={editMode ? `Edit Invoice #${invoice?.id}` : 'Create New Invoice'}
      >
        <h2>
          {editMode ? <>Edit <span>#</span>{invoice?.id}</> : 'New Invoice'}
        </h2>

        {/* ── Bill From ────────────────────────────── */}
        <p className="form-section-label">Bill From</p>

        <div className="form-group">
          <label className={`form-label${err('senderStreet') ? ' error-label' : ''}`} htmlFor="sender-street">
            Street Address {err('senderStreet')}
          </label>
          <input
            ref={firstInputRef}
            id="sender-street"
            className={`form-input${err('senderStreet') ? ' error' : ''}`}
            value={form.senderAddress.street}
            onChange={e => updateAddress('sender', 'street', e.target.value)}
          />
        </div>

        <div className="form-row-3">
          <div className="form-group">
            <label className="form-label" htmlFor="sender-city">City</label>
            <input id="sender-city" className="form-input"
              value={form.senderAddress.city}
              onChange={e => updateAddress('sender', 'city', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="sender-post">Post Code</label>
            <input id="sender-post" className="form-input"
              value={form.senderAddress.postCode}
              onChange={e => updateAddress('sender', 'postCode', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="sender-country">Country</label>
            <input id="sender-country" className="form-input"
              value={form.senderAddress.country}
              onChange={e => updateAddress('sender', 'country', e.target.value)} />
          </div>
        </div>

        {/* ── Bill To ───────────────────────────────── */}
        <p className="form-section-label" style={{ marginTop: '48px' }}>Bill To</p>

        <div className="form-group">
          <label className={`form-label${err('clientName') ? ' error-label' : ''}`} htmlFor="client-name">
            Client's Name {err('clientName')}
          </label>
          <input id="client-name"
            className={`form-input${err('clientName') ? ' error' : ''}`}
            value={form.clientName}
            onChange={e => updateField('clientName', e.target.value)} />
        </div>

        <div className="form-group">
          <label className={`form-label${err('clientEmail') ? ' error-label' : ''}`} htmlFor="client-email">
            Client's Email {err('clientEmail')}
          </label>
          <input id="client-email" type="email"
            className={`form-input${err('clientEmail') ? ' error' : ''}`}
            value={form.clientEmail}
            onChange={e => updateField('clientEmail', e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="client-street">Street Address</label>
          <input id="client-street" className="form-input"
            value={form.clientAddress.street}
            onChange={e => updateAddress('client', 'street', e.target.value)} />
        </div>

        <div className="form-row-3">
          <div className="form-group">
            <label className="form-label" htmlFor="client-city">City</label>
            <input id="client-city" className="form-input"
              value={form.clientAddress.city}
              onChange={e => updateAddress('client', 'city', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="client-post">Post Code</label>
            <input id="client-post" className="form-input"
              value={form.clientAddress.postCode}
              onChange={e => updateAddress('client', 'postCode', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="client-country">Country</label>
            <input id="client-country" className="form-input"
              value={form.clientAddress.country}
              onChange={e => updateAddress('client', 'country', e.target.value)} />
          </div>
        </div>

        {/* ── Invoice Details ───────────────────────── */}
        <div className="form-row" style={{ marginTop: '48px' }}>
          <div className="form-group">
            <label className={`form-label${err('createdAt') ? ' error-label' : ''}`} htmlFor="invoice-date">
              Invoice Date
            </label>
            <input id="invoice-date" type="date"
              className={`form-input${err('createdAt') ? ' error' : ''}`}
              value={form.createdAt}
              disabled={editMode}
              onChange={e => updateField('createdAt', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="payment-terms">Payment Terms</label>
            <div className="form-select-wrapper">
              <select id="payment-terms" className="form-input select"
                value={form.paymentTerms}
                onChange={e => updateField('paymentTerms', e.target.value)}>
                <option value={1}>Net 1 Day</option>
                <option value={7}>Net 7 Days</option>
                <option value={14}>Net 14 Days</option>
                <option value={30}>Net 30 Days</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className={`form-label${err('description') ? ' error-label' : ''}`} htmlFor="description">
            Project Description {err('description')}
          </label>
          <input id="description"
            className={`form-input${err('description') ? ' error' : ''}`}
            value={form.description}
            onChange={e => updateField('description', e.target.value)} />
        </div>

        {/* ── Item List ─────────────────────────────── */}
        <p style={{ fontSize: '1.125rem', fontWeight: 700, color: '#777F98', margin: '40px 0 24px' }}>
          Item List
        </p>

        <div className="items-list-header" aria-hidden="true">
          <span>Item Name</span>
          <span style={{ textAlign: 'center' }}>Qty.</span>
          <span style={{ textAlign: 'right' }}>Price</span>
          <span style={{ textAlign: 'right' }}>Total</span>
          <span />
        </div>

        {form.items.map((item, i) => (
          <div key={i} className="item-row-form" role="group" aria-label={`Item ${i + 1}`}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor={`item-name-${i}`}
                style={{ display: i === 0 ? 'none' : 'none' }}>
                Name
              </label>
              <input id={`item-name-${i}`}
                className={`form-input${err(`item_${i}_name`) ? ' error' : ''}`}
                placeholder="Item name"
                value={item.name}
                onChange={e => updateItem(i, 'name', e.target.value)}
                aria-label={`Item ${i + 1} name`} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <input
                className={`form-input${err(`item_${i}_qty`) ? ' error' : ''}`}
                type="number" min="1"
                value={item.quantity}
                onChange={e => updateItem(i, 'quantity', parseFloat(e.target.value) || 0)}
                aria-label={`Item ${i + 1} quantity`} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <input
                className={`form-input${err(`item_${i}_price`) ? ' error' : ''}`}
                type="number" min="0" step="0.01"
                value={item.price}
                onChange={e => updateItem(i, 'price', parseFloat(e.target.value) || 0)}
                aria-label={`Item ${i + 1} price`} />
            </div>
            <span className="item-total-display" aria-label={`Item ${i + 1} total`}>
              {formatCurrency(item.total)}
            </span>
            <button
              className="delete-item-btn"
              onClick={() => removeItem(i)}
              aria-label={`Remove item ${i + 1}`}
              type="button"
            >
              <svg width="13" height="16" viewBox="0 0 13 16" fill="currentColor">
                <path d="M11.583 3.556v10.666c0 .982-.795 1.778-1.777 1.778H3.194c-.983 0-1.778-.796-1.778-1.778V3.556H.75V1.778h3.111V.889C3.861.399 4.26 0 4.75 0h3.5c.49 0 .889.399.889.889v.889H12.25v1.778h-.667zM4.361.889v.889h4.278V.889H4.36zM2.306 3.556v10.666c0 .491.398.889.888.889h6.612c.49 0 .888-.398.888-.889V3.556H2.306z"/>
              </svg>
            </button>
          </div>
        ))}

        {errors.items && (
          <p style={{ color: 'var(--danger)', fontSize: '0.8125rem', marginBottom: '16px' }}>
            {errors.items}
          </p>
        )}

        <button className="btn-add-item" onClick={addItem} type="button">
          + Add New Item
        </button>

        {/* ── Form Actions ─────────────────────────── */}
        <div className="form-actions">
          {editMode ? (
            <>
              <button className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
              <button className="btn btn-primary"   onClick={() => handleSave(false)}>Save Changes</button>
            </>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={handleCancel}>Discard</button>
              <button className="btn btn-draft"     onClick={() => handleSave(true)}>Save as Draft</button>
              <button className="btn btn-primary"   onClick={() => handleSave(false)}>Save &amp; Send</button>
            </>
          )}
        </div>

        {Object.keys(errors).length > 0 && (
          <p className="form-error-msg" role="alert">
            — All fields must be filled in and at least one item must be added.
          </p>
        )}
      </section>
    </>
  )
}
