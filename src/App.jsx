/**
 * App.jsx — Root component
 *
 * WHY CONDITIONAL RENDERING INSTEAD OF REACT ROUTER?
 * This app has a simple 3-view flow: list → detail → form.
 * Adding React Router would mean installing a dependency,
 * configuring routes, and using useNavigate — all for navigation
 * that's already handled by our state. For this scope, the
 * tradeoff is clear: simpler code, fewer dependencies, easier to
 * explain. We would use React Router in a multi-page app.
 */

import { useApp } from './context/AppContext.jsx'
import Sidebar       from './components/Sidebar.jsx'
import InvoiceList   from './components/InvoiceList.jsx'
import InvoiceDetail from './components/InvoiceDetail.jsx'
import InvoiceForm   from './components/InvoiceForm.jsx'

export default function App() {
  const { state } = useApp()
  const { view } = state

  // Find the selected invoice once here rather than in each component
  const selectedInvoice = state.invoices.find(inv => inv.id === state.selectedId)

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        {(view === 'list' || (view === 'form' && !state.editMode)) && <InvoiceList />}

        {((view === 'detail') || (view === 'form' && state.editMode)) && selectedInvoice && (
          <InvoiceDetail invoice={selectedInvoice} />
        )}
      </main>

      {/* Form renders as an overlay panel, outside main content flow */}
      {(view === 'form') && (
        <InvoiceForm
          invoice={state.editMode ? selectedInvoice : null}
          editMode={state.editMode}
        />
      )}
    </div>
  )
}
