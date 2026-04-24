import { useState, useEffect, useRef } from 'react'
import CustomDatePicker from './CustomDatePicker.jsx'
import { useApp, ACTIONS } from '../context/AppContext.jsx'
import {
  generateInvoiceId,
  calcPaymentDue,
  calcItemTotal,
  calcInvoiceTotal,
  validateInvoice,
  formatCurrency,
} from '../utils/helpers.js'

// Default empty invoice shape — single source of truth for form reset
const emptyInvoice = {
  senderAddress: { street: '', city: '', postCode: '', country: '' },
  clientName:    '',
  clientEmail:   '',
  clientAddress: { street: '', city: '', postCode: '', country: '' },
  createdAt:     new Date().toISOString().split('T')[0],
  paymentTerms:  30,
  description:   '',
  items:         [{ name: '', quantity: '', price: '', total: 0 }],
}

export default function InvoiceForm({ invoice, editMode }) {
  const { dispatch } = useApp()

  // Initialize form state from existing invoice (edit) or empty (create)
  const [form, setForm]     = useState(editMode && invoice ? invoice : emptyInvoice)
  const [errors, setErrors] = useState({})
  const firstInputRef = useRef(null)

  // Payment Terms Dropdown State
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  const paymentOptions = [
    { value: 1, label: 'Net 1 Day' },
    { value: 7, label: 'Net 7 Days' },
    { value: 14, label: 'Net 14 Days' },
    { value: 30, label: 'Net 30 Days' },
  ]

  // Move focus to first input when form opens (accessibility)
  useEffect(() => {
    firstInputRef.current?.focus()
  }, [])

  // Close form on ESC key and close dropdown on outside click
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') handleCancel()
    }
    
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    
    document.addEventListener('keydown', handleKey)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // ─── Field Updaters ──────────────────────────────────────────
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
      // Use the raw string value (including '') for input field state
      items[index] = { ...items[index], [field]: value }
      
      // Calculate total using fallback to 0 if the input is empty or invalid
      const qty = parseFloat(items[index].quantity) || 0
      const prc = parseFloat(items[index].price) || 0
      items[index].total = calcItemTotal(qty, prc)
      
      return { ...prev, items }
    })
  }

  function addItem() {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: '', price: '', total: 0 }],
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
    
    // Ensure empty strings in items are converted to 0 for the final object
    const finalItems = form.items.map(item => ({
      ...item,
      quantity: parseFloat(item.quantity) || 0,
      price: parseFloat(item.price) || 0,
    }))
    
    const total = calcInvoiceTotal(finalItems)
    
    return {
      ...form,
      items: finalItems,
      id: editMode ? invoice.id : generateInvoiceId(),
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

  const selectedPaymentLabel = paymentOptions.find(o => o.value === form.paymentTerms)?.label || 'Select Terms'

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
            placeholder="e.g. email@example.com"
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
            <CustomDatePicker 
              value={form.createdAt}
              onChange={val => updateField('createdAt', val)}
              disabled={editMode}
            />
          </div>
          
          {/* Custom Dropdown for Payment Terms */}
          <div className="form-group" ref={dropdownRef}>
            <label className="form-label">Payment Terms</label>
            <div className="custom-dropdown-container">
              <button 
                type="button" 
                className="form-input form-select-wrapper" 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                style={{ textAlign: 'left' }}
              >
                {selectedPaymentLabel}
              </button>
              
              {dropdownOpen && (
                <div className="custom-dropdown-menu">
                  {paymentOptions.map(option => (
                    <div 
                      key={option.value}
                      className="custom-dropdown-option"
                      onClick={() => {
                        updateField('paymentTerms', option.value)
                        setDropdownOpen(false)
                      }}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className={`form-label${err('description') ? ' error-label' : ''}`} htmlFor="description">
            Project Description {err('description')}
          </label>
          <input id="description"
            placeholder="e.g. Graphic Design Service"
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
              <label className="form-label mobile-label" htmlFor={`item-name-${i}`}>
                Item Name
              </label>
              <input id={`item-name-${i}`}
                className={`form-input${err(`item_${i}_name`) ? ' error' : ''}`}
                value={item.name}
                onChange={e => updateItem(i, 'name', e.target.value)}
                aria-label={`Item ${i + 1} name`} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label mobile-label">Qty.</label>
              <input
                className={`form-input qty-input${err(`item_${i}_qty`) ? ' error' : ''}`}
                type="number" min="1"
                placeholder="1"
                value={item.quantity}
                onChange={e => updateItem(i, 'quantity', e.target.value)}
                aria-label={`Item ${i + 1} quantity`} />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label mobile-label">Price</label>
              <input
                className={`form-input${err(`item_${i}_price`) ? ' error' : ''}`}
                type="number" min="0" step="0.01"
                placeholder="0.00"
                value={item.price}
                onChange={e => updateItem(i, 'price', e.target.value)}
                aria-label={`Item ${i + 1} price`} />
            </div>
            <div className="item-total-container">
              <label className="form-label mobile-label">Total</label>
              <span className="item-total-display" aria-label={`Item ${i + 1} total`}>
                {formatCurrency(item.total)}
              </span>
            </div>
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
        {editMode ? (
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
            <button className="btn btn-primary"   onClick={() => handleSave(false)}>Save Changes</button>
          </div>
        ) : (
          <div className="form-actions-split">
            <button className="btn btn-secondary" onClick={handleCancel}>Discard</button>
            <div className="form-actions-right">
              <button className="btn btn-draft"     onClick={() => handleSave(true)}>Save as Draft</button>
              <button className="btn btn-primary"   onClick={() => handleSave(false)}>Save &amp; Send</button>
            </div>
          </div>
        )}

        {Object.keys(errors).length > 0 && (
          <p className="form-error-msg" role="alert">
            — All fields must be filled in and at least one item must be added.
          </p>
        )}
      </section>
    </>
  )
}
