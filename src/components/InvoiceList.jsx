import { useState } from 'react'
import { useApp, ACTIONS } from '../context/AppContext.jsx'
import StatusBadge  from './StatusBadge.jsx'
import EmptyState   from './EmptyState.jsx'
import { formatDate, formatCurrency, filterInvoices } from '../utils/helpers.js'

export default function InvoiceList() {
  const { state, dispatch } = useApp()
  const [filterOpen, setFilterOpen] = useState(false)

  const filtered    = filterInvoices(state.invoices, state.filter)
  const totalCount  = state.invoices.length
  const STATUS_OPTIONS = ['draft', 'pending', 'paid']

  function handleFilterToggle(status) {
    dispatch({ type: ACTIONS.SET_FILTER, payload: status })
    setFilterOpen(false)
  }

  function openDetail(id) {
    dispatch({
      type: ACTIONS.NAVIGATE,
      payload: { view: 'detail', id },
    })
  }

  function openCreateForm() {
    dispatch({
      type: ACTIONS.NAVIGATE,
      payload: { view: 'form', edit: false },
    })
  }

  return (
    <>
      {/* Page Header */}
      <header className="page-header">
        <div>
          <h1>Invoices</h1>
          <p className="page-header-sub">
            {totalCount === 0 ? (
              'No invoices'
            ) : (
              <>
                <span className="hide-mobile">There are </span>
                {filtered.length}
                <span className="hide-mobile"> total</span>
                {` invoice${filtered.length !== 1 ? 's' : ''}`}
              </>
            )}
          </p>
        </div>

        <div className="header-controls">
          {/* Filter */}
          <div className="filter-wrapper">
            <button
              className={`filter-btn${filterOpen ? ' open' : ''}`}
              onClick={() => setFilterOpen(v => !v)}
              aria-expanded={filterOpen}
              aria-haspopup="listbox"
            >
              <span>Filter<span className="hide-mobile"> by status</span></span>
              <svg className="chevron" width="11" height="7" viewBox="0 0 11 7" fill="none">
                <path d="M1 1l4.228 4.228L9.456 1" stroke="#7C5DFA" strokeWidth="2"/>
              </svg>
            </button>

            {filterOpen && (
              <div className="filter-dropdown" role="listbox" aria-label="Filter by status">
                {/* All option */}
                <label className="filter-option">
                  <input
                    type="checkbox"
                    checked={state.filter === 'all'}
                    onChange={() => handleFilterToggle('all')}
                  />
                  <span className="filter-checkbox">
                    {state.filter === 'all' && <CheckIcon />}
                  </span>
                  <span className="filter-option-label">All</span>
                </label>

                {STATUS_OPTIONS.map(status => (
                  <label key={status} className="filter-option">
                    <input
                      type="checkbox"
                      checked={state.filter === status}
                      onChange={() => handleFilterToggle(status)}
                    />
                    <span className="filter-checkbox">
                      {state.filter === status && <CheckIcon />}
                    </span>
                    <span className="filter-option-label">{status}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* New Invoice */}
          <button className="btn-new" onClick={openCreateForm} aria-label="Create new invoice">
            <span className="btn-new-icon">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <path d="M6.313 10.023V6.313h3.71V4.688h-3.71V.977H4.687v3.71H.977v1.625h3.71v3.71h1.626z" fill="currentColor"/>
              </svg>
            </span>
            New<span className="hide-mobile"> Invoice</span>
          </button>
        </div>
      </header>

      {/* Invoice List */}
      {filtered.length === 0 ? (
        <EmptyState filter={state.filter} />
      ) : (
        <ul className="invoice-list" role="list">
          {filtered.map(inv => (
            <li key={inv.id}>
              <button
                className="invoice-card"
                onClick={() => openDetail(inv.id)}
                aria-label={`View invoice ${inv.id}`}
              >
                <span className="invoice-id">
                  <span>#</span>{inv.id}
                </span>
                <span className="invoice-due">
                  Due {formatDate(inv.paymentDue)}
                </span>
                <span className="invoice-client">{inv.clientName}</span>
                <span className="invoice-amount">
                  {formatCurrency(inv.total)}
                </span>
                <StatusBadge status={inv.status} />
                <span className="invoice-card-arrow" aria-hidden="true">
                  <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                    <path d="M1 1l4 4-4 4" stroke="#7C5DFA" strokeWidth="2"/>
                  </svg>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function CheckIcon() {
  return (
    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
      <path d="M1 4l3 3 5-6" stroke="white" strokeWidth="2"/>
    </svg>
  )
}
