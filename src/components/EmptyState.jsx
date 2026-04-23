import emptyStateImg from '../assets/Empty state.svg'

export default function EmptyState({ filter }) {
  const message = filter === 'all'
    ? (
      <>
        Create an invoice by clicking the <strong>New Invoice</strong> button and get started
      </>
    )
    : `No ${filter} invoices found`

  return (
    <div className="empty-state" role="status" aria-live="polite">
      {/* Illustration */}
      <img src={emptyStateImg} alt="Empty state illustration" aria-hidden="true" />

      <div>
        <h2>There is nothing here</h2>
        <p>{message}</p>
      </div>
    </div>
  )
}
